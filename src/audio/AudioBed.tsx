import React from "react";
import { Audio, Sequence, interpolate, staticFile, useVideoConfig } from "remotion";

export type AudioTrackSpec = {
  /** Path relative to `public/`, e.g. `audio/voiceover.wav`. */
  src: string;
  /** Composition frame where the track starts. */
  from?: number;
  /** Defaults to the rest of the composition. */
  durationInFrames?: number;
  volume?: number;
  fadeInFrames?: number;
  fadeOutFrames?: number;
  loop?: boolean;
  playbackRate?: number;
};

export const secondsToFrames = (seconds: number, fps: number): number =>
  Math.round(seconds * fps);

/**
 * Declarative multi-track audio bed.
 *
 * Every track gets its own `<Sequence>` (independent timeline), its own gain
 * envelope and therefore independent fades. Voiceover, music and SFX should
 * be separate tracks so they can be re-balanced without touching each other.
 */
export const AudioBed: React.FC<{ tracks: AudioTrackSpec[] }> = ({ tracks }) => {
  const { durationInFrames } = useVideoConfig();

  return (
    <>
      {tracks.map((track, index) => {
        const from = track.from ?? 0;
        const duration = track.durationInFrames ?? Math.max(1, durationInFrames - from);
        const fadeIn = Math.max(1, track.fadeInFrames ?? 10);
        const fadeOut = Math.max(1, track.fadeOutFrames ?? 20);
        const baseVolume = track.volume ?? 1;

        return (
          <Sequence
            key={`${track.src}-${index}`}
            from={from}
            durationInFrames={duration}
            layout="none"
            name={`audio:${track.src}`}
          >
            <Audio
              src={staticFile(track.src)}
              loop={track.loop}
              playbackRate={track.playbackRate}
              volume={(frame) => {
                const fadeInGain = interpolate(frame, [0, fadeIn], [0, 1], {
                  extrapolateLeft: "clamp",
                  extrapolateRight: "clamp",
                });
                const fadeOutGain = interpolate(
                  frame,
                  [duration - fadeOut, duration],
                  [1, 0],
                  { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
                );

                return baseVolume * Math.min(fadeInGain, fadeOutGain);
              }}
            />
          </Sequence>
        );
      })}
    </>
  );
};
