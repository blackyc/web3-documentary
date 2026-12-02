#!/usr/bin/env node
/**
 * Create silent placeholders for the audio tracks a composition expects.
 *
 * The repo never commits music or SFX. This lets a clean clone render the
 * featured episode without hunting for assets first. Existing files are never
 * overwritten — drop your own tracks in and re-run the render.
 *
 *   npm run assets:placeholder
 */
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

const TRACKS = [
  ["public/audio/balancer/bgm.mp3", 182, "Balancer bed (182 s)"],
  ["public/audio/balancer/coin.mp3", 2, "single coin"],
  ["public/audio/balancer/shower.mp3", 4, "coin shower"],
  ["public/audio/bgm/bed.mp3", 240, "BTC bed (240 s)"],
];

let wrote = 0;
let skipped = 0;

for (const [relative, seconds, label] of TRACKS) {
  const output = path.resolve(process.cwd(), relative);

  if (fs.existsSync(output)) {
    console.log(`skip   ${relative} — already exists`);
    skipped += 1;
    continue;
  }

  fs.mkdirSync(path.dirname(output), { recursive: true });

  const result = spawnSync(
    "ffmpeg",
    [
      "-hide_banner",
      "-loglevel",
      "error",
      "-f",
      "lavfi",
      "-i",
      "anullsrc=r=48000:cl=stereo",
      "-t",
      String(seconds),
      "-q:a",
      "9",
      "-y",
      output,
    ],
    { stdio: "inherit" },
  );

  if (result.error) {
    console.error(`\nffmpeg not found: ${result.error.message}`);
    console.error("Install FFmpeg and make sure it is on PATH.");
    process.exit(1);
  }
  if (result.status !== 0) {
    console.error(`\nffmpeg failed for ${relative}`);
    process.exit(result.status ?? 1);
  }

  console.log(`wrote  ${relative} — ${seconds}s silence (${label})`);
  wrote += 1;
}

console.log(`\n${wrote} written, ${skipped} skipped.`);
console.log("Replace any placeholder with your own track and re-render.");
