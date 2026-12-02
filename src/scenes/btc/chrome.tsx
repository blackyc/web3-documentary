import React from "react";
import { interpolate, Easing, useCurrentFrame } from "remotion";
import { theme, space, VIDEO } from "../../theme";

/** Eased 0..1 progress between two frames. */
export const beat = (
  frame: number,
  from: number,
  to: number,
  easing: (input: number) => number = Easing.out(Easing.cubic),
): number =>
  interpolate(frame, [from, to], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing,
  });

/** Progress expressed as a fraction of the shot length (stays in sync with narration). */
export const fraction = (
  frame: number,
  duration: number,
  from: number,
  to: number,
): number => beat(frame, duration * from, duration * to);

export const fadeOutAtEnd = (frame: number, duration: number, tail = 14): number =>
  1 - beat(frame, duration - tail, duration);

/** Masked line reveal — the workhorse for titles. */
export const Reveal: React.FC<{
  delay?: number;
  duration?: number;
  frame: number;
  children: React.ReactNode;
  style?: React.CSSProperties;
  distance?: number;
}> = ({ delay = 0, duration = 16, frame, children, style, distance = 120 }) => {
  const progress = beat(frame, delay, delay + duration, Easing.out(Easing.quad));
  return (
    <div style={{ overflow: "hidden", paddingBottom: 2, ...style }}>
      <div style={{ transform: `translateY(${(1 - progress) * distance}%)` }}>
        {children}
      </div>
    </div>
  );
};

/** Mono label chip used for short technical tags. */
export const Chip: React.FC<{
  children: React.ReactNode;
  color?: string;
  style?: React.CSSProperties;
  filled?: boolean;
  size?: number;
}> = ({ children, color = theme.colors.cyan, style, filled = false, size = 17 }) => (
  <div
    style={{
      display: "inline-flex",
      alignItems: "center",
      gap: 8,
      padding: "7px 13px",
      borderRadius: 6,
      border: `1px solid ${color}55`,
      background: filled ? `${color}22` : "rgba(6, 11, 19, 0.6)",
      color,
      fontFamily: theme.fonts.mono,
      fontSize: size,
      letterSpacing: "0.06em",
      lineHeight: 1.2,
      whiteSpace: "nowrap",
      ...style,
    }}
  >
    {children}
  </div>
);

/**
 * Documentary shot header: chapter kicker, one title, one short conclusion.
 * Nothing else is allowed on screen while the voice speaks — the diagram
 * carries the rest.
 */
export const ShotChrome: React.FC<{
  kicker: string;
  title: React.ReactNode;
  conclusion?: string;
  index: number;
  total: number;
  accent?: string;
  titleSize?: number;
  titleWidth?: number;
  align?: "left" | "center";
}> = ({
  kicker,
  title,
  conclusion,
  index,
  total,
  accent = theme.colors.cyan,
  titleSize = 54,
  titleWidth = 780,
  align = "left",
}) => {
  const frame = useShotFrame();
  const slug = beat(frame, 0, 14);
  const centered = align === "center";

  return (
    <>
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: centered ? 96 : 74,
          display: "flex",
          flexDirection: "column",
          alignItems: centered ? "center" : "flex-start",
          paddingLeft: centered ? 0 : VIDEO.safe,
          paddingRight: centered ? 0 : VIDEO.safe,
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 12,
            opacity: slug,
            transform: `translateX(${(1 - beat(frame, 0, 18)) * -18}px)`,
          }}
        >
          <div
            style={{
              width: 9,
              height: 9,
              background: accent,
              boxShadow: `0 0 16px ${accent}`,
            }}
          />
          <div
            style={{
              fontFamily: theme.fonts.mono,
              fontSize: 17,
              fontWeight: 600,
              letterSpacing: "0.34em",
              color: accent,
              textTransform: "uppercase",
            }}
          >
            {kicker}
          </div>
          <div
            style={{
              width: 96,
              height: 1,
              background: `linear-gradient(90deg, ${accent}88, transparent)`,
            }}
          />
        </div>

        <div
          style={{
            marginTop: 18,
            maxWidth: titleWidth,
            textAlign: centered ? "center" : "left",
            fontFamily: theme.fonts.sans,
            fontSize: titleSize,
            lineHeight: 1.24,
            fontWeight: 700,
            letterSpacing: "-0.012em",
            color: theme.colors.ink,
            textWrap: "balance",
          }}
        >
          <Reveal frame={frame} delay={5} duration={18}>
            {title}
          </Reveal>
        </div>

        {conclusion ? (
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 12,
              marginTop: 20,
              opacity: beat(frame, 18, 34),
              transform: `translateY(${(1 - beat(frame, 18, 34)) * 10}px)`,
            }}
          >
            <div
              style={{
                width: 3,
                height: 24,
                background: accent,
                opacity: 0.9,
              }}
            />
            <div
              style={{
                fontFamily: theme.fonts.sans,
                fontSize: 25,
                fontWeight: 400,
                color: theme.colors.inkDim,
                letterSpacing: "0.01em",
              }}
            >
              {conclusion}
            </div>
          </div>
        ) : null}
      </div>

      <div
        style={{
          position: "absolute",
          right: VIDEO.safe,
          bottom: 54,
          fontFamily: theme.fonts.mono,
          fontSize: 16,
          letterSpacing: "0.18em",
          color: theme.colors.inkMute,
        }}
      >
        {String(index).padStart(2, "0")} / {String(total).padStart(2, "0")}
      </div>
    </>
  );
};

