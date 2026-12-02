import type React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";

export type EnterDirection = "up" | "down" | "left" | "right" | "none";

export type EnterOptions = {
  /** Frames to wait before the element starts moving. */
  delay?: number;
  /** Travel distance in px. */
  distance?: number;
  direction?: EnterDirection;
  damping?: number;
  stiffness?: number;
  /** Frames used for the opacity ramp. */
  fadeFrames?: number;
};

export type EnterResult = {
  progress: number;
  opacity: number;
  style: React.CSSProperties;
};

const offsetFor = (direction: EnterDirection, amount: number) => {
  switch (direction) {
    case "up":
      return { x: 0, y: amount };
    case "down":
      return { x: 0, y: -amount };
    case "left":
      return { x: amount, y: 0 };
    case "right":
      return { x: -amount, y: 0 };
    default:
      return { x: 0, y: 0 };
  }
};

/**
 * Spring-based entrance used by every text and panel in the project.
 * Deterministic: derived only from the current frame, never from wall time.
 */
export const useEnter = ({
  delay = 0,
  distance = 46,
  direction = "up",
  damping = 200,
  stiffness = 110,
  fadeFrames = 14,
}: EnterOptions = {}): EnterResult => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const progress = spring({
    frame: frame - delay,
    fps,
    config: { damping, stiffness, mass: 1 },
  });

  const opacity = interpolate(frame - delay, [0, fadeFrames], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const remaining = (1 - progress) * distance;
  const offset = offsetFor(direction, remaining);

  return {
    progress,
    opacity,
    style: {
      opacity,
      transform: `translate3d(${offset.x}px, ${offset.y}px, 0)`,
      willChange: "transform, opacity",
    },
  };
};

/** Stagger helper: returns the delay for the n-th item of a list. */
export const staggerDelay = (index: number, base = 0, step = 6): number =>
  base + index * step;
