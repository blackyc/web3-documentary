#!/usr/bin/env node
/**
 * Render a composition to MP4 and record what came out.
 *
 *   node scripts/render.mjs TestBasics --out output/test-basics.mp4
 *   node scripts/render.mjs TestBasics --frames 0-59 --out preview/slice.mp4
 *
 * Always probes the result, so a "successful" render that produced a broken
 * file is reported as a failure.
 */
import { spawnSync } from "node:child_process";
import fs from "node:fs/promises";
import path from "node:path";
import {
  ensureDir,
  ffprobe,
  formatSeconds,
  resolveFromRoot,
  summarize,
} from "./lib/media.mjs";

const argv = process.argv.slice(2);
const compositionId = argv[0];

if (!compositionId || compositionId.startsWith("--")) {
  console.error("Usage: node scripts/render.mjs <compositionId> [--out path] [--frames 0-59] [--scale 0.5]");
  process.exit(1);
}

const flag = (name) => {
  const index = argv.indexOf(`--${name}`);
  return index === -1 ? undefined : argv[index + 1];
};

const slug = compositionId.replace(/[^a-zA-Z0-9]+/g, "-").toLowerCase();
const outPath = flag("out") ?? path.join("output", `${slug}.mp4`);
const frames = flag("frames");
const scale = flag("scale");
const concurrency = flag("concurrency");

await ensureDir(path.dirname(resolveFromRoot(outPath)));

const cli = resolveFromRoot("node_modules", "@remotion", "cli", "remotion-cli.js");
const cliArgs = [cli, "render", compositionId, outPath, "--log=info"];

if (frames) {
  cliArgs.push(`--frames=${frames}`);
}
if (scale) {
  cliArgs.push(`--scale=${scale}`);
}
if (concurrency) {
  cliArgs.push(`--concurrency=${concurrency}`);
}

console.log(`\n▶ remotion render ${compositionId} -> ${outPath}\n`);

const started = Date.now();
const result = spawnSync(process.execPath, cliArgs, {
  stdio: "inherit",
  cwd: resolveFromRoot("."),
  env: process.env,
});
const elapsed = (Date.now() - started) / 1000;

if (result.status !== 0) {
  console.error(`\n✖ render failed (exit ${result.status}) after ${formatSeconds(elapsed)}`);
  process.exit(result.status ?? 1);
}

const absolute = resolveFromRoot(outPath);

try {
  const meta = await ffprobe(absolute);
  const summary = summarize(meta);
  const report = {
    compositionId,
    output: outPath,
    renderedAt: new Date().toISOString(),
    renderSeconds: Number(elapsed.toFixed(2)),
    ...summary,
  };

  await ensureDir(resolveFromRoot("reports"));
  const reportPath = resolveFromRoot("reports", `render-${slug}.json`);
  await fs.writeFile(reportPath, JSON.stringify(report, null, 2));

  console.log("\n✔ render ok");
  console.log(`  file      ${outPath}`);
  console.log(`  duration  ${formatSeconds(summary.durationSeconds)}`);
  console.log(
    `  video     ${summary.video?.width}x${summary.video?.height} @ ${
      summary.video?.fps?.toFixed(2) ?? "?"
    } fps · ${summary.video?.codec} · ${summary.video?.frames} frames`,
  );
  console.log(
    `  audio     ${
      summary.audio.length > 0
        ? summary.audio.map((stream) => `${stream.codec}/${stream.sampleRate}Hz/${stream.channels}ch`).join(", ")
        : "none"
    }`,
  );
  console.log(`  size      ${(summary.sizeBytes / 1024 / 1024).toFixed(2)} MB`);
  console.log(`  report    reports/render-${slug}.json`);
} catch (error) {
  console.error(`\n✖ render exited 0 but the output is unreadable: ${error.message}`);
  process.exit(1);
}
