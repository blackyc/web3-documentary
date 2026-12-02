#!/usr/bin/env node
/**
 * Manim runner.
 *
 * Manim lives in its own venv and needs LaTeX (MiKTeX) on PATH, which is not
 * guaranteed in a fresh shell. This wrapper injects both, renders the scene
 * and probes the result.
 *
 *   node scripts/manim.mjs -ql     # 480p30 preview
 *   node scripts/manim.mjs -qh     # 1080p30 acceptance
 */
import { spawnSync } from "node:child_process";
import fs from "node:fs/promises";
import path from "node:path";
import { ffprobe, fileExists, formatSeconds, resolveFromRoot, summarize } from "./lib/media.mjs";

const quality = process.argv[2] ?? "-qh";
const sceneFile = "manim/scenes/test_math.py";
const sceneClass = "ZKProofTest";

const python = resolveFromRoot("manim", ".venv", "Scripts", "python.exe");

const miktexCandidates = [
  path.join(process.env.LOCALAPPDATA ?? "", "Programs", "MiKTeX", "miktex", "bin", "x64"),
  "C:\\Program Files\\MiKTeX\\miktex\\bin\\x64",
];

const extraPaths = [];
for (const candidate of miktexCandidates) {
  if (candidate && (await fileExists(path.join(candidate, "latex.exe")))) {
    extraPaths.push(candidate);
    break;
  }
}

const env = {
  ...process.env,
  PATH: [...extraPaths, process.env.PATH ?? ""].join(path.delimiter),
};

if (extraPaths.length === 0) {
  console.warn("⚠ LaTeX not found in default MiKTeX locations — MathTex will fail.");
}

const args = [
  "-m",
  "manim",
  "render",
  sceneFile,
  sceneClass,
  quality,
  "--fps",
  "30",
  "--media_dir",
  "manim/media",
];

const started = Date.now();
const result = spawnSync(python, args, { stdio: "inherit", cwd: resolveFromRoot("."), env });
const elapsed = (Date.now() - started) / 1000;

if (result.status !== 0) {
  console.error(`✖ manim failed (exit ${result.status}) after ${formatSeconds(elapsed)}`);
  process.exit(result.status ?? 1);
}

const qualityDir = quality === "-ql" ? "480p30" : quality === "-qm" ? "720p30" : "1080p30";
const output = resolveFromRoot("manim", "media", "videos", "test_math", qualityDir, `${sceneClass}.mp4`);

if (!(await fileExists(output))) {
  console.error(`✖ manim exited 0 but ${path.relative(process.cwd(), output)} is missing`);
  process.exit(1);
}

const summary = summarize(await ffprobe(output));
const target = resolveFromRoot("reports", `manim-${quality.replace("-", "")}.json`);
await fs.mkdir(path.dirname(target), { recursive: true });
await fs.writeFile(
  target,
  JSON.stringify(
    {
      scene: sceneClass,
      quality,
      renderedAt: new Date().toISOString(),
      renderSeconds: Number(elapsed.toFixed(2)),
      ...summary,
    },
    null,
    2,
  ),
);

console.log("\n✔ manim ok");
console.log(`  file      ${path.relative(process.cwd(), output)}`);
console.log(`  duration  ${formatSeconds(summary.durationSeconds)}`);
console.log(
  `  video     ${summary.video?.width}x${summary.video?.height} @ ${summary.video?.fps?.toFixed(2)} fps · ${summary.video?.codec}`,
);
console.log(`  render    ${formatSeconds(elapsed)}`);
