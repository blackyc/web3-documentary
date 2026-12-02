import React from "react";
import { AbsoluteFill, random, useCurrentFrame, useVideoConfig } from "remotion";
import { theme } from "../theme";

type Props = {
  count?: number;
  color?: string;
  seed?: string;
  /** Max drift in px over the whole composition. */
  drift?: number;
};

type Dot = {
  x: number;
  y: number;
  radius: number;
  opacity: number;
  speed: number;
  phase: number;
};

/**
 * Deterministic star/particle field. Uses Remotion's seeded `random()` so
 * every render pass produces identical frames.
 */
export const Particles: React.FC<Props> = ({
  count = 90,
  color = theme.colors.cyan,
  seed = "particles",
  drift = 60,
}) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();

  const dots: Dot[] = new Array(count).fill(0).map((_, index) => ({
    x: random(`${seed}-x-${index}`) * 1920,
    y: random(`${seed}-y-${index}`) * 1080,
    radius: 0.6 + random(`${seed}-r-${index}`) * 1.8,
    opacity: 0.08 + random(`${seed}-o-${index}`) * 0.32,
    speed: 0.4 + random(`${seed}-s-${index}`) * 1.8,
    phase: random(`${seed}-p-${index}`) * Math.PI * 2,
  }));

  const progress = frame / Math.max(1, durationInFrames - 1);

  return (
    <AbsoluteFill>
      <svg
        width="100%"
        height="100%"
        viewBox="0 0 1920 1080"
        preserveAspectRatio="none"
        style={{ position: "absolute", inset: 0 }}
      >
        {dots.map((dot, index) => {
          const twinkle = 0.55 + 0.45 * Math.sin(dot.phase + progress * dot.speed * 6);
          const y = dot.y - progress * drift * dot.speed;

          return (
            <circle
              key={index}
              cx={dot.x}
              cy={y}
              r={dot.radius}
              fill={color}
              opacity={dot.opacity * twinkle}
            />
          );
        })}
      </svg>
    </AbsoluteFill>
  );
};
