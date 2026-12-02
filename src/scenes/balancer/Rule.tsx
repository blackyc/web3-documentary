import React from "react";
import { Easing, useCurrentFrame } from "remotion";
import { theme } from "../../theme";
import { beat, Chip, copyOf, FadeEdges, Grid3D, Header, Shot, SourceTag } from "./ui";

const COPY = copyOf("rule");

/** Source decimal kept as text; JS rounds it to the nearest double at runtime. */
const OSETH_SCALE = Number("1.058132408689971699");

const Act: React.FC<{
  frame: number;
  from: number;
  to: number;
  children: React.ReactNode;
  style?: React.CSSProperties;
  fadeIn?: number;
  fadeOut?: number;
}> = ({ frame, from, to, children, style, fadeIn = 16, fadeOut = 12 }) => {
  const enter = beat(frame, from, from + fadeIn);
  const leave = 1 - beat(frame, to - fadeOut, to);
  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        opacity: Math.min(enter, leave),
        transform: `translateY(${(1 - enter) * 12}px)`,
        ...style,
      }}
    >
      {children}
    </div>
  );
};

const highlightCode = (code: string): React.ReactNode => {
  const parts = code.split(/(_upscale|swapRequest\.amount|scalingFactors)/g);
  return parts.map((part, index) => {
    if (part === "_upscale") {
      return (
        <span key={index} style={{ color: theme.colors.round }}>
          {part}
        </span>
      );
    }
    if (part === "swapRequest.amount") {
      return (
        <span key={index} style={{ color: theme.colors.cyan }}>
          {part}
        </span>
      );
    }
    if (part === "scalingFactors") {
      return (
        <span key={index} style={{ color: theme.colors.amber }}>
          {part}
        </span>
      );
    }
    return <span key={index}>{part}</span>;
  });
};

/**
 * 02 — the rule.
 * Exact-out -> rate upscale -> mulDown -> the pool books less -> the user underpays.
 */
