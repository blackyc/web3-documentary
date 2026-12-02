import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { theme } from "../theme";
import { Particles } from "./Particles";

type Props = {
  children: React.ReactNode;
  accent?: "cyan" | "violet" | "amber" | "danger";
  grid?: boolean;
  particles?: boolean;
  /** 0 disables the vignette, 1 is the default cinematic falloff. */
  vignette?: number;
  seed?: string;
};

const ACCENT: Record<NonNullable<Props["accent"]>, { color: string; pair: string }> = {
  cyan: { color: theme.colors.cyan, pair: theme.colors.violet },
  violet: { color: theme.colors.violet, pair: theme.colors.cyan },
  amber: { color: theme.colors.amber, pair: theme.colors.cyan },
  danger: { color: theme.colors.danger, pair: theme.colors.violet },
};

const NOISE =
  "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='180' height='180'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='0.42'/%3E%3C/svg%3E\")";

/**
 * The cinematic canvas every scene sits on.
 * Dark base -> colored wash -> technical grid -> particles -> content ->
 * vignette -> film grain.
 */
export const Stage: React.FC<Props> = ({
  children,
  accent = "cyan",
  grid = true,
  particles = true,
  vignette = 1,
  seed = "stage",
}) => {
  const frame = useCurrentFrame();
  const { color: accentColor, pair: secondary } = ACCENT[accent];

  return (
    <AbsoluteFill style={{ backgroundColor: theme.colors.bg, overflow: "hidden" }}>
      <AbsoluteFill
        style={{
          background: [
            `radial-gradient(120% 95% at 12% 0%, ${accentColor}1F 0%, transparent 52%)`,
            `radial-gradient(90% 80% at 92% 100%, ${secondary}1A 0%, transparent 55%)`,
            `radial-gradient(60% 45% at 50% 45%, rgba(20, 32, 52, 0.5) 0%, transparent 70%)`,
          ].join(", "),
        }}
      />

      {grid && (
        <AbsoluteFill
          style={{
            backgroundImage: [
              `linear-gradient(to right, ${theme.colors.line} 1px, transparent 1px)`,
              `linear-gradient(to bottom, ${theme.colors.line} 1px, transparent 1px)`,
            ].join(", "),
            backgroundSize: "120px 120px",
            transform: `translateY(${(frame * 0.12) % 120}px)`,
            maskImage:
              "radial-gradient(75% 65% at 50% 45%, rgba(0,0,0,0.9) 0%, rgba(0,0,0,0.25) 60%, transparent 100%)",
            WebkitMaskImage:
              "radial-gradient(75% 65% at 50% 45%, rgba(0,0,0,0.9) 0%, rgba(0,0,0,0.25) 60%, transparent 100%)",
            opacity: 0.9,
          }}
        />
      )}

      {particles && <Particles seed={seed} color={accentColor} />}

      {children}

      {vignette > 0 && (
        <AbsoluteFill
          style={{
            background:
              "radial-gradient(78% 70% at 50% 48%, transparent 40%, rgba(0,0,0,0.55) 100%)",
            opacity: vignette,
            pointerEvents: "none",
          }}
        />
      )}

      <AbsoluteFill
        style={{
          backgroundImage: NOISE,
          opacity: 0.05,
          mixBlendMode: "overlay",
          pointerEvents: "none",
        }}
      />
    </AbsoluteFill>
  );
};
