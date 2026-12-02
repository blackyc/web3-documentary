import React from "react";
import { theme } from "../theme";

type Props = {
  /** 0..1 stroke draw-on progress. */
  progress: number;
  /** Composition frame, used for continuous rotation. */
  frame: number;
  color?: string;
  size?: number;
};

const HEX = Array.from({ length: 6 }).map((_, index) => {
  const angle = (Math.PI / 3) * index - Math.PI / 2;
  return { x: 260 + Math.cos(angle) * 180, y: 260 + Math.sin(angle) * 180, angle };
});

const hexPath = `M ${HEX.map((point) => `${point.x} ${point.y}`).join(" L ")} Z`;

/**
 * Cryptographic seal: hexagon (a circuit boundary), rotating dashed ring,
 * three orbiting nodes (prover / circuit / verifier) and a keyhole core.
 */
export const CipherGlyph: React.FC<Props> = ({
  progress,
  frame,
  color = theme.colors.cyan,
  size = 560,
}) => {
  const spin = frame * 0.35;
  const counterSpin = -frame * 0.22;
  const core = Math.max(0, Math.min(1, (progress - 0.55) / 0.45));
  const orbit = Math.max(0, Math.min(1, (progress - 0.25) / 0.75));

  return (
    <svg width={size} height={size} viewBox="0 0 520 520" style={{ overflow: "visible" }}>
      <defs>
        <radialGradient id="glyph-core" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor={color} stopOpacity="0.55" />
          <stop offset="70%" stopColor={color} stopOpacity="0.06" />
          <stop offset="100%" stopColor={color} stopOpacity="0" />
        </radialGradient>
        <filter id="glyph-glow" x="-40%" y="-40%" width="180%" height="180%">
          <feGaussianBlur stdDeviation="7" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>

      <circle cx="260" cy="260" r="232" fill="url(#glyph-core)" opacity={0.55 * progress} />

      <g transform={`rotate(${spin} 260 260)`}>
        <circle
          cx="260"
          cy="260"
          r="228"
          fill="none"
          stroke={color}
          strokeOpacity={0.28}
          strokeWidth={1.5}
          strokeDasharray="2 14"
        />
      </g>

      <g transform={`rotate(${counterSpin} 260 260)`} opacity={progress}>
        <circle
          cx="260"
          cy="260"
          r="196"
          fill="none"
          stroke={theme.colors.violet}
          strokeOpacity={0.4}
          strokeWidth={1}
          strokeDasharray="38 16"
        />
      </g>

      <path
        d={hexPath}
        fill="none"
        stroke={color}
        strokeWidth={2.5}
        strokeLinejoin="round"
        pathLength={1}
        strokeDasharray="1 1"
        strokeDashoffset={1 - progress}
        filter="url(#glyph-glow)"
      />

      <path
        d={`M 260 130 L 260 390`}
        stroke={color}
        strokeOpacity={0.12}
        strokeWidth={1}
      />
      <path
        d={`M 130 260 L 390 260`}
        stroke={color}
        strokeOpacity={0.12}
        strokeWidth={1}
      />

      {HEX.map((point, index) => {
        const appear = Math.max(0, Math.min(1, (orbit - index * 0.12) / 0.25));
        return (
          <g key={index} opacity={appear}>
            <circle cx={point.x} cy={point.y} r={11} fill={theme.colors.bg} stroke={color} strokeWidth={2} />
            <circle cx={point.x} cy={point.y} r={4} fill={color} />
          </g>
        );
      })}

      <g opacity={core}>
        <circle cx="260" cy="260" r="46" fill="none" stroke={color} strokeOpacity={0.5} strokeWidth={1.5} />
        <circle cx="260" cy="248" r="13" fill="none" stroke={color} strokeWidth={3} />
        <path d="M 260 261 L 260 288" stroke={color} strokeWidth={3} strokeLinecap="round" />
        <path d="M 254 274 L 266 274" stroke={color} strokeWidth={3} strokeLinecap="round" />
      </g>
    </svg>
  );
};
