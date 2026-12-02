import React from "react";
import { useCurrentFrame } from "remotion";
import { theme } from "../../theme";
import { beat, copyOf, FadeEdges, Grid3D, Header, Shot, SourceTag } from "./ui";

const COPY = copyOf("aftermath");

/**
 * 08 — the whole response, on one timeline.
 */
export const Aftermath: React.FC = () => {
  const frame = useCurrentFrame();
  const duration = COPY.durationInFrames;

  const chains = COPY.chains ?? [];
  const timeline = COPY.timeline ?? [];
  const recovery = COPY.recovery ?? [];

  return (
    <Shot copy={COPY} accent="danger">
      <Grid3D y={920} opacity={0.1} color={theme.colors.danger} />
      <Header copy={COPY} frame={frame} width={980} titleSize={46} top={70} />

      {/* chains */}
      <div style={{ position: "absolute", left: 96, right: 96, top: 232, display: "flex", gap: 14 }}>
        {chains.map((chain, index) => {
          const at = 24 + index * 12;
          const show = beat(frame, at, at + 20);
          return (
            <div
              key={chain}
              style={{
                flex: 1,
                padding: "14px 18px",
                borderRadius: 7,
                border: `1px solid ${theme.colors.danger}${show > 0.6 ? "4A" : "18"}`,
                background: show > 0.6 ? "rgba(255,107,129,0.07)" : "rgba(10,16,26,0.5)",
                opacity: 0.25 + show * 0.75,
              }}
            >
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                <span
                  style={{
                    fontFamily: theme.fonts.mono,
                    fontSize: 14,
                    letterSpacing: "0.16em",
                    color: show > 0.6 ? theme.colors.ink : theme.colors.inkDim,
                  }}
                >
                  {chain.toUpperCase()}
                </span>
                <span
                  style={{
                    width: 6,
                    height: 6,
                    borderRadius: 3,
                    background: theme.colors.danger,
                    boxShadow: `0 0 10px ${theme.colors.danger}`,
                    opacity: show > 0.6 ? 1 : 0.2,
                  }}
                />
              </div>
              <div
                style={{
                  marginTop: 6,
                  fontFamily: theme.fonts.mono,
                  fontSize: 11,
                  letterSpacing: "0.1em",
                  color: "rgba(255,107,129,0.65)",
                }}
              >
                07:46 · 首批交易
              </div>
            </div>
          );
        })}
      </div>

      {/* timeline — two rows of four */}
      <div style={{ position: "absolute", left: 96, right: 96, top: 352, display: "grid", gridTemplateColumns: "repeat(4, 1fr)", rowGap: 34 }}>
        {timeline.map((item, index) => {
          const at = 140 + index * 26;
          const show = beat(frame, at, at + 20);
          const early = index < 2;
          const color = early ? theme.colors.danger : theme.colors.cyan;
          return (
            <div
              key={item.t}
              style={{
                opacity: show,
                transform: `translateY(${(1 - show) * 8}px)`,
                paddingLeft: 18,
                borderLeft: `1px solid ${color}55`,
                position: "relative",
              }}
            >
              <div
                style={{
                  position: "absolute",
                  left: -4,
                  top: 8,
                  width: 7,
                  height: 7,
                  borderRadius: 4,
                  background: color,
                  boxShadow: `0 0 10px ${color}`,
                }}
              />
              <div
                style={{
                  fontFamily: theme.fonts.mono,
                  fontSize: 30,
                  fontWeight: 700,
                  lineHeight: 1.1,
                  letterSpacing: "-0.01em",
                  color,
                  whiteSpace: "nowrap",
                }}
              >
                {item.t}
              </div>
              <div
                style={{
                  marginTop: 10,
                  fontFamily: theme.fonts.sans,
                  fontSize: 18,
                  lineHeight: 1.5,
                  color: theme.colors.inkDim,
                  maxWidth: 300,
                }}
              >
                {item.d}
              </div>
            </div>
          );
        })}
      </div>

      {/* recovery */}
      <div style={{ position: "absolute", left: 96, right: 96, top: 646, display: "flex", gap: 16 }}>
        {recovery.map((item, index) => {
          const at = 386 + index * 22;
          const show = beat(frame, at, at + 24);
          return (
            <div
              key={item.k}
              style={{
                flex: 1,
                padding: "18px 22px",
                borderRadius: 8,
                border: `1px solid ${theme.colors.ok}33`,
                background: "rgba(75,227,162,0.05)",
                opacity: show,
                transform: `translateY(${(1 - show) * 12}px)`,
              }}
            >
              <div style={{ fontFamily: theme.fonts.sans, fontSize: 16, color: theme.colors.inkDim }}>{item.k}</div>
              <div
                style={{
                  marginTop: 6,
                  fontFamily: theme.fonts.mono,
                  fontSize: 38,
                  fontWeight: 700,
                  color: theme.colors.ok,
                  letterSpacing: "-0.02em",
                }}
              >
                {item.v}
              </div>
            </div>
          );
        })}

        <div
          style={{
            flex: 1.2,
            padding: "18px 22px",
            borderRadius: 8,
            border: `1px solid ${theme.colors.cyan}44`,
            background: "rgba(61,225,255,0.06)",
            opacity: beat(frame, 440, 470),
          }}
        >
          <div style={{ fontFamily: theme.fonts.sans, fontSize: 16, color: theme.colors.inkDim }}>
            被保护 + 追回
          </div>
          <div
            style={{
              marginTop: 6,
              fontFamily: theme.fonts.mono,
              fontSize: 38,
              fontWeight: 700,
              color: theme.colors.cyan,
              letterSpacing: "-0.02em",
            }}
          >
            {COPY.total}
          </div>
        </div>
      </div>

      <div
        style={{
          position: "absolute",
          left: 96,
          right: 96,
          bottom: 96,
          fontFamily: theme.fonts.sans,
          fontSize: 19,
          lineHeight: 1.6,
          color: theme.colors.inkMute,
          opacity: beat(frame, 520, 556),
        }}
      >
        暂停发生在第一笔交易之后 20 分钟。恢复模式在 3 小时 15 分钟后。
        <span style={{ color: theme.colors.inkDim }}> 不是所有损失都能追回。</span>
      </div>

      <SourceTag text={`SOURCE · ${COPY.source}`} />
      <FadeEdges duration={duration} />
    </Shot>
  );
};
