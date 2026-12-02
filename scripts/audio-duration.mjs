#!/usr/bin/env node
/**
 * Audio duration probe — verifies local WAV/MP3 files before they are wired
 * into a composition.
 *
 *   node scripts/audio-duration.mjs public/audio/*.wav
 */
import { audioStreams, ffprobe, fileExists, formatSeconds } from "./lib/media.mjs";

const files = process.argv.slice(2).filter((arg) => !arg.startsWith("--"));

if (files.length === 0) {
  console.error("Usage: node scripts/audio-duration.mjs <file...>");
  process.exit(1);
}

let failed = false;

for (const file of files) {
  if (!(await fileExists(file))) {
    console.error(`missing  ${file}`);
    failed = true;
    continue;
  }

  const meta = await ffprobe(file);
  const streams = audioStreams(meta);

  if (streams.length === 0) {
    console.error(`no audio stream  ${file}`);
    failed = true;
    continue;
  }

  streams.forEach((stream) => {
    const duration = Number(stream.duration ?? meta.format.duration);
    console.log(
      `${file}  ${formatSeconds(duration)}  ${stream.codec_name}  ${stream.sample_rate} Hz  ${stream.channels} ch`,
    );
  });
}

process.exit(failed ? 1 : 0);
