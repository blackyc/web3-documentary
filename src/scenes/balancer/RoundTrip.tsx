import React from "react";
import { Easing, useCurrentFrame } from "remotion";
import { theme } from "../../theme";
import { beat, Chip, copyOf, FadeEdges, Grid3D, Header, Shot, SourceTag } from "./ui";
import { POOLS, RateChart, Flow } from "./viz";

const COPY = copyOf("loop");

const NODE_A = { x: 800, y: 470 };
const NODE_B = { x: 1078, y: 470 };
const R = 62;

/**
 * 05 — phase two: 30 rounds of a three-swap round trip.
 */
export const RoundTrip: React.FC = () => {
  const frame = useCurrentFrame();
  const duration = COPY.durationInFrames;

  const rounds = beat(frame, 190, 660, Easing.inOut(Easing.cubic));
  const loopIn = beat(frame, 50, 110);
  const trick = beat(frame, 240, 300);
  const caption = beat(frame, 620, 672);

  const round = Math.min(POOLS.oseth.rounds, Math.floor(rounds * POOLS.oseth.rounds) + 1);

  return (
    <Shot copy={COPY} accent="danger">
      <Grid3D y={900} opacity={0.12} color={theme.colors.danger} />
      <Header copy={COPY} frame={frame} width={660} titleSize={44} top={76} />

      {/* the loop */}
      <div style={{ position: "absolute", inset: 0, opacity: loopIn }}>
        <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
          <defs>
            <marker id="rt-cyan" markerWidth="9" markerHeight="9" refX="5" refY="3" orient="auto">
              <path d="M0,0 L6,3 L0,6" fill="none" stroke={theme.colors.cyan} strokeWidth="1.4" />
            </marker>
            <marker id="rt-amber" markerWidth="9" markerHeight="9" refX="5" refY="3" orient="auto">
              <path d="M0,0 L6,3 L0,6" fill="none" stroke={theme.colors.amber} strokeWidth="1.4" />
            </marker>
          </defs>

          <path
            d={`M ${NODE_A.x + 30} ${NODE_A.y - 44} C ${NODE_A.x + 70} ${NODE_A.y - 150}, ${
              NODE_B.x - 70
            } ${NODE_B.y - 150}, ${NODE_B.x - 30} ${NODE_B.y - 44}`}
            fill="none"
            stroke={theme.colors.cyan}
            strokeWidth={1.6}
            strokeDasharray="4 7"
            markerEnd="url(#rt-cyan)"
            opacity={0.75}
          />
          <path
            d={`M ${NODE_B.x - 30} ${NODE_B.y + 44} C ${NODE_B.x - 70} ${NODE_B.y + 150}, ${
              NODE_A.x + 70
            } ${NODE_A.y + 150}, ${NODE_A.x + 30} ${NODE_A.y + 44}`}
            fill="none"
            stroke={theme.colors.amber}
            strokeWidth={1.6}
            strokeDasharray="4 7"
            markerEnd="url(#rt-amber)"
            opacity={0.75}
          />
        </svg>

        {/* particles on both legs */}
        <Flow
          from={{ x: NODE_A.x + 20, y: NODE_A.y - 60 }}
          to={{ x: NODE_B.x - 20, y: NODE_B.y - 60 }}
          bend={110}
          color={theme.colors.cyan}
          count={14}
          frame={frame}
          speed={0.02}
          size={4}
          seed="rt-a"
        />
        <Flow
          from={{ x: NODE_B.x - 20, y: NODE_B.y + 60 }}
          to={{ x: NODE_A.x + 20, y: NODE_A.y + 60 }}
          bend={-110}
          color={theme.colors.amber}
          count={14}
          frame={frame}
          speed={0.02}
          size={4}
          seed="rt-b"
        />

        {/* nodes */}
        {[
          { node: NODE_A, label: "WETH", color: theme.colors.cyan },
          { node: NODE_B, label: "osETH", color: theme.colors.amber },
        ].map(({ node, label, color }) => (
          <div
            key={label}
            style={{
              position: "absolute",
              left: node.x - R,
              top: node.y - R,
              width: R * 2,
              height: R * 2,
              borderRadius: R,
              border: `1px solid ${color}77`,
              background: `radial-gradient(circle at 36% 32%, ${color}33, rgba(6,10,18,0.9))`,
              boxShadow: `0 0 40px ${color}22`,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontFamily: theme.fonts.mono,
              fontSize: 15,
              letterSpacing: "0.08em",
              color,
            }}
          >
            {label}
          </div>
        ))}

        <div
          style={{
            position: "absolute",
            left: (NODE_A.x + NODE_B.x) / 2 - 60,
            top: NODE_A.y - 22,
            width: 120,
            textAlign: "center",
            fontFamily: theme.fonts.mono,
            fontSize: 13,
            letterSpacing: "0.2em",
            color: theme.colors.inkMute,
          }}
        >
          × 30 轮
        </div>
      </div>

      {/* round counter */}
      <div style={{ position: "absolute", left: 96, top: 372, opacity: loopIn }}>
        <div
          style={{
            fontFamily: theme.fonts.mono,
            fontSize: 13,
            letterSpacing: "0.24em",
            color: theme.colors.danger,
          }}
        >
          ROUND
        </div>
        <div
          style={{
            display: "flex",
            alignItems: "baseline",
            gap: 8,
            fontFamily: theme.fonts.mono,
            fontVariantNumeric: "tabular-nums",
          }}
        >
          <span style={{ fontSize: 86, fontWeight: 700, color: theme.colors.ink, letterSpacing: "-0.04em" }}>
            {String(round).padStart(2, "0")}
          </span>
          <span style={{ fontSize: 20, color: theme.colors.inkMute }}>/ 30</span>
        </div>
      </div>

      {/* trick callout */}
      <div
        style={{
          position: "absolute",
          left: 96,
          top: 590,
          width: 470,
          opacity: trick,
          transform: `translateY(${(1 - trick) * 10}px)`,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <span
            style={{
              fontFamily: theme.fonts.mono,
              fontSize: 40,
              fontWeight: 700,
              color: theme.colors.round,
              letterSpacing: "-0.02em",
            }}
          >
            {COPY.trickLabel}
          </span>
          <Chip color={theme.colors.round} size={12}>
            每轮第 2 笔
          </Chip>
        </div>
        <div
          style={{
            marginTop: 10,
            fontFamily: theme.fonts.sans,
            fontSize: 19,
            lineHeight: 1.6,
            color: theme.colors.inkDim,
            width: 480,
          }}
        >
          {COPY.trickText}
        </div>
      </div>

      {/* rate chart */}
      <div
        style={{
          position: "absolute",
          left: 1200,
          top: 214,
          width: 620,
          height: 600,
          borderRadius: 14,
          border: `1px solid ${theme.colors.line}`,
          background: "linear-gradient(160deg, rgba(11,18,30,0.82), rgba(5,9,16,0.62))",
          opacity: beat(frame, 90, 150),
        }}
      >
        <div
          style={{
            position: "absolute",
            left: 30,
            top: 24,
            display: "flex",
            alignItems: "center",
            gap: 12,
            fontFamily: theme.fonts.mono,
            fontSize: 12,
            letterSpacing: "0.2em",
            color: theme.colors.inkDim,
          }}
        >
          <span style={{ width: 7, height: 7, background: theme.colors.danger, boxShadow: `0 0 10px ${theme.colors.danger}` }} />
          {COPY.rateLabel}
        </div>

        <RateChart
          x={20}
          y={70}
          width={620}
          height={490}
          rounds={POOLS.oseth.rounds}
          progress={rounds}
          before={POOLS.oseth.rate.before}
          after={POOLS.oseth.rate.after}
          frame={frame}
        />
      </div>

      {/* closing line */}
      <div
        style={{
          position: "absolute",
          left: 96,
          bottom: 84,
          display: "flex",
          alignItems: "center",
          gap: 16,
          opacity: caption,
          transform: `translateY(${(1 - caption) * 12}px)`,
        }}
      >
        <div style={{ width: 3, height: 38, background: theme.colors.danger }} />
        <div
          style={{
            fontFamily: theme.fonts.sans,
            fontSize: 34,
            fontWeight: 700,
            color: theme.colors.ink,
            lineHeight: 1.4,
          }}
        >
          {COPY.caption}
        </div>
      </div>

      <SourceTag text={`SOURCE · ${COPY.source}`} />
      <div
        style={{
          position: "absolute",
          right: 92,
          bottom: 44,
          fontFamily: theme.fonts.mono,
          fontSize: 12,
          letterSpacing: "0.12em",
          color: "rgba(154,167,188,0.4)",
        }}
      >
        {COPY.note}
      </div>
      <FadeEdges duration={duration} />
    </Shot>
  );
};
