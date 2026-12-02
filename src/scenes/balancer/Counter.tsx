import React from "react";
import { Easing, useCurrentFrame } from "remotion";
import { theme } from "../../theme";
import { beat, copyOf, FadeEdges, Gauge, Grid3D, Header, Shot, SourceTag } from "./ui";
import { POOLS, PoolBoard } from "./viz";

const COPY = copyOf("counter");

const VAULT = { x: 700, y: 230, w: 1124, h: 686 };
const BOARD = { x: 740, y: 380, w: 430, h: 330 };
const CARD = { x: 1256, y: 344, w: 330, h: 196 };

const Corner: React.FC<{ x: number; y: number; dx: number; dy: number; color: string; size?: number }> = ({
  x,
  y,
  dx,
  dy,
  color,
  size = 18,
}) => (
  <svg width={size} height={size} style={{ position: "absolute", left: x, top: y, overflow: "visible" }}>
    <path d={`M 0 ${dy * size} L 0 0 L ${dx * size} 0`} stroke={color} strokeWidth={1.4} fill="none" />
  </svg>
);

/**
 * 01 — the machine: Vault, Pool, BPT and the invariant.
 */
export const Counter: React.FC = () => {
  const frame = useCurrentFrame();
  const duration = COPY.durationInFrames;

  const room = beat(frame, 40, 110);
  const tankIn = beat(frame, 110, 190);
  const cardIn = beat(frame, 300, 380);
  const gaugeIn = beat(frame, 420, 500);
  const needle = beat(frame, 460, 620, Easing.out(Easing.cubic)) * 0.88;
  const arrows = beat(frame, 600, 680);

  const items = COPY.items ?? [];

  return (
    <Shot copy={COPY} accent="cyan">
      <Grid3D y={880} opacity={0.16} />
      <Header copy={COPY} frame={frame} width={540} titleSize={54} />

      {/* the three vocabulary rows */}
      <div style={{ position: "absolute", left: 96, top: 372, width: 540 }}>
        {items.map((item, index) => {
          const at = 70 + index * 96;
          const show = beat(frame, at, at + 26);
          return (
            <div
              key={item.tag}
              style={{
                opacity: show,
                transform: `translateY(${(1 - show) * 14}px)`,
                marginBottom: 30,
                paddingLeft: 18,
                borderLeft: `2px solid ${index === 2 ? theme.colors.amber : theme.colors.cyan}44`,
              }}
            >
              <div style={{ display: "flex", alignItems: "baseline", gap: 12 }}>
                <span
                  style={{
                    fontFamily: theme.fonts.mono,
                    fontSize: 13,
                    letterSpacing: "0.24em",
                    color: index === 2 ? theme.colors.amber : theme.colors.cyan,
                  }}
                >
                  {item.tag}
                </span>
                <span
                  style={{
                    fontFamily: theme.fonts.sans,
                    fontSize: 30,
                    fontWeight: 700,
                    color: theme.colors.ink,
                  }}
                >
                  {item.name}
                </span>
              </div>
              <div
                style={{
                  marginTop: 8,
                  fontFamily: theme.fonts.sans,
                  fontSize: 20,
                  lineHeight: 1.6,
                  color: theme.colors.inkDim,
                }}
              >
                {item.text}
              </div>
            </div>
          );
        })}
      </div>

      {/* vault room */}
      <div
        style={{
          position: "absolute",
          left: VAULT.x,
          top: VAULT.y,
          width: VAULT.w,
          height: VAULT.h,
          opacity: room,
          transform: `scale(${0.97 + room * 0.03})`,
          transformOrigin: "50% 50%",
          border: `1px dashed ${theme.colors.cyan}33`,
          borderRadius: 20,
          background:
            "linear-gradient(160deg, rgba(13,21,35,0.55), rgba(5,9,16,0.35))",
        }}
      >
        <Corner x={0} y={0} dx={1} dy={1} color={theme.colors.cyan} />
        <Corner x={VAULT.w} y={0} dx={-1} dy={1} color={theme.colors.cyan} />
        <Corner x={0} y={VAULT.h} dx={1} dy={-1} color={theme.colors.cyan} />
        <Corner x={VAULT.w} y={VAULT.h} dx={-1} dy={-1} color={theme.colors.cyan} />
        <div
          style={{
            position: "absolute",
            left: 26,
            top: 20,
            fontFamily: theme.fonts.mono,
            fontSize: 14,
            letterSpacing: "0.28em",
            color: theme.colors.cyan,
          }}
        >
          VAULT · 金库
        </div>
        <div
          style={{
            position: "absolute",
            right: 26,
            top: 20,
            fontFamily: theme.fonts.mono,
            fontSize: 12,
            letterSpacing: "0.16em",
            color: theme.colors.inkMute,
          }}
        >
          统一保管 · 统一记账
        </div>
      </div>

      {/* pool tank */}
      <div
        style={{
          position: "absolute",
          left: BOARD.x,
          top: BOARD.y,
          width: BOARD.w,
          height: BOARD.h,
          opacity: tankIn,
          transform: `translateY(${(1 - tankIn) * 26}px)`,
        }}
      >
        <PoolBoard
          x={0}
          y={0}
          width={BOARD.w}
          height={BOARD.h}
          frame={frame}
          opacity={tankIn}
          columns={[
            {
              key: "WETH",
              value: Number(POOLS.oseth.balances.before.WETH),
              max: Number(POOLS.oseth.balances.before.WETH),
              color: theme.colors.cyan,
            },
            {
              key: "osETH",
              value: Number(POOLS.oseth.balances.before.osETH),
              max: Number(POOLS.oseth.balances.before.osETH),
              color: theme.colors.amber,
            },
          ]}
        />
        <div
          style={{
            position: "absolute",
            left: -20,
            top: BOARD.h + 86,
            width: BOARD.w + 40,
            textAlign: "center",
            fontFamily: theme.fonts.mono,
            fontSize: 13,
            letterSpacing: "0.26em",
            color: theme.colors.inkDim,
          }}
        >
          POOL · 兑换柜台
        </div>

      </div>

      {/* in / out arrows above the tank */}
      <svg
        width={1920}
        height={1080}
        style={{ position: "absolute", inset: 0, opacity: arrows, pointerEvents: "none" }}
      >
        <defs>
          <marker id="arrow-cyan" markerWidth="10" markerHeight="10" refX="6" refY="3" orient="auto">
            <path d="M0,0 L6,3 L0,6" fill="none" stroke={theme.colors.cyan} strokeWidth="1.4" />
          </marker>
          <marker id="arrow-amber" markerWidth="10" markerHeight="10" refX="6" refY="3" orient="auto">
            <path d="M0,0 L6,3 L0,6" fill="none" stroke={theme.colors.amber} strokeWidth="1.4" />
          </marker>
        </defs>
        <path
          d={`M 716 318 C 786 292, 846 314, 856 384`}
          fill="none"
          stroke={theme.colors.cyan}
          strokeWidth={1.8}
          strokeDasharray="7 7"
          strokeDashoffset={-frame * 1.4}
          markerEnd="url(#arrow-cyan)"
          opacity={0.85}
        />
        <path
          d={`M 1042 384 C 1056 316, 1114 300, 1194 322`}
          fill="none"
          stroke={theme.colors.amber}
          strokeWidth={1.8}
          strokeDasharray="7 7"
          strokeDashoffset={frame * 1.4}
          markerEnd="url(#arrow-amber)"
          opacity={0.85}
        />
        <text
          x={708}
          y={302}
          textAnchor="end"
          fill={theme.colors.cyan}
          fontFamily={theme.fonts.mono}
          fontSize={13}
          letterSpacing="0.18em"
        >
          你交进
        </text>
        <text
          x={1202}
          y={310}
          fill={theme.colors.amber}
          fontFamily={theme.fonts.mono}
          fontSize={13}
          letterSpacing="0.18em"
        >
          你拿走
        </text>
      </svg>

      {/* BPT certificate */}
      <div
        style={{
          position: "absolute",
          left: CARD.x,
          top: CARD.y,
          width: CARD.w,
          height: CARD.h,
          opacity: cardIn,
          transform: `translateX(${(1 - cardIn) * 34}px)`,
          borderRadius: 10,
          border: `1px solid ${theme.colors.amber}55`,
          background:
            "linear-gradient(150deg, rgba(255,196,107,0.13), rgba(9,13,21,0.9))",
          boxShadow: `0 18px 60px rgba(0,0,0,0.45), inset 0 0 40px ${theme.colors.amber}0F`,
          overflow: "hidden",
        }}
      >
        <div
          style={{
            position: "absolute",
            left: 0,
            top: 0,
            bottom: 0,
            width: 5,
            background: `linear-gradient(180deg, ${theme.colors.amber}, ${theme.colors.amber}22)`,
          }}
        />
        <div style={{ padding: "22px 26px" }}>
          <div
            style={{
              fontFamily: theme.fonts.mono,
              fontSize: 12,
              letterSpacing: "0.3em",
              color: theme.colors.amber,
            }}
          >
            SHARE TOKEN
          </div>
          <div
            style={{
              marginTop: 6,
              fontFamily: theme.fonts.sans,
              fontSize: 44,
              fontWeight: 800,
              letterSpacing: "-0.02em",
              color: theme.colors.ink,
            }}
          >
            BPT
          </div>
          <div
            style={{
              marginTop: 10,
              fontFamily: theme.fonts.sans,
              fontSize: 17,
              lineHeight: 1.55,
              color: theme.colors.inkDim,
            }}
          >
            一张凭证，
            <br />
            一份按比例分账的权利。
          </div>
        </div>
      </div>

      {/* connector tank -> bpt */}
      <svg width={1920} height={1080} style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
        <path
          d={`M ${BOARD.x + BOARD.w} 500 C 1200 500, 1210 452, ${CARD.x} 452`}
          fill="none"
          stroke={theme.colors.amber}
          strokeWidth={1.4}
          strokeDasharray="5 8"
          strokeDashoffset={-frame * 1.1}
          opacity={cardIn * 0.7}
        />
      </svg>

      {/* invariant gauge */}
      <div style={{ opacity: gaugeIn }}>
        <Gauge
          x={1258}
          y={590}
          size={330}
          value={needle}
          label={COPY.invariantName ?? ""}
          sub={COPY.invariantEn}
          color={theme.colors.cyan}
        />
      </div>
      <div
        style={{
          position: "absolute",
          left: 1180,
          top: 846,
          width: 440,
          textAlign: "center",
          fontFamily: theme.fonts.sans,
          fontSize: 16,
          lineHeight: 1.6,
          color: theme.colors.inkDim,
          opacity: beat(frame, 520, 600),
        }}
      >
        {COPY.invariantText}
      </div>

      <SourceTag text={`SOURCE · ${COPY.source}`} />
      <FadeEdges duration={duration} />
    </Shot>
  );
};
