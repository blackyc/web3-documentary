import React from "react";
import { Easing, interpolate, useCurrentFrame } from "remotion";
import { theme } from "../../theme";
import { beat, copyOf, FadeEdges, Grid3D, Header, Shot, SourceTag } from "./ui";
import { POOLS, PoolBoard, Flow, FlowCurve, fmt, compact } from "./viz";

const COPY = copyOf("drain");
const POOL = POOLS.oseth;

const START = POOL.balances.before;
const END = { WETH: 0.000067, osETH: 0.000067 };

/**
 * 04 — phase one: BPT in, real assets out, until the pool is a puddle.
 */
export const Drain: React.FC = () => {
  const frame = useCurrentFrame();
  const duration = COPY.durationInFrames;

  const drain = beat(frame, 150, 390, Easing.inOut(Easing.cubic));
  const boardIn = beat(frame, 40, 110);
  const nodeIn = beat(frame, 60, 120);
  const caption = beat(frame, 390, 440);
  const deficit = drain;

  const weth = interpolate(drain, [0, 1], [Number(START.WETH), END.WETH]);
  const oseth = interpolate(drain, [0, 1], [Number(START.osETH), END.osETH]);

  return (
    <Shot copy={COPY} accent="amber">
      <Grid3D y={900} opacity={0.12} color={theme.colors.amber} />
      <Header copy={COPY} frame={frame} width={540} titleSize={48} top={78} />

      {/* attacker */}
      <div
        style={{
          position: "absolute",
          left: 332,
          top: 372,
          width: 250,
          padding: "16px 20px",
          borderRadius: 8,
          border: `1px solid ${theme.colors.danger}55`,
          background: "rgba(255,107,129,0.06)",
          opacity: nodeIn,
        }}
      >
        <div
          style={{
            fontFamily: theme.fonts.mono,
            fontSize: 12,
            letterSpacing: "0.2em",
            color: theme.colors.danger,
          }}
        >
          ATTACKER
        </div>
        <div
          style={{
            marginTop: 8,
            fontFamily: theme.fonts.sans,
            fontSize: 19,
            lineHeight: 1.5,
            color: theme.colors.ink,
          }}
        >
          手里没有 BPT
          <br />
          <span style={{ color: theme.colors.inkDim, fontSize: 17 }}>先欠着，最后一起还</span>
        </div>
      </div>

      {/* flows */}
      <FlowCurve from={{ x: 588, y: 410 }} to={{ x: 762, y: 470 }} color={theme.colors.amber} bend={26} opacity={nodeIn * 0.9} />
      <FlowCurve from={{ x: 762, y: 620 }} to={{ x: 588, y: 520 }} color={theme.colors.cyan} bend={-26} opacity={nodeIn * 0.9} />
      <Flow
        from={{ x: 588, y: 410 }}
        to={{ x: 762, y: 470 }}
        bend={26}
        color={theme.colors.amber}
        count={22}
        intensity={drain > 0.02 && drain < 0.99 ? 1 : 0.12}
        frame={frame}
        speed={0.012}
        seed="bpt-in"
      />
      <Flow
        from={{ x: 762, y: 620 }}
        to={{ x: 588, y: 520 }}
        bend={-26}
        color={theme.colors.cyan}
        count={30}
        intensity={drain > 0.02 && drain < 0.99 ? 1 : 0.12}
        frame={frame}
        speed={0.016}
        seed="token-out"
      />

      {/* pool state */}
      <div style={{ position: "absolute", left: 742, top: 296, opacity: boardIn }}>
        <div
          style={{
            fontFamily: theme.fonts.mono,
            fontSize: 12,
            letterSpacing: "0.24em",
            color: theme.colors.inkMute,
            marginBottom: 14,
          }}
        >
          POOL · {POOL.name} · 实时余额
        </div>
        <PoolBoard
          x={0}
          y={54}
          width={470}
          height={320}
          frame={frame}
          showGhost
          columns={[
            {
              key: "WETH",
              value: weth,
              max: Number(START.WETH),
              ghost: Number(START.WETH),
              color: theme.colors.cyan,
              format: (value) => (value < 0.01 ? "≈ 0" : compact(value, 2)),
            },
            {
              key: "osETH",
              value: oseth,
              max: Number(START.osETH),
              ghost: Number(START.osETH),
              color: theme.colors.amber,
              format: (value) => (value < 0.01 ? "≈ 0" : compact(value, 2)),
            },
          ]}
        />
      </div>

      {/* deficit gauge */}
      <div
        style={{
          position: "absolute",
          left: 1330,
          top: 296,
          width: 170,
          opacity: beat(frame, 170, 220),
        }}
      >
        <div
          style={{
            fontFamily: theme.fonts.mono,
            fontSize: 12,
            letterSpacing: "0.2em",
            color: theme.colors.danger,
            marginBottom: 10,
            whiteSpace: "nowrap",
          }}
        >
          {COPY.deficitTag}
        </div>
        <div
          style={{
            position: "relative",
            width: 54,
            height: 300,
            border: `1px solid ${theme.colors.danger}44`,
            background: "rgba(255,107,129,0.05)",
            overflow: "hidden",
          }}
        >
          <div
            style={{
              position: "absolute",
              left: 0,
              right: 0,
              bottom: 0,
              height: `${deficit * 100}%`,
              background: `linear-gradient(180deg, ${theme.colors.danger}, ${theme.colors.danger}44)`,
              boxShadow: `0 0 24px ${theme.colors.danger}66`,
            }}
          />
          {Array.from({ length: 9 }).map((_, index) => (
            <div
              key={index}
              style={{
                position: "absolute",
                left: 0,
                right: 0,
                bottom: `${(index / 9) * 100}%`,
                height: 1,
                background: "rgba(6,10,18,0.6)",
              }}
            />
          ))}
        </div>
        <div
          style={{
            marginTop: 12,
            fontFamily: theme.fonts.mono,
            fontSize: 22,
            fontWeight: 700,
            color: theme.colors.danger,
          }}
        >
          {Math.round(deficit * 100)}%
        </div>
        <div
          style={{
            marginTop: 6,
            fontFamily: theme.fonts.sans,
            fontSize: 15,
            lineHeight: 1.5,
            color: theme.colors.inkMute,
            width: 160,
          }}
        >
          账面欠账
          <br />
          （相对于初始规模）
        </div>
      </div>

      {/* the 22 steps, one by one */}
      <div
        style={{
          position: "absolute",
          left: 1508,
          top: 300,
          opacity: beat(frame, 200, 250),
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "baseline",
            gap: 10,
            fontFamily: theme.fonts.mono,
          }}
        >
          <span style={{ fontSize: 34, fontWeight: 700, color: theme.colors.amber }}>22</span>
          <span style={{ fontSize: 12, letterSpacing: "0.2em", color: theme.colors.inkMute }}>STEPS</span>
        </div>
        <div
          style={{
            marginTop: 14,
            display: "grid",
            gridTemplateColumns: "repeat(6, 26px)",
            gap: 7,
          }}
        >
          {Array.from({ length: 22 }).map((_, index) => {
            const on = index < Math.round(drain * 22);
            return (
              <div
                key={index}
                style={{
                  width: 26,
                  height: 26,
                  borderRadius: 3,
                  background: on ? theme.colors.amber : "rgba(140,165,200,0.10)",
                  border: `1px solid ${on ? `${theme.colors.amber}CC` : "rgba(140,165,200,0.14)"}`,
                  boxShadow: on ? `0 0 10px ${theme.colors.amber}44` : undefined,
                }}
              />
            );
          })}
        </div>
        <div
          style={{
            marginTop: 16,
            width: 190,
            fontFamily: theme.fonts.sans,
            fontSize: 16,
            lineHeight: 1.5,
            color: theme.colors.inkMute,
          }}
        >
          每一步都是
          <br />
          同一个动作
        </div>
      </div>

      {/* copy */}
      <div style={{ position: "absolute", left: 96, top: 566, width: 560 }}>
        <div
          style={{
            fontFamily: theme.fonts.sans,
            fontSize: 21,
            lineHeight: 1.7,
            color: theme.colors.inkDim,
            opacity: beat(frame, 120, 175),
          }}
        >
          {COPY.body}
        </div>
        <div
          style={{
            marginTop: 30,
            fontFamily: theme.fonts.sans,
            fontSize: 34,
            fontWeight: 700,
            lineHeight: 1.5,
            color: theme.colors.amber,
            opacity: caption,
            transform: `translateY(${(1 - caption) * 10}px)`,
            textWrap: "balance",
          }}
        >
          {COPY.caption}
        </div>

        <div
          style={{
            marginTop: 28,
            display: "flex",
            gap: 26,
            opacity: beat(frame, 430, 470),
            fontFamily: theme.fonts.mono,
            fontSize: 13,
            letterSpacing: "0.12em",
            color: theme.colors.inkMute,
          }}
        >
          <span>WETH {fmt(START.WETH, 2)} → 0</span>
          <span>osETH {fmt(START.osETH, 2)} → 0</span>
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
