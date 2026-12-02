import React from "react";
import { Easing, useCurrentFrame } from "remotion";
import { theme } from "../../theme";
import { beat, Chip, copyOf, FadeEdges, Grid3D, Header, Shot, SourceTag } from "./ui";

const COPY = copyOf("attack");

const PHASE_COLOR: Record<string, string> = {
  amber: theme.colors.amber,
  danger: theme.colors.danger,
  ok: theme.colors.ok,
};

const CELL = 18;
const GAP = 5;
const PER_ROW = 16;

const POOL_A = { name: "osETH / WETH", swaps: 121, drain: 22, loop: 90, settle: 9 };
const POOL_B = { name: "wstETH / WETH", swaps: 105 };
const TOTAL = POOL_A.swaps + POOL_B.swaps;

/** One cell per swap. Colour only where we know the phase split. */
const Matrix: React.FC<{
  count: number;
  offset: number;
  lit: number;
  phaseA?: boolean;
}> = ({ count, offset, lit, phaseA = false }) => (
  <div style={{ display: "grid", gridTemplateColumns: `repeat(${PER_ROW}, ${CELL}px)`, gap: GAP }}>
    {Array.from({ length: count }).map((_, index) => {
      const globalIndex = offset + index;
      const on = globalIndex < lit;
      let color: string = theme.colors.violet;
      if (phaseA) {
        if (index < POOL_A.drain) color = PHASE_COLOR.amber;
        else if (index < POOL_A.drain + POOL_A.loop) color = PHASE_COLOR.danger;
        else color = PHASE_COLOR.ok;
      }
      return (
        <div
          key={index}
          style={{
            width: CELL,
            height: CELL,
            borderRadius: 2,
            background: on ? color : "rgba(140,165,200,0.10)",
            border: `1px solid ${on ? `${color}CC` : "rgba(140,165,200,0.13)"}`,
            boxShadow: on ? `0 0 8px ${color}44` : undefined,
            opacity: phaseA ? 1 : 0.75,
          }}
        />
      );
    })}
  </div>
);

/**
 * 03 — one transaction, 226 swaps across two pools.
 */
