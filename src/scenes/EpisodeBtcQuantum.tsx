import React from "react";
import {
  AbsoluteFill,
  Audio,
  interpolate,
  Sequence,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { Subtitles } from "../components/Subtitles";
import { useSrt } from "../audio/use-srt";
import { theme, VIDEO } from "../theme";
import script from "../content/episodes/btc-quantum/script.json";
import timeline from "../content/episodes/btc-quantum/timeline.json";
import type { ShotProps } from "./btc/threat";
import {
  ShotAi,
  ShotBank,
  ShotBlast,
  ShotBoundary,
  ShotCover,
  ShotHash,
  ShotKeyPair,
  ShotQuantum,
  ShotSignature,
} from "./btc/threat";
import { ShotBip360, ShotBip361, ShotBipFlow, ShotCentral, ShotDeployed, ShotForged, ShotMigration, ShotOutro } from "./btc/upgrade";

const SHOTS: Record<string, React.FC<ShotProps>> = {
  cover: ShotCover,
  keypair: ShotKeyPair,
  signature: ShotSignature,
  bank: ShotBank,
  ai: ShotAi,
  quantum: ShotQuantum,
  blast: ShotBlast,
  hash: ShotHash,
  boundary: ShotBoundary,
  forged: ShotForged,
  central: ShotCentral,
  bipflow: ShotBipFlow,
  deployed: ShotDeployed,
  bip360: ShotBip360,
  bip361: ShotBip361,
  migration: ShotMigration,
  outro: ShotOutro,
};

type Track = {
  id: string;
  audio: string;
  audioStartFrame: number;
  audioSeconds: number;
};

const tracks = timeline.shots as Track[];
const totalFrames = timeline.totalFrames;
const fps = timeline.fps;

/** Frames where narration is speaking, used to duck the music bed. */
const speaking = tracks.map((track) => [
  track.audioStartFrame - 6,
  track.audioStartFrame + Math.ceil(track.audioSeconds * fps) + 8,
]);

const duckGain = (frame: number): number => {
  let gain = 0.24;
  for (const [start, end] of speaking) {
    if (frame >= start - 10 && frame <= end + 10) {
      const distance = frame < start ? start - frame : frame > end ? frame - end : 0;
      const proximity = interpolate(distance, [0, 10], [1, 0], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      });
      gain = Math.min(gain, 0.1 + (1 - proximity) * 0.14);
    }
  }
  return gain;
};

const ProgressRail: React.FC<{ total: number }> = ({ total }) => {
  const frame = useCurrentFrame();
  const progress = Math.min(1, frame / total);
  const chapters = script.shots.reduce<{ at: number; label: string }[]>((acc, shot, index) => {
    const chapter = shot.chapter ?? "";
    if (index === 0 || acc[acc.length - 1]?.label !== chapter) {
      acc.push({ at: timeline.shots[index].from / total, label: chapter });
    }
    return acc;
  }, []);

  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 3, zIndex: 40 }}>
      <div style={{ position: "absolute", inset: 0, background: "rgba(255,255,255,0.06)" }} />
      <div
        style={{
          position: "absolute",
          left: 0,
          top: 0,
          bottom: 0,
          width: `${progress * 100}%`,
          background: `linear-gradient(90deg, ${theme.colors.cyan}, ${theme.colors.violet})`,
          boxShadow: `0 0 14px ${theme.colors.cyan}88`,
        }}
      />
      {chapters.slice(1).map((chapter) => (
        <div
          key={`${chapter.label}-${chapter.at}`}
          style={{ position: "absolute", left: `${chapter.at * 100}%`, top: 0, width: 1, height: 8, background: "rgba(255,255,255,0.35)" }}
        />
      ))}
    </div>
  );
};

/**
 * Episode BTC-Quantum — one composition, one render.
 *
 * Picture, narration and captions share a single timeline generated from the
 * measured voiceover (`timeline.json`), so nothing can drift.
 */
export const EpisodeBtcQuantum: React.FC = () => {
  const captions = useSrt(staticFile("subtitles/btc-quantum.srt"));
  const { fps: compositionFps } = useVideoConfig();

  return (
    <AbsoluteFill style={{ backgroundColor: theme.colors.bg }}>
      {script.shots.map((shot, index) => {
        const timing = timeline.shots[index];
        const Component = SHOTS[shot.visual] ?? ShotCover;

        return (
          <Sequence
            key={shot.id}
            from={timing.from}
            durationInFrames={timing.durationInFrames}
            name={`${shot.id} · ${shot.title}`}
          >
            <Component duration={timing.durationInFrames} />
          </Sequence>
        );
      })}

      {/* music bed, ducked under every narration line */}
      <Audio src={staticFile("audio/bgm/bed.mp3")} volume={(frame) => duckGain(frame)} />

      {/* voiceover, one clip per shot */}
      {tracks.map((track) => (
        <Sequence
          key={`vo-${track.id}`}
          from={track.audioStartFrame}
          durationInFrames={Math.ceil(track.audioSeconds * compositionFps) + 2}
          layout="none"
          name={`vo:${track.id}`}
        >
          <Audio src={staticFile(track.audio)} volume={1.35} />
        </Sequence>
      ))}

      <Subtitles captions={captions} bottom={64} maxWidth={1280} />
      <ProgressRail total={totalFrames} />
    </AbsoluteFill>
  );
};

export const BTC_QUANTUM = {
  id: "Episode-BTC-Quantum",
  durationInFrames: totalFrames,
  fps: VIDEO.fps,
  width: VIDEO.width,
  height: VIDEO.height,
};
