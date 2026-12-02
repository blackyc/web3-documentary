#!/usr/bin/env node
/**
 * Generates the local audio fixtures used by the test compositions.
 *
 * No paid TTS: the voiceover is produced with the Windows SAPI voice that
 * ships with the OS, purely as a pipeline fixture. Any real voiceover can
 * replace `public/audio/voiceover-test.wav`; the interface in
 * `src/audio/tts.ts` is provider-agnostic.
 *
 *   node scripts/setup-test-assets.mjs
 */
import { spawnSync } from "node:child_process";
import fs from "node:fs/promises";
import path from "node:path";
import { ensureDir, ffmpeg, ffprobe, resolveFromRoot } from "./lib/media.mjs";

const audioDir = await ensureDir(resolveFromRoot("public", "audio"));
const subtitleDir = await ensureDir(resolveFromRoot("public", "subtitles"));
const publicDir = resolveFromRoot("public");

/** 20s ambient bed: 55 Hz root + fifth + octave, slow tremolo, long fades. */
const bgmWav = path.join(audioDir, "bgm-test.wav");
await ffmpeg([
  "-f",
  "lavfi",
  "-i",
  "aevalsrc=0.10*sin(2*PI*55*t)+0.05*sin(2*PI*82.5*t)+0.025*sin(2*PI*110*t):d=20:s=44100",
  "-af",
  "lowpass=f=420,tremolo=f=0.12:d=0.35,afade=t=in:st=0:d=2,afade=t=out:st=18:d=2",
  "-c:a",
  "pcm_s16le",
  "-y",
  bgmWav,
]);

const bgmMp3 = path.join(audioDir, "bgm-test.mp3");
await ffmpeg(["-i", bgmWav, "-c:a", "libmp3lame", "-b:a", "192k", "-y", bgmMp3]);

/** 1.6s pink-noise whoosh for the SFX lane. */
const sfx = path.join(audioDir, "sfx-whoosh.wav");
await ffmpeg([
  "-f",
  "lavfi",
  "-i",
  "anoisesrc=d=1.6:c=pink:r=44100",
  "-af",
  "highpass=f=250,lowpass=f=4200,volume=0.55,afade=t=in:st=0:d=0.08,afade=t=out:st=0.85:d=0.75",
  "-c:a",
  "pcm_s16le",
  "-y",
  sfx,
]);

const narration = [
  "Zero-knowledge proofs let a verifier check a claim without seeing the witness.",
  "The circuit holds the rules, and the proof stays small.",
  "Nothing private ever leaves this machine.",
];

const voiceFile = path.join(audioDir, "voiceover-test.wav");
const spoken = narration.join(" ");

const psScript = [
  "Add-Type -AssemblyName System.Speech",
  "$s = New-Object System.Speech.Synthesis.SpeechSynthesizer",
  "$s.Rate = 2",
  `$s.SetOutputToWaveFile('${voiceFile.replace(/'/g, "''")}')`,
  `$s.Speak('${spoken.replace(/'/g, "''")}')`,
  "$s.Dispose()",
].join("; ");

const sapi = spawnSync("powershell", ["-NoProfile", "-NonInteractive", "-Command", psScript], {
  encoding: "utf8",
});

if (sapi.status !== 0) {
  console.error("SAPI synthesis failed:", sapi.stderr || sapi.stdout);
  process.exit(1);
}

const voiceMeta = await ffprobe(voiceFile);
const voiceDuration = Number(voiceMeta.format.duration);

/** Distribute cues proportionally to line length, starting at 0.6s. */
const leadIn = 0.6;
const totalChars = narration.reduce((sum, line) => sum + line.length, 0);
const toTimestamp = (seconds) => {
  const ms = Math.round(seconds * 1000);
  const hh = String(Math.floor(ms / 3600000)).padStart(2, "0");
  const mm = String(Math.floor((ms % 3600000) / 60000)).padStart(2, "0");
  const ss = String(Math.floor((ms % 60000) / 1000)).padStart(2, "0");
  const mmm = String(ms % 1000).padStart(3, "0");
  return `${hh}:${mm}:${ss},${mmm}`;
};

let cursor = leadIn;
const cues = narration.map((line, index) => {
  const share = (line.length / totalChars) * voiceDuration;
  const start = cursor;
  const end = index === narration.length - 1 ? leadIn + voiceDuration : cursor + share;
  cursor = end;

  return `${index + 1}\n${toTimestamp(start)} --> ${toTimestamp(end)}\n${line}\n`;
});

await fs.writeFile(
  path.join(subtitleDir, "test.srt"),
  `${cues.join("\n")}`,
  "utf8",
);

const muxAudio = path.join(publicDir, "audio", "bgm-test.mp3");
const meta = await ffprobe(muxAudio);

console.log("test assets ready");
console.log(`  voiceover  ${path.relative(publicDir, voiceFile)}  ${voiceDuration.toFixed(2)}s`);
console.log(`  music      ${path.relative(publicDir, muxAudio)}  ${Number(meta.format.duration).toFixed(2)}s  ${meta.format.format_name}`);
console.log(`  sfx        ${path.relative(publicDir, sfx)}`);
console.log(`  subtitles  public/subtitles/test.srt  (${cues.length} cues)`);
console.log(
  `\n  composition needs >= ${(leadIn + voiceDuration + 0.6).toFixed(1)}s of runtime for this voiceover`,
);
