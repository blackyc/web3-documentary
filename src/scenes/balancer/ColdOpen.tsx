import React from "react";
import { AbsoluteFill, Easing, interpolate, useCurrentFrame } from "remotion";
import { theme, VIDEO } from "../../theme";
import { beat, copyOf, FadeEdges, Grid3D, Shot } from "./ui";

const COPY = copyOf("cold-open");

const formatUSD = (value: number): string =>
  `$${Math.round(value)
    .toString()
    .replace(/\B(?=(\d{3})+(?!\d))/g, ",")}`;

/**
 * 00 — Cold open.
 * One number loses its decimals, then the loss number arrives.
 */
export const ColdOpen: React.FC = () => {
  const frame = useCurrentFrame();
  const duration = COPY.durationInFrames;

  // 1. the tiny number, then the cut
  const numberIn = beat(frame, 34, 70);
  const cut = beat(frame, 170, 226, Easing.inOut(Easing.cubic));
  const numberOpacity = 1 - beat(frame, 300, 334);

  // 2. pull back to the loss
  const lossIn = beat(frame, 330, 392);
  const counted = interpolate(frame, [330, 430], [0, 121_180_000], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });

  // 3. title card
  const titleIn = beat(frame, 372, 412);
  const lossDim = 1 - 0.25 * titleIn;

  return (
    <Shot copy={COPY} accent="amber" grid={false}>
      <Grid3D y={760} opacity={0.1} color={theme.colors.round} />
      <AbsoluteFill
        style={{
          background:
            "radial-gradient(70% 55% at 50% 46%, rgba(255,138,76,0.10) 0%, transparent 68%)",
        }}
      />

      {/* timestamp */}
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: 118,
          textAlign: "center",
          fontFamily: theme.fonts.mono,
          fontSize: 16,
          letterSpacing: "0.34em",
          color: theme.colors.inkMute,
          opacity: beat(frame, 0, 20) * (1 - beat(frame, 400, 440)),
        }}
      >
        {COPY.stamp}
      </div>

      {/* the number */}
      <div
        style={{
          position: "absolute",
          left: "50%",
          top: 360,
          width: 1200,
          transform: "translateX(-50%)",
          opacity: numberIn * numberOpacity,
        }}
      >
        <div
          style={{
            fontFamily: theme.fonts.mono,
            fontSize: 22,
            color: theme.colors.inkMute,
            letterSpacing: "0.06em",
            marginBottom: 26,
            textAlign: "center",
          }}
        >
          {COPY.rateLabel}
        </div>

        <div
          style={{
            display: "flex",
            justifyContent: "center",
            alignItems: "baseline",
            transform: `translateX(${cut * 3.12}ch)`,
            fontFamily: theme.fonts.mono,
            fontSize: 186,
            fontWeight: 700,
            lineHeight: 1,
            letterSpacing: "-0.05em",
            color: theme.colors.ink,
            fontVariantNumeric: "tabular-nums",
          }}
        >
          <span style={{ position: "relative", display: "inline-block" }}>
            <span>17</span>

            {/* the cut line sits exactly at the decimal point */}
            <div
              style={{
                position: "absolute",
                left: "100%",
                top: -14,
                width: 2,
                height: 226,
                background: theme.colors.round,
                boxShadow: `0 0 18px ${theme.colors.round}`,
                opacity: interpolate(cut, [0, 0.3, 0.9, 1], [0, 1, 1, 0], {
                  extrapolateLeft: "clamp",
                  extrapolateRight: "clamp",
                }),
              }}
            />
          </span>

          <span
            style={{
              display: "inline-block",
              color: theme.colors.round,
              opacity: interpolate(cut, [0, 0.65], [1, 0], {
                extrapolateLeft: "clamp",
                extrapolateRight: "clamp",
              }),
              transform: `translateY(${cut * 120}px)`,
              filter: cut > 0 ? `blur(${cut * 5}px)` : undefined,
            }}
          >
            .987862
          </span>
        </div>

        {/* what fell off */}
        <div
          style={{
            position: "absolute",
            left: "50%",
            top: 300,
            transform: "translateX(-50%)",
            opacity: interpolate(cut, [0.45, 0.9], [0, 1], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
            }),
            display: "flex",
            alignItems: "center",
            gap: 14,
          }}
        >
          <div style={{ width: 34, height: 2, background: theme.colors.round }} />
          <span
            style={{
              fontFamily: theme.fonts.mono,
              fontSize: 20,
              letterSpacing: "0.2em",
              color: theme.colors.round,
            }}
          >
            0.987862 被丢掉
          </span>
        </div>
      </div>

      {/* the loss */}
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: 196,
          textAlign: "center",
          opacity: lossIn * lossDim,
          transform: `translateY(${(1 - lossIn) * 24}px)`,
        }}
      >
        <div
          style={{
            fontFamily: theme.fonts.sans,
            fontSize: 146,
            fontWeight: 800,
            letterSpacing: "-0.045em",
            lineHeight: 1,
            color: theme.colors.amber,
            fontVariantNumeric: "tabular-nums",
            textShadow: `0 0 90px ${theme.colors.amber}33`,
          }}
        >
          {formatUSD(counted)}
        </div>
        <div
          style={{
            marginTop: 26,
            fontFamily: theme.fonts.mono,
            fontSize: 17,
            letterSpacing: "0.3em",
            color: theme.colors.inkDim,
          }}
        >
          {COPY.lossLabel}
        </div>
      </div>

      {/* title */}
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: 486,
          textAlign: "center",
          opacity: titleIn,
        }}
      >
        <div
          style={{
            fontFamily: theme.fonts.mono,
            fontSize: 16,
            letterSpacing: "0.42em",
            color: theme.colors.cyan,
            marginBottom: 30,
          }}
        >
          {COPY.sub}
        </div>
        <div
          style={{
            fontFamily: theme.fonts.sans,
            fontSize: 78,
            fontWeight: 800,
            lineHeight: 1.24,
            letterSpacing: "-0.03em",
            color: theme.colors.ink,
          }}
        >
          <div>{COPY.title1}</div>
          <div style={{ color: theme.colors.round }}>{COPY.title2}</div>
        </div>
      </div>

      <FadeEdges duration={duration} inFrames={14} outFrames={0} />
      <div
        style={{
          position: "absolute",
          left: VIDEO.safe,
          bottom: 40,
          fontFamily: theme.fonts.mono,
          fontSize: 13,
          letterSpacing: "0.16em",
          color: "rgba(154,167,188,0.4)",
          opacity: beat(frame, 60, 90),
        }}
      >
        SOURCE · {COPY.source}
      </div>
    </Shot>
  );
};
