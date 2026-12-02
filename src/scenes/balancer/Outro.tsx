import React from "react";
import { AbsoluteFill, random, useCurrentFrame } from "remotion";
import { theme } from "../../theme";
import { beat, copyOf, FadeEdges, Shot } from "./ui";

const COPY = copyOf("outro");

const MOTES = Array.from({ length: 46 }).map((_, index) => ({
  x: random(`m-x-${index}`),
  y: random(`m-y-${index}`),
  size: 1 + random(`m-s-${index}`) * 2.4,
  speed: 0.2 + random(`m-v-${index}`) * 0.5,
}));

/**
 * 09 — the closing card.
 */
export const Outro: React.FC = () => {
  const frame = useCurrentFrame();
  const duration = COPY.durationInFrames;

  const text = beat(frame, 4, 40);
  const number = beat(frame, 54, 96);
  const sources = beat(frame, 120, 160);

  return (
    <Shot copy={COPY} accent="amber" grid={false}>
      <AbsoluteFill
        style={{
          background: "radial-gradient(60% 50% at 50% 46%, rgba(255,138,76,0.07), transparent 70%)",
        }}
      />

      {MOTES.map((mote, index) => (
        <div
          key={index}
          style={{
            position: "absolute",
            left: mote.x * 1920,
            top: (mote.y * 1080 + frame * mote.speed) % 1080,
            width: mote.size,
            height: mote.size,
            borderRadius: 2,
            background: theme.colors.amber,
            opacity: 0.12 + 0.1 * Math.sin((frame + index) / 30),
          }}
        />
      ))}

      <div
        style={{
          position: "absolute",
          inset: 0,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <div
          style={{
            marginBottom: 34,
            fontFamily: theme.fonts.mono,
            fontSize: 21,
            fontWeight: 600,
            letterSpacing: "0.24em",
            color: theme.colors.amber,
            opacity: beat(frame, 14, 44),
          }}
        >
          {COPY.stat}
        </div>

        <div
          style={{
            fontFamily: theme.fonts.sans,
            fontSize: 74,
            fontWeight: 700,
            color: theme.colors.ink,
            letterSpacing: "-0.02em",
            lineHeight: 1.4,
            opacity: text,
          }}
        >
          {COPY.end1}
        </div>
        <div
          style={{
            fontFamily: theme.fonts.sans,
            fontSize: 74,
            fontWeight: 700,
            color: theme.colors.round,
            letterSpacing: "-0.02em",
            lineHeight: 1.4,
            opacity: beat(frame, 22, 58),
          }}
        >
          {COPY.end2}
        </div>

        <div
          style={{
            marginTop: 46,
            display: "flex",
            alignItems: "baseline",
            gap: 14,
            fontFamily: theme.fonts.mono,
            fontVariantNumeric: "tabular-nums",
            opacity: number,
          }}
        >
          <span style={{ fontSize: 28, color: theme.colors.inkDim }}>17.987862</span>
          <span style={{ fontSize: 28, color: theme.colors.round }}>→</span>
          <span style={{ fontSize: 28, color: theme.colors.round }}>17</span>
        </div>
      </div>

      <div
        style={{
          position: "absolute",
          left: 96,
          right: 96,
          bottom: 34,
          display: "flex",
          justifyContent: "space-between",
          gap: 40,
          opacity: sources,
        }}
      >
        <div
          style={{
            fontFamily: theme.fonts.mono,
            fontSize: 12,
            letterSpacing: "0.1em",
            color: "rgba(154,167,188,0.45)",
            maxWidth: 1180,
            lineHeight: 1.7,
          }}
        >
          {COPY.caliber}
        </div>
        <div
          style={{
            fontFamily: theme.fonts.mono,
            fontSize: 12,
            letterSpacing: "0.1em",
            color: "rgba(154,167,188,0.45)",
            textAlign: "right",
            whiteSpace: "nowrap",
          }}
        >
          {COPY.source}
        </div>
      </div>

      <FadeEdges duration={duration} inFrames={6} outFrames={14} />
    </Shot>
  );
};
