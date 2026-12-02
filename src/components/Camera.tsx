import React from "react";
import {
  AbsoluteFill,
  Easing,
  interpolate,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";

export type CameraKeyframe = {
  /** Normalised position in the move, 0..1. */
  at: number;
  scale?: number;
  x?: number;
  y?: number;
  rotate?: number;
  blur?: number;
};

type Props = {
  children: React.ReactNode;
  keyframes: CameraKeyframe[];
  /** Frame at which the move starts, in composition time. */
  start?: number;
  /** Length of the move. Defaults to the remaining composition. */
  durationInFrames?: number;
  style?: React.CSSProperties;
};

const series = (keyframes: CameraKeyframe[], key: keyof CameraKeyframe, fallback: number) =>
  keyframes.map((keyframe) => (keyframe[key] as number | undefined) ?? fallback);

/**
 * Camera-like moves without a real 3D camera: dolly (scale), truck (x/y),
 * dutch (rotate) and defocus (blur), all driven by one normalised timeline.
 * Because it is pure CSS transforms, it composes with any scene content.
 */
export const Camera: React.FC<Props> = ({
  children,
  keyframes,
  start = 0,
  durationInFrames,
  style,
}) => {
  const frame = useCurrentFrame();
  const video = useVideoConfig();

  const total = durationInFrames ?? Math.max(1, video.durationInFrames - start);
  const progress = Math.min(1, Math.max(0, (frame - start) / total));
  const inputRange = keyframes.map((keyframe) => keyframe.at);

  const pick = (key: keyof CameraKeyframe, fallback: number) => {
    if (keyframes.length === 1) {
      return (keyframes[0][key] as number | undefined) ?? fallback;
    }

    return interpolate(progress, inputRange, series(keyframes, key, fallback), {
      easing: Easing.bezier(0.33, 1, 0.68, 1),
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });
  };

  const scale = pick("scale", 1);
  const x = pick("x", 0);
  const y = pick("y", 0);
  const rotate = pick("rotate", 0);
  const blur = pick("blur", 0);

  return (
    <AbsoluteFill style={{ perspective: 1600, overflow: "hidden" }}>
      <AbsoluteFill
        style={{
          transform: `translate3d(${x}px, ${y}px, 0) scale(${scale}) rotate(${rotate}deg)`,
          transformOrigin: "50% 50%",
          filter: blur > 0.05 ? `blur(${blur}px)` : undefined,
          willChange: "transform, filter",
          ...style,
        }}
      >
        {children}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