export const Rule: React.FC = () => {
  const frame = useCurrentFrame();
  const duration = COPY.durationInFrames;

  const cut = beat(frame, 470, 570, Easing.inOut(Easing.cubic));
  const count = beat(frame, 250, 420, Easing.out(Easing.cubic));
  const product = Math.floor(17 * OSETH_SCALE * count * 1e6) / 1e6;

  return (
    <Shot copy={COPY} accent="cyan">
      <Grid3D y={900} opacity={0.12} />

      <Act frame={frame} from={0} to={402} fadeOut={20}>
        <Header copy={COPY} frame={frame} width={620} titleSize={50} top={82} />
      </Act>

      {/* A — the order ticket */}
      <Act frame={frame} from={0} to={202}>
        <div
          style={{
            position: "absolute",
            left: 1120,
            top: 262,
            width: 640,
            padding: "30px 34px",
            borderRadius: 12,
            border: `1px solid ${theme.colors.cyan}44`,
            background: "linear-gradient(150deg, rgba(13,21,35,0.88), rgba(6,10,18,0.62))",
            boxShadow: "0 24px 80px rgba(0,0,0,0.45)",
          }}
        >
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <Chip color={theme.colors.cyan} size={13}>
              EXACT OUT · 指定拿走的数量
            </Chip>
            <span
              style={{
                fontFamily: theme.fonts.mono,
                fontSize: 12,
                letterSpacing: "0.18em",
                color: theme.colors.inkMute,
              }}
            >
              {COPY.labels?.ask}
            </span>
          </div>

          <div
            style={{
              marginTop: 24,
              display: "flex",
              alignItems: "baseline",
              gap: 16,
              fontFamily: theme.fonts.mono,
              fontVariantNumeric: "tabular-nums",
            }}
          >
            <span style={{ fontSize: 104, fontWeight: 700, color: theme.colors.ink, letterSpacing: "-0.04em" }}>
              17.0000
            </span>
            <span style={{ fontSize: 32, color: theme.colors.cyan }}>wstETH</span>
          </div>

          <div style={{ marginTop: 20, height: 1, background: theme.colors.line }} />

          <div
            style={{
              marginTop: 18,
              fontFamily: theme.fonts.sans,
              fontSize: 20,
              lineHeight: 1.65,
              color: theme.colors.inkDim,
            }}
          >
            {(COPY.ticket ?? "").split("\n").map((line, index) => (
              <React.Fragment key={line}>
                {index > 0 ? <br /> : null}
                {line}
              </React.Fragment>
            ))}
          </div>
        </div>
      </Act>

      {/* B — rate upscale */}
      <Act frame={frame} from={202} to={420}>
        <div
          style={{
            position: "absolute",
            left: 902,
            top: 254,
            width: 800,
            padding: "30px 36px 34px",
            borderRadius: 12,
            border: `1px solid ${theme.colors.line}`,
            background: "linear-gradient(160deg, rgba(11,18,30,0.86), rgba(5,9,16,0.66))",
            boxShadow: "0 24px 80px rgba(0,0,0,0.42)",
          }}
        >
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <span
              style={{
                fontFamily: theme.fonts.sans,
                fontSize: 19,
                color: theme.colors.inkDim,
              }}
            >
              {COPY.labels?.rate}
            </span>
            <Chip color={theme.colors.amber} size={12}>
              Rate Provider · 汇率牌
            </Chip>
          </div>

          <div
            style={{
              marginTop: 24,
              fontFamily: theme.fonts.mono,
              fontVariantNumeric: "tabular-nums",
            }}
          >
            <div style={{ display: "flex", alignItems: "baseline", gap: 12 }}>
              <span style={{ fontSize: 54, color: theme.colors.ink }}>17.000000</span>
              <span style={{ fontSize: 22, color: theme.colors.inkMute }}>wstETH</span>
            </div>

            <div style={{ display: "flex", alignItems: "baseline", gap: 12, marginTop: 6 }}>
              <span style={{ fontSize: 32, color: theme.colors.inkMute }}>×</span>
              <span
                style={{
                  fontSize: 44,
                  color: theme.colors.amber,
                  letterSpacing: "-0.02em",
                }}
              >
                1.058132408689971699
              </span>
            </div>
          </div>

          <div
            style={{
              marginTop: 22,
              height: 1,
              background: `linear-gradient(90deg, ${theme.colors.inkDim}55, transparent)`,
            }}
          />

          <div
            style={{
              marginTop: 22,
              display: "flex",
              alignItems: "baseline",
              gap: 16,
              fontFamily: theme.fonts.mono,
              fontVariantNumeric: "tabular-nums",
              opacity: beat(frame, 240, 272),
            }}
          >
            <span style={{ fontSize: 32, color: theme.colors.inkMute }}>=</span>
            <span
              style={{
                fontSize: 88,
                fontWeight: 700,
                color: theme.colors.cyan,
                letterSpacing: "-0.03em",
              }}
            >
              {product.toFixed(6)}
            </span>
            <span style={{ fontSize: 22, color: theme.colors.inkDim }}>stETH</span>
          </div>

          <div
            style={{
              marginTop: 10,
              fontFamily: theme.fonts.sans,
              fontSize: 18,
              color: theme.colors.inkMute,
              opacity: beat(frame, 240, 272),
            }}
          >
            {COPY.labels?.real}
          </div>
        </div>
      </Act>

      {/* C — the cut */}
      <Act frame={frame} from={400} to={650}>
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
              fontFamily: theme.fonts.sans,
              fontSize: 23,
              color: theme.colors.inkDim,
              marginBottom: 30,
            }}
          >
            {COPY.cutNote}
          </div>

          <div
            style={{
              position: "relative",
              fontFamily: theme.fonts.mono,
              fontSize: 148,
              fontWeight: 700,
              fontVariantNumeric: "tabular-nums",
              letterSpacing: "-0.03em",
              lineHeight: 1.08,
              transform: `translateX(${cut * 5.5}ch)`,
            }}
          >
            <span style={{ color: theme.colors.ink }}>17</span>
            <span
              style={{
                display: "inline-block",
                color: theme.colors.round,
                opacity: 1 - beat(frame, 470, 545),
                transform: `translateY(${cut * 110}px)`,
                filter: cut > 0.05 ? `blur(${cut * 4}px)` : undefined,
              }}
            >
              .9878624082
            </span>

            {/* guillotine */}
            <div
              style={{
                position: "absolute",
                left: "2ch",
                top: "-14%",
                width: 3,
                height: "128%",
                background: theme.colors.round,
                boxShadow: `0 0 26px ${theme.colors.round}`,
                opacity: beat(frame, 440, 470) * (1 - beat(frame, 560, 600)),
                transform: `scaleY(${beat(frame, 440, 480)})`,
                transformOrigin: "50% 0%",
              }}
            />
          </div>

          <div
            style={{
              marginTop: 54,
              display: "flex",
              justifyContent: "center",
              alignItems: "center",
              gap: 18,
              opacity: beat(frame, 556, 606),
            }}
          >
            <span
              style={{
                fontFamily: theme.fonts.sans,
                fontSize: 40,
                fontWeight: 700,
                color: theme.colors.round,
              }}
            >
              {COPY.cutTitle}
            </span>
            <Chip color={theme.colors.round} size={13}>
              {COPY.cutTag}
            </Chip>
          </div>
        </div>
      </Act>

      {/* D — consequence */}
      <Act frame={frame} from={630} to={900}>
        <div style={{ position: "absolute", left: 0, right: 0, top: 200, textAlign: "center" }}>
          <div
            style={{
              display: "flex",
              justifyContent: "center",
              alignItems: "flex-end",
              gap: 74,
            }}
          >
            <div style={{ textAlign: "right" }}>
              <div
                style={{
                  fontFamily: theme.fonts.sans,
                  fontSize: 21,
                  color: theme.colors.inkDim,
                  marginBottom: 8,
                }}
              >
                {COPY.compare?.actual}
              </div>
              <div
                style={{
                  fontFamily: theme.fonts.mono,
                  fontSize: 96,
                  fontWeight: 700,
                  color: theme.colors.amber,
                  letterSpacing: "-0.03em",
                  lineHeight: 1.1,
                }}
              >
                {COPY.compare?.actualValue}
              </div>
            </div>

            <div
              style={{
                paddingBottom: 20,
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                gap: 8,
              }}
            >
              <div
                style={{
                  fontFamily: theme.fonts.mono,
                  fontSize: 13,
                  letterSpacing: "0.18em",
                  color: theme.colors.round,
                }}
              >
                {COPY.compare?.diff}
              </div>
              <div
                style={{
                  fontFamily: theme.fonts.mono,
                  fontSize: 30,
                  fontWeight: 700,
                  color: theme.colors.round,
                  padding: "6px 14px",
                  border: `1px solid ${theme.colors.round}55`,
                  borderRadius: 6,
                  background: `${theme.colors.round}12`,
                }}
              >
                {COPY.compare?.diffValue}
              </div>
            </div>

            <div style={{ textAlign: "left" }}>
              <div
                style={{
                  fontFamily: theme.fonts.sans,
                  fontSize: 21,
                  color: theme.colors.inkDim,
                  marginBottom: 8,
                }}
              >
                {COPY.compare?.booked}
              </div>
              <div
                style={{
                  fontFamily: theme.fonts.mono,
                  fontSize: 96,
                  fontWeight: 700,
                  color: theme.colors.round,
                  letterSpacing: "-0.03em",
                  lineHeight: 1.1,
                }}
              >
                {COPY.compare?.bookedValue}
              </div>
            </div>
          </div>
        </div>

        <div
          style={{
            position: "absolute",
            left: 0,
            right: 0,
            top: 560,
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            gap: 20,
          }}
        >
          {(COPY.chain ?? []).map((text, index) => {
            const show = beat(frame, 686 + index * 32, 716 + index * 32);
            return (
              <React.Fragment key={text}>
                {index > 0 ? (
                  <div
                    style={{
                      width: 42,
                      height: 1,
                      background: `linear-gradient(90deg, ${theme.colors.round}33, ${theme.colors.round})`,
                      opacity: show,
                    }}
                  />
                ) : null}
                <div
                  style={{
                    opacity: show,
                    transform: `translateY(${(1 - show) * 12}px)`,
                    padding: "18px 24px",
                    borderRadius: 8,
                    border: `1px solid ${
                      index === 2 ? theme.colors.round : theme.colors.lineStrong
                    }`,
                    background: index === 2 ? `${theme.colors.round}12` : "rgba(8,13,22,0.6)",
                    fontFamily: theme.fonts.sans,
                    fontSize: 24,
                    fontWeight: index === 2 ? 700 : 500,
                    color: index === 2 ? theme.colors.round : theme.colors.ink,
                    whiteSpace: "nowrap",
                  }}
                >
                  {text}
                </div>
              </React.Fragment>
            );
          })}
        </div>

        <div
          style={{
            position: "absolute",
            left: 0,
            right: 0,
            top: 744,
            textAlign: "center",
            fontFamily: theme.fonts.sans,
            fontSize: 21,
            color: theme.colors.inkDim,
            opacity: beat(frame, 796, 850),
          }}
        >
          {COPY.oneWei}
        </div>
      </Act>

      {/* E — evidence */}
      <Act frame={frame} from={880} to={1060}>
        <div
          style={{
            position: "absolute",
            left: 300,
            top: 344,
            width: 1320,
            padding: "30px 34px",
            borderRadius: 12,
            border: `1px solid ${theme.colors.lineStrong}`,
            background: "linear-gradient(160deg, rgba(10,16,26,0.92), rgba(5,9,16,0.78))",
            boxShadow: "0 24px 80px rgba(0,0,0,0.5)",
          }}
        >
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              fontFamily: theme.fonts.mono,
              fontSize: 13,
              letterSpacing: "0.22em",
              color: theme.colors.inkMute,
              marginBottom: 22,
            }}
          >
            <span>EVIDENCE · {COPY.codeTag}</span>
            <span>ComposableStablePool.sol</span>
          </div>

          <div
            style={{
              fontFamily: theme.fonts.mono,
              fontSize: 24,
              lineHeight: 1.75,
              color: theme.colors.inkDim,
              wordBreak: "break-all",
            }}
          >
            {highlightCode(COPY.code ?? "")}
          </div>

          <div
            style={{
              marginTop: 22,
              paddingTop: 18,
              borderTop: `1px solid ${theme.colors.line}`,
              display: "flex",
              alignItems: "flex-start",
              gap: 12,
              fontFamily: theme.fonts.sans,
              fontSize: 20,
              lineHeight: 1.6,
              color: theme.colors.inkDim,
            }}
          >
            <span
              style={{
                width: 6,
                height: 6,
                marginTop: 11,
                background: theme.colors.round,
                borderRadius: 3,
                flexShrink: 0,
              }}
            />
            <span>
              {COPY.cutTag} 把换算结果向下取整 —— 进入数学计算的值，比真实值小。
            </span>
          </div>
        </div>
      </Act>

      {/* F — the nuance */}
      <Act frame={frame} from={1040} to={duration}>
        <div
          style={{
            position: "absolute",
            left: 0,
            right: 0,
            top: 0,
            bottom: 0,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            paddingBottom: 40,
          }}
        >
          <div
            style={{
              fontFamily: theme.fonts.sans,
              fontSize: 62,
              fontWeight: 700,
              color: theme.colors.ink,
              lineHeight: 1.4,
            }}
          >
            {COPY.nuance1}
          </div>
          <div
            style={{
              marginTop: 20,
              fontFamily: theme.fonts.sans,
              fontSize: 46,
              fontWeight: 700,
              color: theme.colors.round,
              lineHeight: 1.45,
              opacity: beat(frame, 1072, 1116),
              textAlign: "center",
              maxWidth: 1200,
            }}
          >
            {COPY.nuance2}
          </div>

          <div
            style={{
              marginTop: 40,
              fontFamily: theme.fonts.sans,
              fontSize: 23,
              lineHeight: 1.7,
              color: theme.colors.inkDim,
              opacity: beat(frame, 1094, 1128),
              textAlign: "center",
              maxWidth: 1120,
            }}
          >
            {COPY.nuance3}
          </div>
        </div>
      </Act>

      <SourceTag text={`SOURCE · ${COPY.source}`} />
      <FadeEdges duration={duration} />
    </Shot>
  );
};
