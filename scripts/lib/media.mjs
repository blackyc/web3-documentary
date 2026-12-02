import { execFile } from "node:child_process";
import fs from "node:fs/promises";
import path from "node:path";
import { promisify } from "node:util";

const exec = promisify(execFile);

const MAX_BUFFER = 1024 * 1024 * 32;

export const run = async (command, args, options = {}) =>
  exec(command, args, { maxBuffer: MAX_BUFFER, ...options });

export const ensureDir = async (dir) => {
  await fs.mkdir(dir, { recursive: true });
  return dir;
};

export const fileExists = async (file) => {
  try {
    await fs.access(file);
    return true;
  } catch {
    return false;
  }
};

export const ffprobe = async (file) => {
  const { stdout } = await run("ffprobe", [
    "-v",
    "error",
    "-print_format",
    "json",
    "-show_format",
    "-show_streams",
    file,
  ]);
  return JSON.parse(stdout);
};

export const ffmpeg = async (args) => run("ffmpeg", ["-hide_banner", "-loglevel", "error", ...args]);

export const videoStream = (meta) => meta.streams.find((stream) => stream.codec_type === "video");
export const audioStreams = (meta) => meta.streams.filter((stream) => stream.codec_type === "audio");

export const parseRate = (rate) => {
  if (!rate || typeof rate !== "string") {
    return null;
  }
  const [num, den] = rate.split("/").map(Number);
  if (!den) {
    return null;
  }
  return num / den;
};

export const formatSeconds = (seconds) => {
  if (!Number.isFinite(seconds)) {
    return "n/a";
  }
  const minutes = Math.floor(seconds / 60);
  const rest = seconds - minutes * 60;
  return minutes > 0 ? `${minutes}m ${rest.toFixed(2)}s` : `${rest.toFixed(2)}s`;
};

export const summarize = (meta) => {
  const video = videoStream(meta);
  const audio = audioStreams(meta);

  return {
    path: meta.format.filename,
    container: meta.format.format_name,
    durationSeconds: Number(meta.format.duration),
    sizeBytes: Number(meta.format.size),
    bitrateKbps: Math.round(Number(meta.format.bit_rate) / 1000),
    video: video
      ? {
          codec: video.codec_name,
          width: video.width,
          height: video.height,
          fps: parseRate(video.avg_frame_rate),
          frames: Number(video.nb_frames ?? 0),
          pixelFormat: video.pix_fmt,
        }
      : null,
    audio: audio.map((stream) => ({
      codec: stream.codec_name,
      sampleRate: Number(stream.sample_rate),
      channels: stream.channels,
      durationSeconds: Number(stream.duration ?? 0),
    })),
  };
};

/** Mean luminance (0-255) of one frame — used for blank-frame detection. */
export const frameLuminance = async (file, timeSeconds) => {
  const { stderr } = await run("ffmpeg", [
    "-hide_banner",
    "-nostats",
    "-ss",
    String(timeSeconds),
    "-i",
    file,
    "-frames:v",
    "1",
    "-vf",
    "signalstats,metadata=print",
    "-f",
    "null",
    "-",
  ]);

  const match = stderr.match(/lavfi\.signalstats\.YAVG=([0-9.]+)/);
  return match ? Number(match[1]) : null;
};

export const projectRoot = process.cwd();

export const resolveFromRoot = (...parts) => path.resolve(projectRoot, ...parts);