/** Local frame inside the current <Sequence>. */
const useShotFrame = (): number => useCurrentFrame();

/** Thin measuring ticks along an edge — the "instrument" texture of the film. */
export const Ticks: React.FC<{
  x: number;
  y: number;
  length: number;
  count?: number;
  gap?: number;
  color?: string;
  vertical?: boolean;
  opacity?: number;
}> = ({ x, y, length, count = 12, gap = 16, color = theme.colors.lineStrong, vertical = false, opacity = 1 }) => (
  <svg
    width={vertical ? 12 : length}
    height={vertical ? length : 12}
    style={{ position: "absolute", left: x, top: y, overflow: "visible", opacity }}
  >
    {Array.from({ length: count }).map((_, index) => (
      <line
        key={index}
        x1={vertical ? 0 : index * gap}
        y1={vertical ? index * gap : 0}
        x2={vertical ? (index % 4 === 0 ? 10 : 6) : index * gap}
        y2={vertical ? index * gap : index % 4 === 0 ? 10 : 6}
        stroke={color}
        strokeWidth={1}
      />
    ))}
  </svg>
);

/** Deterministic pseudo-hex string for key / hash readouts. */
export const pseudoHex = (seed: string, length: number): string => {
  let state = 0;
  for (let i = 0; i < seed.length; i += 1) {
    state = (state * 31 + seed.charCodeAt(i)) % 2147483647;
  }
  const alphabet = "0123456789abcdef";
  let out = "";
  for (let i = 0; i < length; i += 1) {
    state = (state * 1103515245 + 12345) % 2147483647;
    out += alphabet[Math.floor((state / 2147483647) * 16)];
  }
  return out;
};

/** Frame with technical corner marks, used instead of card shadows for diagrams. */
export const Frame: React.FC<{
  x: number;
  y: number;
  width: number;
  height: number;
  color?: string;
  opacity?: number;
  label?: string;
  dashed?: boolean;
  children?: React.ReactNode;
  style?: React.CSSProperties;
}> = ({ x, y, width, height, color = theme.colors.cyan, opacity = 1, label, dashed = false, children, style }) => (
  <div
    style={{
      position: "absolute",
      left: x,
      top: y,
      width,
      height,
      opacity,
      border: `1px ${dashed ? "dashed" : "solid"} ${color}33`,
      background: "linear-gradient(160deg, rgba(13, 21, 35, 0.72), rgba(6, 10, 18, 0.5))",
      borderRadius: theme.radius.sm,
      ...style,
    }}
  >
    {(["tl", "tr", "bl", "br"] as const).map((corner) => (
      <div
        key={corner}
        style={{
          position: "absolute",
          width: 16,
          height: 16,
          borderColor: color,
          opacity: 0.8,
          top: corner[0] === "t" ? -1 : undefined,
          bottom: corner[0] === "b" ? -1 : undefined,
          left: corner[1] === "l" ? -1 : undefined,
          right: corner[1] === "r" ? -1 : undefined,
          borderTop: corner[0] === "t" ? "1px solid" : undefined,
          borderBottom: corner[0] === "b" ? "1px solid" : undefined,
          borderLeft: corner[1] === "l" ? "1px solid" : undefined,
          borderRight: corner[1] === "r" ? "1px solid" : undefined,
        }}
      />
    ))}
    {label ? (
      <div
        style={{
          position: "absolute",
          top: -9,
          left: space(2),
          padding: "0 8px",
          background: theme.colors.bg,
          color,
          fontFamily: theme.fonts.mono,
          fontSize: 13,
          letterSpacing: "0.22em",
          opacity: 0.85,
        }}
      >
        {label}
      </div>
    ) : null}
    {children}
  </div>
);
