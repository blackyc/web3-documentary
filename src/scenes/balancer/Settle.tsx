import React from "react";
import { Easing, interpolate, useCurrentFrame } from "remotion";
import { theme } from "../../theme";
import { beat, Chip, copyOf, FadeEdges, Grid3D, Header, Shot, SourceTag } from "./ui";
import { POOLS, fmt } from "./viz";

const COPY = copyOf("settle");
const POOL = POOLS.oseth;

const Row: React.FC<{
  label: string;
  color: string;
  weth: number;
  oseth: number;
  opacity: number;
  big?: boolean;
}> = ({ label, color, weth, oseth, opacity, big = false }) => (
  <div
    style={{
      display: "flex",
      alignItems: "baseline",
      gap: 22,
      padding: "22px 0",
      borderBottom: `1px solid ${theme.colors.line}`,
      opacity,
    }}
  >
    <div
      style={{
        width: 150,
        fontFamily: theme.fonts.sans,
        fontSize: 19,
        color: theme.colors.inkDim,
        flexShrink: 0,
      }}
    >
      {label}
    </div>
    <div style={{ flex: 1, textAlign: "right" }}>
      <div
        style={{
          fontFamily: theme.fonts.mono,
          fontSize: big ? 52 : 34,
          fontWeight: 700,
          letterSpacing: "-0.02em",
          color,
          fontVariantNumeric: "tabular-nums",
          lineHeight: 1.15,
        }}
      >
        {fmt(weth, 2)}
      </div>
      <div
        style={{
          fontFamily: theme.fonts.mono,
          fontSize: 12,
          letterSpacing: "0.16em",
          color: theme.colors.inkMute,
          marginTop: 4,
        }}
      >
        WETH
      </div>
    </div>
    <div style={{ flex: 1, textAlign: "right" }}>
      <div
        style={{
          fontFamily: theme.fonts.mono,
          fontSize: big ? 52 : 34,
          fontWeight: 700,
          letterSpacing: "-0.02em",
          color,
          fontVariantNumeric: "tabular-nums",
          lineHeight: 1.15,
        }}
      >
        {fmt(oseth, 2)}
      </div>
      <div
        style={{
          fontFamily: theme.fonts.mono,
          fontSize: 12,
          letterSpacing: "0.16em",
          color: theme.colors.inkMute,
          marginTop: 4,
        }}
      >
        osETH
      </div>
    </div>
  </div>
);

/**
 * 06 — phase three: settle the BPT debt with tokens the pool now values at almost nothing.
 */
export const Settle: React.FC = () => {
  const frame = useCurrentFrame();
  const duration = COPY.durationInFrames;

  const table = beat(frame, 50, 110);
  const count = beat(frame, 170, 350, Easing.out(Easing.cubic));
  const line1 = beat(frame, 380, 430);
  const line2 = beat(frame, 425, 475);
  const rest = beat(frame, 470, 520);

  const paidWeth = interpolate(count, [0, 1], [0, Number(POOL.balances.after.WETH)]);
  const paidOseth = interpolate(count, [0, 1], [0, Number(POOL.balances.after.osETH)]);
  const gotWeth = interpolate(count, [0, 1], [0, Number(POOL.profit.WETH)]);
  const gotOseth = interpolate(count, [0, 1], [0, Number(POOL.profit.osETH)]);

  return (
    <Shot copy={COPY} accent="cyan">
      <Grid3D y={900} opacity={0.1} color={theme.colors.ok} />
      <Header copy={COPY} frame={frame} width={540} titleSize={46} top={80} />

      <div
        style={{
          position: "absolute",
          left: 690,
          top: 250,
          width: 1090,
          padding: "10px 34px 24px",
          borderRadius: 14,
          border: `1px solid ${theme.colors.line}`,
          background: "linear-gradient(160deg, rgba(11,18,30,0.86), rgba(5,9,16,0.66))",
          opacity: table,
          transform: `translateY(${(1 - table) * 14}px)`,
        }}
      >
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            padding: "18px 0 12px",
          }}
        >
          <span
            style={{
              fontFamily: theme.fonts.mono,
              fontSize: 13,
              letterSpacing: "0.24em",
              color: theme.colors.inkMute,
            }}
          >
            SETTLE · {POOL.steps.settle} STEPS
          </span>
          <Chip color={theme.colors.ok} size={12}>
            用池子里的代币买回 BPT
          </Chip>
        </div>

        <Row
          label="还回去"
          color={theme.colors.inkDim}
          weth={paidWeth}
          oseth={paidOseth}
          opacity={beat(frame, 120, 170)}
        />
        <Row
          label={COPY.profitLabel ?? ""}
          color={theme.colors.amber}
          weth={gotWeth}
          oseth={gotOseth}
          opacity={beat(frame, 200, 240)}
          big
        />

        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            paddingTop: 20,
            opacity: rest,
          }}
        >
          <span
            style={{
              fontFamily: theme.fonts.sans,
              fontSize: 18,
              color: theme.colors.inkDim,
            }}
          >
            另外还剩 {fmt(POOL.profit.BPT, 2)} BPT，记在他名下。
          </span>
          <span
            style={{
              fontFamily: theme.fonts.mono,
              fontSize: 13,
              letterSpacing: "0.16em",
              color: theme.colors.inkMute,
            }}
          >
            欠账清零
          </span>
        </div>
      </div>

      <div style={{ position: "absolute", left: 96, top: 566, width: 520 }}>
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
            marginTop: 26,
            fontFamily: theme.fonts.sans,
            fontSize: 23,
            fontWeight: 700,
            lineHeight: 1.6,
            color: theme.colors.ink,
            opacity: line1,
            transform: `translateY(${(1 - line1) * 8}px)`,
          }}
        >
          {COPY.line1}
        </div>
        <div
          style={{
            marginTop: 8,
            display: "flex",
            alignItems: "center",
            gap: 12,
            opacity: line2,
          }}
        >
          <div style={{ width: 32, height: 2, background: theme.colors.amber }} />
          <span
            style={{
              fontFamily: theme.fonts.sans,
              fontSize: 29,
              fontWeight: 700,
              color: theme.colors.amber,
            }}
          >
            {COPY.line2}
          </span>
        </div>
      </div>

      <SourceTag text={`SOURCE · ${COPY.source}`} />
      <FadeEdges duration={duration} />
    </Shot>
  );
};
