#!/usr/bin/env node
/**
 * Basic automated QA for a rendered MP4.
 *
 *   node scripts/qa.mjs output/test-basics.mp4 --expect 10 --fps 30 --res 1920x1080 --require-audio
 *
 * Checks: file exists, duration, resolution, fps, codec, audio track,
 * near-black frames. It does NOT judge visual quality — a passing report only
 * means the file is technically valid. Visual review still needs frames or a
 * vision model.
 */
import fs from "node:fs/promises";
import path from "node:path";
import {
  audioStreams,
  ensureDir,
  ffprobe,
  fileExists,
  formatSeconds,
  frameLuminance,
  resolveFromRoot,
  summarize,
  videoStream,
} from "./lib/media.mjs";

const args = process.argv.slice(2);
const file = args.find((arg) => !arg.startsWith("--"));

if (!file) {
  console.error("Usage: node scripts/qa.mjs <file> [--expect 10] [--fps 30] [--res 1920x1080] [--require-audio] [--name id]");
  process.exit(1);
}

const flag = (name, fallback) => {
  const index = args.indexOf(`--${name}`);
  return index === -1 ? fallback : args[index + 1];
};

const expectDuration = Number(flag("expect", "0"));
const expectFps = Number(flag("fps", "30"));
const expectRes = flag("res", "1920x1080");
const requireAudio = args.includes("--require-audio");
const name = flag("name", path.basename(file, path.extname(file)));

const checks = [];
const stamp = new Date().toISOString();
const add = (id, label, ok, detail) => checks.push({ id, label, ok, detail });

const absolute = resolveFromRoot(file);

if (!(await fileExists(absolute))) {
  add("exists", "Output file exists", false, `missing: ${file}`);
  await writeReport();
  process.exit(1);
}

const stat = await fs.stat(absolute);
add("exists", "Output file exists", stat.size > 16 * 1024, `${file} · ${(stat.size / 1024 / 1024).toFixed(2)} MB`);

const meta = await ffprobe(absolute);
const summary = summarize(meta);
const video = videoStream(meta);
const audio = audioStreams(meta);

add("container", "Container is MP4", summary.container.includes("mp4"), summary.container);

if (!video) {
  add("video", "Video stream present", false, "no video stream");
} else {
  const [width, height] = expectRes.split("x").map(Number);
  add(
    "resolution",
    `Resolution ${expectRes}`,
    video.width === width && video.height === height,
    `${video.width}x${video.height}`,
  );

  const fps = Number(summary.video.fps ?? 0);
  add("fps", `Frame rate ${expectFps}`, Math.abs(fps - expectFps) < 0.05, `${fps.toFixed(3)} fps`);

  add("codec", "Video codec is H.264", video.codec_name === "h264", video.codec_name);
  add("pixfmt", "Pixel format yuv420p", video.pix_fmt === "yuv420p", video.pix_fmt);

  if (expectDuration > 0) {
    const tolerance = Math.max(0.3, expectDuration * 0.02);
    const delta = Math.abs(summary.durationSeconds - expectDuration);
    add(
      "duration",
      `Duration ${expectDuration}s ±${tolerance.toFixed(2)}s`,
      delta <= tolerance,
      `${formatSeconds(summary.durationSeconds)} (Δ ${delta.toFixed(3)}s)`,
    );
  } else {
    add("duration", "Duration is non-zero", summary.durationSeconds > 0.1, formatSeconds(summary.durationSeconds));
  }

  const sampleTimes = [0.25, 0.5, 0.75].map((ratio) => summary.durationSeconds * ratio);
  const luminance = [];
  for (const time of sampleTimes) {
    luminance.push(await frameLuminance(absolute, time));
  }
  const values = luminance.filter((value) => value !== null);
  const mean = values.length ? values.reduce((sum, value) => sum + value, 0) / values.length : null;

  add(
    "luminance",
    "Frames are not blank",
    mean !== null && mean > 6,
    mean === null ? "could not measure" : `mean Y=${mean.toFixed(1)} @ ${sampleTimes.map((t) => t.toFixed(1)).join("/")}s`,
  );
}

if (requireAudio) {
  add("audio", "Audio track present", audio.length > 0, audio.length ? `${audio.length} stream(s)` : "none");
  if (audio.length > 0) {
    add(
      "audiocodec",
      "Audio codec is AAC",
      audio.every((stream) => stream.codec_name === "aac"),
      audio.map((stream) => stream.codec_name).join(", "),
    );
  }
} else {
  add("audio", "Audio track (optional)", true, audio.length ? `${audio.length} stream(s)` : "none");
}

await writeReport();

const failed = checks.filter((check) => !check.ok);

console.log(`\n${failed.length === 0 ? "✔ PASS" : "✖ FAIL"}  ${name}`);
checks.forEach((check) => {
  console.log(`  ${check.ok ? "✔" : "✖"} ${check.label.padEnd(34)} ${check.detail}`);
});
console.log(`\n  report  reports/qa-${name}.md\n`);

process.exit(failed.length === 0 ? 0 : 1);

async function writeReport() {
  await ensureDir(resolveFromRoot("reports"));

  const json = {
    name,
    file,
    checkedAt: stamp,
    passed: checks.every((check) => check.ok),
    checks,
    note: "Technical validation only. Visual quality is not verified by this script.",
  };

  await fs.writeFile(resolveFromRoot("reports", `qa-${name}.json`), JSON.stringify(json, null, 2));

  const rows = checks
    .map((check) => `| ${check.ok ? "PASS" : "FAIL"} | ${check.label} | ${check.detail} |`)
    .join("\n");

  const md = [
    `# QA report — ${name}`,
    "",
    `- File: \`${file}\``,
    `- Checked: ${json.checkedAt}`,
    `- Result: **${json.passed ? "PASS" : "FAIL"}**`,
    "",
    "| Result | Check | Detail |",
    "| --- | --- | --- |",
    rows,
    "",
    "> Technical validation only. Rendering successfully does not prove the",
    "> visuals are good — inspect extracted frames or attach a vision model.",
    "",
  ].join("\n");

  await fs.writeFile(resolveFromRoot("reports", `qa-${name}.md`), md);
}
