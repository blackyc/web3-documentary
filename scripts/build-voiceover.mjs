#!/usr/bin/env node
/**
 * Voiceover + timeline builder for one episode.
 *
 * Reads  src/content/episodes/<slug>/script.json
 * Writes public/audio/vo/<shot>.mp3        (edge-tts, local network call)
 *        public/subtitles/<slug>.srt       (burned-in captions)
 *        src/content/episodes/<slug>/timeline.json
 *
 * The timeline is derived from the *measured* audio, so a script edit can
 * never desync picture from voice: re-run this, then re-render.
 *
 *   node scripts/build-voiceover.mjs btc-quantum [--force]
 */
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

const slug = process.argv[2];
const force = process.argv.includes("--force");
if (!slug) {
  console.error("usage: node scripts/build-voiceover.mjs <slug> [--force]");
  process.exit(2);
}

const root = process.cwd();
const contentDir = path.join(root, "src", "content", "episodes", slug);
const script = JSON.parse(
  fs.readFileSync(path.join(contentDir, "script.json"), "utf8"),
);
const fps = script.fps ?? 30;

const voDir = path.join(root, "public", "audio", "vo");
fs.mkdirSync(voDir, { recursive: true });
fs.mkdirSync(path.join(root, "public", "subtitles"), { recursive: true });

const probe = (file) =>
  Number(
    execFileSync(
      "ffprobe",
      ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", file],
      { encoding: "utf8" },
    ).trim(),
  );

const synthesize = (text, out) => {
  execFileSync(
    process.platform === "win32" ? "python" : "python3",
    [
      "-m",
      "edge_tts",
      "--voice",
      script.voice?.name ?? "zh-CN-YunyangNeural",
      `--rate=${script.voice?.rate ?? "-4%"}`,
      "--text",
      text,
      "--write-media",
      out,
    ],
    { stdio: "inherit" },
  );
};

// --- captions ------------------------------------------------------------
const splitClauses = (text) =>
  text
    .split(/(?<=[，。；：？！、])/)
    .map((part) => part.trim())
    .filter(Boolean);

const chunkClauses = (clauses, limit = 22) => {
  const chunks = [];
  let current = "";
  for (const clause of clauses) {
    if (!current) {
      current = clause;
      continue;
    }
    if ((current + clause).length <= limit) {
      current += clause;
      continue;
    }
    chunks.push(current);
    current = clause;
  }
  if (current) chunks.push(current);
  return chunks;
};

const srtTime = (seconds) => {
  const ms = Math.max(0, Math.round(seconds * 1000));
  const h = Math.floor(ms / 3600000);
  const m = Math.floor((ms % 3600000) / 60000);
  const s = Math.floor((ms % 60000) / 1000);
  const rest = ms % 1000;
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}:${String(
    s,
  ).padStart(2, "0")},${String(rest).padStart(3, "0")}`;
};

// --- build ---------------------------------------------------------------
const LEAD = 0.55; // seconds of picture before the voice starts
const TAIL = 0.85; // seconds of breathing room after the voice ends

const shots = [];
const srt = [];
let cursor = 0;

for (const shot of script.shots) {
  const audioRel = `audio/vo/${shot.id}.mp3`;
  const audioAbs = path.join(root, "public", audioRel);

  if (force || !fs.existsSync(audioAbs)) {
    process.stdout.write(`  tts ${shot.id} … `);
    synthesize(shot.narration, audioAbs);
    console.log("ok");
  }

  const seconds = probe(audioAbs);
  const lead = shot.id === "s01" ? 1.5 : LEAD;
  const durationInFrames = Math.round((lead + seconds + TAIL) * fps);
  const from = cursor;
  const audioStartFrame = from + Math.round(lead * fps);

  shots.push({
    id: shot.id,
    from,
    durationInFrames,
    audio: audioRel,
    audioStartFrame,
    audioSeconds: Number(seconds.toFixed(3)),
  });

  // Distributed captions: proportional to characters within the spoken span.
  const chunks = chunkClauses(splitClauses(shot.narration));
  const totalChars = chunks.reduce((sum, c) => sum + c.length, 0);
  let t = lead;
  for (const [index, chunk] of chunks.entries()) {
    const span = (chunk.length / totalChars) * seconds;
    const gap = index === chunks.length - 1 ? 0 : 0.04;
    const start = from / fps + t;
    const end = start + Math.max(0.5, span - gap);
    srt.push({ index: srt.length + 1, start, end, text: chunk });
    t += span;
  }

  cursor += durationInFrames;
}

fs.writeFileSync(
  path.join(contentDir, "timeline.json"),
  JSON.stringify(
    {
      slug,
      fps,
      totalFrames: cursor,
      totalSeconds: Number((cursor / fps).toFixed(3)),
      shots,
    },
    null,
    2,
  ),
);

fs.writeFileSync(
  path.join(root, "public", "subtitles", `${slug}.srt`),
  srt
    .map(
      (c) =>
        `${c.index}\n${srtTime(c.start)} --> ${srtTime(c.end)}\n${c.text}\n`,
    )
    .join("\n"),
);

console.log(
  `timeline.json: ${shots.length} shots, ${(cursor / fps).toFixed(1)}s (${cursor} frames)`,
);
