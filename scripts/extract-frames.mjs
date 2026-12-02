#!/usr/bin/env node
/**
 * Extract representative frames for visual inspection.
 *
 *   node scripts/extract-frames.mjs output/test-basics.mp4 --count 6
 *   node scripts/extract-frames.mjs output/test-basics.mp4 --times 1,4.5,9
 */
import path from "node:path";
import {
  ensureDir,
  ffmpeg,
  ffprobe,
  formatSeconds,
  resolveFromRoot,
} from "./lib/media.mjs";
import fs from "node:fs/promises";

const args = process.argv.slice(2);
const file = args.find((arg) => !arg.startsWith("--"));

if (!file) {
  console.error("Usage: node scripts/extract-frames.mjs <file> [--count 6] [--times 1,4,9] [--width 960] [--out dir]");
  process.exit(1);
}

const flag = (name, fallback) => {
  const index = args.indexOf(`--${name}`);
  return index === -1 ? fallback : args[index + 1];
};

const count = Number(flag("count", "6"));
const width = Number(flag("width", "960"));
const timesArg = flag("times", "");
const absolute = resolveFromRoot(file);
const base = path.basename(file, path.extname(file));
const outDir = resolveFromRoot(flag("out", path.join("preview", "frames", base)));

const meta = await ffprobe(absolute);
const duration = Number(meta.format.duration);

const times = timesArg
  ? timesArg.split(",").map(Number).filter(Number.isFinite)
  : new Array(count).fill(0).map((_, index) => {
      const step = duration / (count + 1);
      return Number((step * (index + 1)).toFixed(3));
    });

await ensureDir(outDir);

const written = [];
for (let index = 0; index < times.length; index += 1) {
  const time = Math.min(times[index], Math.max(0, duration - 0.05));
  const target = path.join(outDir, `frame-${String(index + 1).padStart(2, "0")}-${time.toFixed(2)}s.png`);

  await ffmpeg([
    "-ss",
    String(time),
    "-i",
    absolute,
    "-frames:v",
    "1",
    "-vf",
    `scale=${width}:-2`,
    "-y",
    target,
  ]);

  written.push(target);
}

const sizes = await Promise.all(written.map(async (framePath) => (await fs.stat(framePath)).size));
console.log(`extracted ${written.length} frame(s) from ${formatSeconds(duration)} video`);
written.forEach((framePath, index) => {
  console.log(`  ${path.relative(process.cwd(), framePath)}  ${(sizes[index] / 1024).toFixed(0)} KB`);
});