export const Attack: React.FC = () => {
  const frame = useCurrentFrame();
  const duration = COPY.durationInFrames;

  const gridIn = beat(frame, 100, 150);
  const progress = beat(frame, 150, 410, Easing.inOut(Easing.cubic));
  const lit = Math.round(progress * TOTAL);
  const cards = beat(frame, 24, 60);
  const second = beat(frame, 84, 122);
  const note = beat(frame, 420, 456);

  return (
    <Shot copy={COPY} accent="cyan">
      <Grid3D y={920} opacity={0.1} />
      <Header copy={COPY} frame={frame} width={560} titleSize={46} top={76} />

      {/* tx cards */}
      <div style={{ position: "absolute", left: 96, top: 356, width: 560, opacity: cards }}>
        <div
          style={{
            padding: "18px 22px",
            borderRadius: 8,
            border: `1px solid ${theme.colors.cyan}44`,
            background: "rgba(61,225,255,0.05)",
          }}
        >
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <span style={{ fontFamily: theme.fonts.mono, fontSize: 14, letterSpacing: "0.16em", color: theme.colors.cyan }}>
              {COPY.tx1Label}
            </span>
            <span style={{ fontFamily: theme.fonts.mono, fontSize: 12, letterSpacing: "0.14em", color: theme.colors.inkMute }}>
              07:46:47
            </span>
          </div>
          <div style={{ marginTop: 8, fontFamily: theme.fonts.sans, fontSize: 19, color: theme.colors.ink }}>
            {COPY.tx1Meta}
          </div>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: 12, height: 46, opacity: second, paddingLeft: 22 }}>
          <div style={{ width: 1, height: 28, background: `${theme.colors.inkMute}66` }} />
          <span style={{ fontFamily: theme.fonts.mono, fontSize: 12, letterSpacing: "0.18em", color: theme.colors.inkMute }}>
            84 秒
          </span>
        </div>

        <div
          style={{
            padding: "18px 22px",
            borderRadius: 8,
            border: `1px solid ${theme.colors.amber}44`,
            background: "rgba(255,196,107,0.05)",
            opacity: second,
            transform: `translateY(${(1 - second) * 10}px)`,
          }}
        >
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <span style={{ fontFamily: theme.fonts.mono, fontSize: 14, letterSpacing: "0.16em", color: theme.colors.amber }}>
              {COPY.tx2Label}
            </span>
            <span style={{ fontFamily: theme.fonts.mono, fontSize: 12, letterSpacing: "0.14em", color: theme.colors.inkMute }}>
              07:48:11
            </span>
          </div>
          <div style={{ marginTop: 8, fontFamily: theme.fonts.sans, fontSize: 19, color: theme.colors.ink }}>
            {COPY.tx2Meta}
          </div>
        </div>
      </div>

      {/* the swap matrix */}
      <div
        style={{
          position: "absolute",
          left: 730,
          top: 150,
          width: 1094,
          height: 646,
          borderRadius: 14,
          border: `1px solid ${theme.colors.line}`,
          background: "linear-gradient(160deg, rgba(11,18,30,0.86), rgba(5,9,16,0.62))",
          opacity: gridIn,
          transform: `translateY(${(1 - gridIn) * 14}px)`,
        }}
      >
        <div style={{ position: "absolute", left: 32, top: 24, display: "flex", alignItems: "baseline", gap: 14 }}>
          <span style={{ fontFamily: theme.fonts.mono, fontSize: 13, letterSpacing: "0.26em", color: theme.colors.inkDim }}>
            ONE BATCHSWAP
          </span>
          <span
            style={{
              fontFamily: theme.fonts.mono,
              fontSize: 46,
              fontWeight: 700,
              color: theme.colors.cyan,
              letterSpacing: "-0.03em",
              fontVariantNumeric: "tabular-nums",
            }}
          >
            {lit}
          </span>
          <span style={{ fontFamily: theme.fonts.mono, fontSize: 13, letterSpacing: "0.2em", color: theme.colors.inkMute }}>
            / {TOTAL} SWAPS
          </span>
        </div>

        {/* pool A */}
        <div style={{ position: "absolute", left: 32, top: 92 }}>
          <div style={{ display: "flex", alignItems: "baseline", gap: 10, marginBottom: 10 }}>
            <span style={{ fontFamily: theme.fonts.mono, fontSize: 13, letterSpacing: "0.16em", color: theme.colors.amber }}>
              {POOL_A.name}
            </span>
            <span style={{ fontFamily: theme.fonts.mono, fontSize: 13, color: theme.colors.inkDim }}>121</span>
          </div>
          <Matrix count={POOL_A.swaps} offset={0} lit={lit} phaseA />
        </div>

        {/* pool B */}
        <div style={{ position: "absolute", left: 32, top: 330 }}>
          <div style={{ display: "flex", alignItems: "baseline", gap: 10, marginBottom: 10 }}>
            <span style={{ fontFamily: theme.fonts.mono, fontSize: 13, letterSpacing: "0.16em", color: theme.colors.violet }}>
              {POOL_B.name}
            </span>
            <span style={{ fontFamily: theme.fonts.mono, fontSize: 13, color: theme.colors.inkDim }}>105</span>
            <span style={{ fontFamily: theme.fonts.sans, fontSize: 14, color: theme.colors.inkMute }}>
              同一笔交易里的第二个池子
            </span>
          </div>
          <Matrix count={POOL_B.swaps} offset={POOL_A.swaps} lit={lit} />
        </div>

        {/* phase legend for pool A */}
        <div
          style={{
            position: "absolute",
            right: 34,
            top: 94,
            width: 330,
            display: "flex",
            flexDirection: "column",
            gap: 20,
            opacity: beat(frame, 180, 240),
          }}
        >
          <div
            style={{
              fontFamily: theme.fonts.mono,
              fontSize: 12,
              letterSpacing: "0.18em",
              color: theme.colors.inkMute,
              marginBottom: 2,
            }}
          >
            osETH / WETH 拆开看
          </div>
          {[
            { name: "抽干", steps: POOL_A.drain, color: theme.colors.amber },
            { name: "来回", steps: POOL_A.loop, color: theme.colors.danger },
            { name: "结账", steps: POOL_A.settle, color: theme.colors.ok },
          ].map((phase) => (
            <div
              key={phase.name}
              style={{
                paddingLeft: 14,
                borderLeft: `2px solid ${phase.color}`,
              }}
            >
              <div style={{ fontFamily: theme.fonts.mono, fontSize: 13, letterSpacing: "0.18em", color: phase.color }}>
                {phase.steps} SWAPS
              </div>
              <div style={{ marginTop: 4, fontFamily: theme.fonts.sans, fontSize: 24, fontWeight: 700, color: theme.colors.ink }}>
                {phase.name}
              </div>

            </div>
          ))}
        </div>

        <div
          style={{
            position: "absolute",
            left: 32,
            bottom: 24,
            display: "flex",
            alignItems: "center",
            gap: 12,
            opacity: note,
          }}
        >
          <div style={{ width: 3, height: 22, background: theme.colors.cyan }} />
          <span style={{ fontFamily: theme.fonts.sans, fontSize: 19, color: theme.colors.inkDim }}>{COPY.note}</span>
        </div>
      </div>

      <div style={{ position: "absolute", right: 92, bottom: 92, opacity: note }}>
        <Chip color={theme.colors.cyan} size={12}>
          block 23717397 · 226 swaps
        </Chip>
      </div>

      <SourceTag text={`SOURCE · ${COPY.source}`} />
      <FadeEdges duration={duration} />
    </Shot>
  );
};
