#!/usr/bin/env node
/**
 * One-command environment acceptance run.
 *
 *   npm run acceptance            # renders + QA + frames + audio mux
 *   npm run acceptance -- --skip-three
 *
 * Covers tests 1, 2 and 4 of the environment spec. Manim (test 3) is rendered
 * by `npm run manim:test` and its result is folded into the report when the
 * output file exists.
 */
import { spawnSync } from "node:child_process";
import fs from "node:fs/promises";
import path from "node:path";
import {
  audioStreams,
  ensureDir,
  ffmpeg,
  ffprobe,
  fileExists,
  formatSeconds,
  resolveFromRoot,
  summarize,
  videoStream,
} from "./lib/media.mjs";

const argv = process.argv.slice(2);
const skipThree = argv.includes("--skip-three");
const skipAudio = argv.includes("--skip-audio");

const results = [];
const stamp = new Date().toISOString();

const step = (name, ok, detail) => {
  results.push({ name, ok, detail });
  console.log(`\n${ok ? "✔" : "✖"} ${name} — ${detail}`);
};

const runNode = (script, args) => {
  const result = spawnSync(process.execPath, [resolveFromRoot("scripts", script), ...args], {
    stdio: "inherit",
    cwd: resolveFromRoot("."),
  });
  return result.status === 0;
};

await ensureDir(resolveFromRoot("output"));
await ensureDir(resolveFromRoot("preview", "frames"));

// --- Test 1: Remotion basics --------------------------------------------
const basicsOk = runNode("render.mjs", [
  "TestBasics",
  "--out",
  "output/test-remotion-basics.mp4",
]);

if (!basicsOk) {
  step("Test 1 · Remotion render", false, "render failed");
} else {
  const qaOk = runNode("qa.mjs", [
    "output/test-remotion-basics.mp4",
    "--expect",
    "10",
    "--fps",
    "30",
    "--res",
    "1920x1080",
    "--name",
    "test-remotion-basics",
  ]);
  step("Test 1 · Remotion render + QA", qaOk, qaOk ? "10s 1080p30 H.264 verified" : "QA failed");
}

// --- Test 2: Three.js ----------------------------------------------------
if (!skipThree) {
  const threeOk = runNode("render.mjs", ["TestThree", "--out", "output/test-three.mp4"]);
  if (!threeOk) {
    step("Test 2 · Three.js render", false, "render failed");
  } else {
    const qaOk = runNode("qa.mjs", [
      "output/test-three.mp4",
      "--expect",
      "8",
      "--fps",
      "30",
      "--res",
      "1920x1080",
      "--name",
      "test-three",
    ]);
    step("Test 2 · Three.js render + QA", qaOk, qaOk ? "WebGL frames verified" : "QA failed");
  }
}

// --- Audio / subtitles ---------------------------------------------------
if (!skipAudio) {
  const audioSceneOk = runNode("render.mjs", [
    "TestAudioSubtitles",
    "--out",
    "output/test-audio-subtitles.mp4",
  ]);

  if (!audioSceneOk) {
    step("Audio/Subtitle scene", false, "render failed");
  } else {
    const qaOk = runNode("qa.mjs", [
      "output/test-audio-subtitles.mp4",
      "--expect",
      "14",
      "--fps",
      "30",
      "--res",
      "1920x1080",
      "--require-audio",
      "--name",
      "test-audio-subtitles",
    ]);
    step("Audio/Subtitle scene", qaOk, qaOk ? "3 tracks mixed, SRT burned in" : "QA failed");
  }
}

// --- Test 4: FFmpeg mux + frame extraction -------------------------------
const baseVideo = resolveFromRoot("output/test-remotion-basics.mp4");
const music = resolveFromRoot("public/audio/bgm-test.wav");
const muxed = resolveFromRoot("output/test-av-mux.mp4");

if ((await fileExists(baseVideo)) && (await fileExists(music))) {
  try {
    await ffmpeg([
      "-i",
      baseVideo,
      "-i",
      music,
      "-map",
      "0:v:0",
      "-map",
      "1:a:0",
      "-c:v",
      "copy",
      "-c:a",
      "aac",
      "-b:a",
      "192k",
      "-shortest",
      "-y",
      muxed,
    ]);

    const meta = summarize(await ffprobe(muxed));
    const hasVideo = Boolean(videoStream(await ffprobe(muxed)));
    const hasAudio = audioStreams(await ffprobe(muxed)).length > 0;
    const ok = hasVideo && hasAudio && meta.durationSeconds > 9;

    step(
      "Test 4 · FFmpeg mux (video + audio)",
      ok,
      `${meta.video?.codec}/${meta.audio[0]?.codec} · ${formatSeconds(meta.durationSeconds)}`,
    );
  } catch (error) {
    step("Test 4 · FFmpeg mux (video + audio)", false, error.message);
  }
} else {
  step("Test 4 · FFmpeg mux (video + audio)", false, "missing base video or music bed");
}

// --- Frame extraction ----------------------------------------------------
try {
  const ok = runNode("extract-frames.mjs", [
    "output/test-remotion-basics.mp4",
    "--count",
    "4",
    "--out",
    "preview/frames/test-remotion-basics",
  ]);
  step("Frame extraction", ok, ok ? "preview/frames/test-remotion-basics" : "ffmpeg extract failed");
} catch (error) {
  step("Frame extraction", false, error.message);
}

// --- Manim (optional at this point) -------------------------------------
const manimOutput = resolveFromRoot("manim", "media", "videos", "test_math", "1080p30", "ZKProofTest.mp4");
const manimOk = await fileExists(manimOutput);
step(
  "Test 3 · Manim scene",
  manimOk,
  manimOk ? "manim/media/videos/test_math/1080p30/ZKProofTest.mp4" : "run `npm run manim:test` (not yet rendered)",
);

// --- Report --------------------------------------------------------------
const passed = results.filter((result) => result.ok).length;
const failed = results.length - passed;
const mark = (ok) => (ok ? "PASS" : "FAIL");

const lines = [
  "# Acceptance report",
  "",
  `- Run: ${stamp}`,
  `- Result: **${passed}/${results.length} passed**${failed > 0 ? ` · ${failed} failed` : ""}`,
  "",
  "| Result | Step | Detail |",
  "| --- | --- | --- |",
  ...results.map((result) => `| ${mark(result.ok)} | ${result.name} | ${result.detail} |`),
  "",
  "Artifacts:",
  "",
  "- `output/test-remotion-basics.mp4` — 10s animated type + SVG + data flow + camera move",
  "- `output/test-three.mp4` — rotating 3D node network",
  "- `output/test-audio-subtitles.mp4` — three audio tracks + burned-in SRT",
  "- `output/test-av-mux.mp4` — FFmpeg video + audio mux",
  "- `preview/frames/` — extracted frames for visual inspection",
  "",
  "> Rendering succeeded ≠ visuals verified. Open the frames or the MP4 and",
  "> check composition, legibility and timing before calling a scene done.",
  "",
];

await ensureDir(resolveFromRoot("reports"));
await fs.writeFile(resolveFromRoot("reports", "acceptance-report.md"), lines.join("\n"));

console.log(`\n${failed === 0 ? "✔" : "✖"} acceptance ${passed}/${results.length} passed`);
console.log("  report  reports/acceptance-report.md\n");

process.exit(failed === 0 ? 0 : 1);
