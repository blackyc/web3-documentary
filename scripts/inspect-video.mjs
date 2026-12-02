#!/usr/bin/env node
/**
 * Print video metadata as JSON (`--json`) or as a human summary.
 *
 *   node scripts/inspect-video.mjs output/test-basics.mp4
 */
import { ffprobe, formatSeconds, summarize } from "./lib/media.mjs";

const args = process.argv.slice(2);
const json = args.includes("--json");
const file = args.find((arg) => !arg.startsWith("--"));

if (!file) {
  console.error("Usage: node scripts/inspect-video.mjs <file> [--json]");
  process.exit(1);
}

const summary = summarize(await ffprobe(file));

if (json) {
  console.log(JSON.stringify(summary, null, 2));
  process.exit(0);
}

console.log(`file       ${summary.path}`);
console.log(`container  ${summary.container}`);
console.log(`duration   ${formatSeconds(summary.durationSeconds)} (${summary.durationSeconds.toFixed(3)}s)`);
console.log(`size       ${(summary.sizeBytes / 1024 / 1024).toFixed(2)} MB @ ${summary.bitrateKbps} kbps`);

if (summary.video) {
  console.log(
    `video      ${summary.video.codec} · ${summary.video.width}x${summary.video.height} · ${summary.video.fps?.toFixed(3)} fps · ${summary.video.frames} frames · ${summary.video.pixelFormat}`,
  );
} else {
  console.log("video      none");
}

if (summary.audio.length === 0) {
  console.log("audio      none");
} else {
  summary.audio.forEach((stream, index) => {
    console.log(
      `audio[${index}]   ${stream.codec} · ${stream.sampleRate} Hz · ${stream.channels} ch · ${formatSeconds(stream.durationSeconds)}`,
    );
  });
}
