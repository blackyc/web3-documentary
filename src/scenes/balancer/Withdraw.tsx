import React from "react";
import { Easing, random, useCurrentFrame } from "remotion";
import { theme } from "../../theme";
import { beat, Chip, copyOf, FadeEdges, Grid3D, Header, Shot, SourceTag } from "./ui";
import { POOLS, fmt } from "./viz";

const COPY = copyOf("withdraw");
const POOL = POOLS.oseth;

const VAULT = { x: 800, y: 280, w: 720, h: 480 };
const ORIGIN = { x: VAULT.x + VAULT.w - 150, y: VAULT.y + 300 };

const PARTICLES = Array.from({ length: 54 }).map((_, index) => ({
  x: random(`p-x-${index}`),
  y: random(`p-y-${index}`),
  delay: random(`p-d-${index}`) * 26,
  size: 4 + random(`p-s-${index}`) * 8,
  spread: random(`p-sp-${index}`),
}));

/**
 * 07 — the second transaction, 84 seconds later.
 */
export const Withdraw: React.FC = () => {
  const frame = useCurrentFrame();
  const duration = COPY.durationInFrames;

  const vaultIn = beat(frame, 12, 70);
  const ledger = beat(frame, 40, 105);
  const note = beat(frame, 100, 145);
  const withdraw = beat(frame, 165, 205);
  const burst = beat(frame, 200, 270, Easing.out(Easing.cubic));
  const finalLine = beat(frame, 265, 300);

  return (
    <Shot copy={COPY} accent="amber">
      <Grid3D y={880} opacity={0.14} color={theme.colors.amber} />
      <Header copy={COPY} frame={frame} width={600} titleSize={48} top={96} />

      <div
        style={{
          position: "absolute",
          left: VAULT.x,
          top: VAULT.y,
          width: VAULT.w,
          height: VAULT.h,
          opacity: vaultIn,
          border: `1px dashed ${theme.colors.cyan}44`,
          borderRadius: 18,
          background: "linear-gradient(160deg, rgba(11,18,30,0.7), rgba(5,9,16,0.5))",
          transform: `scale(${0.98 + vaultIn * 0.02})`,
        }}
      >
        <div
          style={{
            position: "absolute",
            left: 26,
            top: 20,
            fontFamily: theme.fonts.mono,
            fontSize: 13,
            letterSpacing: "0.26em",
            color: theme.colors.cyan,
          }}
        >
          VAULT · 金库
        </div>

        <div
          style={{
            position: "absolute",
            left: 40,
            right: 40,
            top: 84,
            padding: "22px 26px",
            borderRadius: 10,
            border: `1px solid ${theme.colors.amber}33`,
            background: "rgba(255,196,107,0.06)",
            opacity: ledger,
            transform: `translateY(${(1 - ledger) * 12}px)`,
          }}
        >
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              fontFamily: theme.fonts.mono,
              fontSize: 13,
              letterSpacing: "0.2em",
              color: theme.colors.amber,
            }}
          >
            <span>{COPY.internal}</span>
            <span style={{ color: theme.colors.inkMute }}>ERC-20 · 未转出</span>
          </div>

          <div
            style={{
              marginTop: 16,
              display: "flex",
              gap: 76,
              alignItems: "baseline",
            }}
          >
            <div>
              <div
                style={{
                  fontFamily: theme.fonts.mono,
                  fontSize: 44,
                  fontWeight: 700,
                  color: theme.colors.ink,
                  letterSpacing: "-0.02em",
                }}
              >
                {fmt(POOL.profit.WETH, 2)}
              </div>
              <div
                style={{
                  marginTop: 4,
                  fontFamily: theme.fonts.mono,
                  fontSize: 12,
                  letterSpacing: "0.18em",
                  color: theme.colors.inkMute,
                }}
              >
                WETH
              </div>
            </div>
            <div>
              <div
                style={{
                  fontFamily: theme.fonts.mono,
                  fontSize: 44,
                  fontWeight: 700,
                  color: theme.colors.ink,
                  letterSpacing: "-0.02em",
                }}
              >
                {fmt(POOL.profit.osETH, 2)}
              </div>
              <div
                style={{
                  marginTop: 4,
                  fontFamily: theme.fonts.mono,
                  fontSize: 12,
                  letterSpacing: "0.18em",
                  color: theme.colors.inkMute,
                }}
              >
                osETH
              </div>
            </div>
          </div>

          <div
            style={{
              marginTop: 14,
              fontFamily: theme.fonts.sans,
              fontSize: 17,
              color: theme.colors.inkDim,
            }}
          >
            {COPY.internalNote}
          </div>
        </div>

        {/* coins piling up inside */}
        <div style={{ position: "absolute", left: 40, bottom: 40, display: "flex", gap: 7 }}>
          {Array.from({ length: 14 }).map((_, index) => {
            const appear = beat(frame, 70 + index * 4, 92 + index * 4) * (1 - burst);
            return (
              <div
                key={index}
                style={{
                  width: 26,
                  height: 26,
                  borderRadius: 13,
                  border: `1px solid ${theme.colors.amber}${appear > 0.5 ? "AA" : "22"}`,
                  background: `radial-gradient(circle at 34% 30%, #FFE0A8, ${theme.colors.amber})`,
                  boxShadow: `0 0 18px ${theme.colors.amber}44`,
                  opacity: appear,
                  transform: `translateY(${(1 - appear) * -12}px) scale(${0.7 + appear * 0.3})`,
                }}
              />
            );
          })}
        </div>
      </div>

      {/* burst */}
      <div style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
        {PARTICLES.map((particle, index) => {
          const local = Math.max(0, burst - particle.delay / 70);
          const travel = local * (300 + particle.spread * 320);
          return (
            <div
              key={index}
              style={{
                position: "absolute",
                left: ORIGIN.x + particle.x * 80 + travel,
                top: ORIGIN.y + (particle.y - 0.5) * 190 - travel * 0.4,
                width: particle.size,
                height: particle.size,
                borderRadius: particle.size / 2,
                background: theme.colors.amber,
                boxShadow: `0 0 10px ${theme.colors.amber}`,
                opacity: local > 0 && local < 1 ? 1 - local * 0.9 : 0,
              }}
            />
          );
        })}
      </div>

      {/* withdraw arrow */}
      <svg width={1920} height={1080} style={{ position: "absolute", inset: 0, opacity: withdraw, pointerEvents: "none" }}>
        <defs>
          <marker id="wd-arrow" markerWidth="12" markerHeight="12" refX="7" refY="4" orient="auto">
            <path d="M0,0 L8,4 L0,8" fill="none" stroke={theme.colors.round} strokeWidth="1.6" />
          </marker>
        </defs>
        <path
          d={`M ${VAULT.x + VAULT.w - 40} ${VAULT.y + 330} C ${VAULT.x + VAULT.w + 60} ${
            VAULT.y + 344
          }, ${VAULT.x + VAULT.w + 100} ${VAULT.y + 320}, ${VAULT.x + VAULT.w + 156} ${VAULT.y + 232}`}
          fill="none"
          stroke={theme.colors.round}
          strokeWidth={2.2}
          strokeDasharray="8 8"
          strokeDashoffset={-frame * 2.2}
          markerEnd="url(#wd-arrow)"
        />
      </svg>

      <div
        style={{
          position: "absolute",
          left: VAULT.x + VAULT.w + 30,
          top: VAULT.y + 366,
          opacity: withdraw,
        }}
      >
        <Chip color={theme.colors.round} filled size={13}>
          {COPY.withdraw}
        </Chip>
        <div
          style={{
            marginTop: 12,
            width: 230,
            fontFamily: theme.fonts.sans,
            fontSize: 18,
            lineHeight: 1.6,
            color: theme.colors.inkDim,
          }}
        >
          {COPY.withdrawNote}
        </div>
      </div>

      <div
        style={{
          position: "absolute",
          left: 96,
          top: 520,
          width: 600,
          opacity: note,
          transform: `translateY(${(1 - note) * 10}px)`,
        }}
      >
        <div
          style={{
            fontFamily: theme.fonts.sans,
            fontSize: 22,
            lineHeight: 1.7,
            color: theme.colors.inkDim,
          }}
        >
          账面上，他已经拥有这笔钱。
          <br />
          但资产的“位置”，还在金库的地址里。
        </div>
      </div>

      <div
        style={{
          position: "absolute",
          left: 96,
          bottom: 110,
          opacity: finalLine,
          transform: `translateY(${(1 - finalLine) * 12}px)`,
        }}
      >
        <div
          style={{
            fontFamily: theme.fonts.sans,
            fontSize: 38,
            fontWeight: 700,
            color: theme.colors.ink,
          }}
        >
          {COPY.final}
        </div>
      </div>

      <SourceTag text={`SOURCE · ${COPY.source}`} />
      <FadeEdges duration={duration} />
    </Shot>
  );
};
