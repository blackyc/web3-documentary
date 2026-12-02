import React from "react";
import { AbsoluteFill, Easing, interpolate, useCurrentFrame } from "remotion";
import { theme, VIDEO } from "../../theme";
import { Stage } from "../../components/Stage";
import script from "../../content/episodes/balancer-v2/script.json";

/* ------------------------------------------------------------------ */
/* copy                                                                */
/* ------------------------------------------------------------------ */

type Item = { tag: string; name: string; text: string };

export type ShotCopy = {
  id: string;
  chapter: string;
  kicker: string;
  from: number;
  durationInFrames: number;
  title?: string;
  lead?: string;
  ticket?: string;
  items?: Item[];
  invariantName?: string;
  invariantEn?: string;
  invariantText?: string;
  stamp?: string;
  rateLabel?: string;
  number?: string;
  line1?: string;
  line2?: string;
  lossLabel?: string;
  title1?: string;
  title2?: string;
  sub?: string;
  labels?: { ask: string; rate: string; real: string };
  formula?: string[];
  cutTitle?: string;
  cutNote?: string;
  cutTag?: string;
  compare?: {
    actual: string;
    actualValue: string;
    booked: string;
    bookedValue: string;
    diff: string;
    diffValue: string;
  };
  chain?: string[];
  nuance1?: string;
  nuance2?: string;
  nuance3?: string;
  code?: string;
  codeTag?: string;
  oneWei?: string;
  step1?: string;
  step2?: string;
  deficitTag?: string;
  meterLabel?: string;
  ratioLabel?: string;
  caption?: string;
  note?: string;
  stepWord?: string;
  chartLabel?: string;
  debt?: string;
  asset?: string;
  profit?: string;
  numLabel?: string;
  internal?: string;
  internalNote?: string;
  withdraw?: string;
  withdrawNote?: string;
  final?: string;
  chains?: string[];
  timeline?: { t: string; d: string }[];
  recovery?: { k: string; v: string }[];
  total?: string;
  tx1Label?: string;
  tx1Meta?: string;
  tx2Label?: string;
  tx2Meta?: string;
  phases?: { name: string; steps: number; color: string }[];
  body?: string;
  trickLabel?: string;
  trickText?: string;
  rateBefore?: string;
  rateAfter?: string;
  profitLabel?: string;
  stat?: string;
  end1?: string;
  end2?: string;
  caliber?: string;
  source?: string;
};

const COPY = script.shots as unknown as ShotCopy[];

export const copyOf = (id: string): ShotCopy => {
  const found = COPY.find((shot) => shot.id === id);
  if (!found) {
    throw new Error(`unknown shot copy: ${id}`);
  }
  return found;
};

/* ------------------------------------------------------------------ */
/* motion helpers                                                      */
/* ------------------------------------------------------------------ */

export const beat = (
  frame: number,
  from: number,
  to: number,
  easing: (input: number) => number = Easing.out(Easing.cubic),
): number => {
  if (to <= from) {
    return frame >= to ? 1 : 0;
  }
  return interpolate(frame, [from, to], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing,
  });
};

export const fadeOut = (frame: number, duration: number, tail = 12): number =>
  1 - beat(frame, duration - tail, duration);

/** Masked line reveal — the workhorse for titles. */
export const Reveal: React.FC<{
  frame: number;
  delay?: number;
  duration?: number;
  distance?: number;
  children: React.ReactNode;
  style?: React.CSSProperties;
}> = ({ frame, delay = 0, duration = 16, distance = 110, children, style }) => {
  const progress = beat(frame, delay, delay + duration, Easing.out(Easing.quad));
  return (
    <div style={{ overflow: "hidden", paddingBottom: 4, ...style }}>
      <div style={{ transform: `translateY(${(1 - progress) * distance}%)` }}>{children}</div>
    </div>
  );
};

/* ------------------------------------------------------------------ */
/* chrome                                                              */
/* ------------------------------------------------------------------ */

export const Chip: React.FC<{
  children: React.ReactNode;
  color?: string;
  filled?: boolean;
  size?: number;
  style?: React.CSSProperties;
}> = ({ children, color = theme.colors.cyan, filled = false, size = 17, style }) => (
  <div
    style={{
      display: "inline-flex",
      alignItems: "center",
      gap: 8,
      padding: "7px 13px",
      borderRadius: 5,
      border: `1px solid ${color}55`,
      background: filled ? `${color}20` : "rgba(6, 11, 19, 0.6)",
      color,
      fontFamily: theme.fonts.mono,
      fontSize: size,
      letterSpacing: "0.08em",
      lineHeight: 1.2,
      whiteSpace: "nowrap",
      ...style,
    }}
  >
    {children}
  </div>
);

/** Scene header: chapter index, one claim, one supporting line. */
export const Header: React.FC<{
  copy: ShotCopy;
  frame: number;
  width?: number;
  top?: number;
  titleSize?: number;
  accent?: string;
}> = ({ copy, frame, width = 620, top = 96, titleSize = 52, accent = theme.colors.cyan }) => (
  <div style={{ position: "absolute", left: VIDEO.safe, top, width }}>
    <div
      style={{
        display: "flex",
        alignItems: "center",
        gap: 12,
        opacity: beat(frame, 0, 12),
      }}
    >
      <span
        style={{
          fontFamily: theme.fonts.mono,
          fontSize: 15,
          letterSpacing: "0.28em",
          color: accent,
        }}
      >
        CH {copy.chapter}
      </span>
      <span style={{ width: 28, height: 1, background: `${accent}77` }} />
      <span
        style={{
          fontFamily: theme.fonts.mono,
          fontSize: 15,
          letterSpacing: "0.28em",
          color: theme.colors.inkMute,
        }}
      >
        {copy.kicker}
      </span>
    </div>

    <div
      style={{
        marginTop: 20,
        fontFamily: theme.fonts.sans,
        fontSize: titleSize,
        fontWeight: 700,
        lineHeight: 1.26,
        letterSpacing: "-0.01em",
        color: theme.colors.ink,
        textWrap: "balance",
      }}
    >
      <div style={{ opacity: beat(frame, 4, 26), transform: `translateY(${(1 - beat(frame, 4, 26)) * 6}px)` }}>
        {copy.title}
      </div>
    </div>

    {copy.lead ? (
      <div
        style={{
          marginTop: 18,
          fontFamily: theme.fonts.sans,
          fontSize: 25,
          lineHeight: 1.62,
          color: theme.colors.inkDim,
          opacity: beat(frame, 12, 30),
          transform: `translateY(${(1 - beat(frame, 12, 30)) * 8}px)`,
        }}
      >
        {copy.lead}
      </div>
    ) : null}
  </div>
);

export const SourceTag: React.FC<{ text?: string; style?: React.CSSProperties }> = ({
  text,
  style,
}) => (
  <div
    style={{
      position: "absolute",
      left: VIDEO.safe,
      bottom: 44,
      fontFamily: theme.fonts.mono,
      fontSize: 14,
      letterSpacing: "0.14em",
      color: "rgba(154, 167, 188, 0.45)",
      ...style,
    }}
  >
    {text}
  </div>
);

/** Hard-cut helper: every shot dips to black at both ends. */
export const FadeEdges: React.FC<{ duration: number; inFrames?: number; outFrames?: number }> = ({
  duration,
  inFrames = 4,
  outFrames = 8,
}) => {
  const frame = useCurrentFrame();
  const enter = 1 - beat(frame, 0, Math.max(1, inFrames), Easing.linear);
  const leave =
    outFrames > 0 ? beat(frame, duration - outFrames, duration, Easing.linear) : 0;
  return (
    <AbsoluteFill
      style={{ backgroundColor: "#000", opacity: Math.max(enter, leave), pointerEvents: "none" }}
    />
  );
};

/** Every shot: cinematic canvas + cut fades. */
export const Shot: React.FC<{
  copy: ShotCopy;
  accent?: "cyan" | "violet" | "amber" | "danger";
  grid?: boolean;
  children: React.ReactNode;
}> = ({ copy, accent = "cyan", grid = true, children }) => (
  <Stage accent={accent} grid={grid} seed={copy.id}>
    {children}
    <FadeEdges duration={copy.durationInFrames} />
  </Stage>
);

/* ------------------------------------------------------------------ */
/* diagram primitives                                                  */
/* ------------------------------------------------------------------ */

/** Perspective floor — the "instrument room" the diagrams sit in. */
export const Grid3D: React.FC<{ y?: number; color?: string; opacity?: number }> = ({
  y = 700,
  color = theme.colors.cyan,
  opacity = 0.22,
}) => (
  <div
    style={{
      position: "absolute",
      left: -600,
      right: -600,
      top: y,
      height: 900,
      perspective: 620,
      perspectiveOrigin: "50% 0%",
      opacity,
      maskImage: "linear-gradient(to bottom, black 0%, transparent 72%)",
      WebkitMaskImage: "linear-gradient(to bottom, black 0%, transparent 72%)",
      pointerEvents: "none",
    }}
  >
    <div
      style={{
        position: "absolute",
        inset: 0,
        transform: "rotateX(76deg)",
        transformOrigin: "50% 0%",
        backgroundImage: [
          `linear-gradient(to right, ${color} 1px, transparent 1px)`,
          `linear-gradient(to bottom, ${color} 1px, transparent 1px)`,
        ].join(", "),
        backgroundSize: "96px 96px",
      }}
    />
  </div>
);

/** Vertical tank with stacked asset bands. */
export const Tank: React.FC<{
  x: number;
  y: number;
  width: number;
  height: number;
  /** 0..1 of usable height. */
  level: number;
  layers: { color: string; weight: number }[];
  glow?: string;
  rim?: string;
  opacity?: number;
}> = ({ x, y, width, height, level, layers, glow = theme.colors.cyan, rim, opacity = 1 }) => {
  const rimHeight = 26;
  const usable = height - rimHeight;
  const surface = rimHeight + usable * (1 - Math.min(1, Math.max(0, level)));
  const totalWeight = layers.reduce((sum, layer) => sum + layer.weight, 0) || 1;

  let cursor = height;
  const bands = layers.map((layer, index) => {
    const bandHeight = (layer.weight / totalWeight) * usable * Math.min(1, Math.max(0, level));
    cursor -= bandHeight;
    return { ...layer, y: cursor, h: bandHeight, key: index };
  });

  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        width,
        height,
        opacity,
        filter: `drop-shadow(0 0 40px ${glow}33)`,
      }}
    >
      <div
        style={{
          position: "absolute",
          inset: 0,
          border: `1px solid ${rim ?? `${glow}66`}`,
          borderRadius: `${width / 2}px / ${rimHeight * 2}px`,
          background: "linear-gradient(100deg, rgba(10, 18, 30, 0.9), rgba(6, 10, 18, 0.5))",
          overflow: "hidden",
        }}
      >
        {bands.map((band) => (
          <div
            key={band.key}
            style={{
              position: "absolute",
              left: 0,
              right: 0,
              top: band.y,
              height: band.h,
              background: `linear-gradient(90deg, ${band.color}55 0%, ${band.color}DD 42%, ${band.color}88 100%)`,
              boxShadow: `inset 0 0 40px ${band.color}44`,
            }}
          />
        ))}

        {level > 0.01 ? (
          <div
            style={{
              position: "absolute",
              left: 0,
              right: 0,
              top: surface,
              height: 3,
              background: glow,
              boxShadow: `0 0 18px ${glow}`,
              opacity: 0.9,
            }}
          />
        ) : null}

        <div
          style={{
            position: "absolute",
            inset: 0,
            background:
              "linear-gradient(100deg, rgba(255,255,255,0.10) 0%, transparent 22%, transparent 76%, rgba(255,255,255,0.05) 100%)",
          }}
        />
      </div>

      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: 0,
          height: rimHeight * 2,
          borderRadius: "50%",
          border: `1px solid ${rim ?? `${glow}55`}`,
          background: "radial-gradient(ellipse at 50% 30%, rgba(30, 48, 74, 0.9), rgba(6, 10, 18, 0.9))",
        }}
      />
    </div>
  );
};

/** Half-circle gauge for the invariant. */
export const Gauge: React.FC<{
  x: number;
  y: number;
  size: number;
  value: number;
  label: string;
  sub?: string;
  color?: string;
  opacity?: number;
}> = ({ x, y, size, value, label, sub, color = theme.colors.cyan, opacity = 1 }) => {
  const radius = size / 2 - 12;
  const cx = size / 2;
  const cy = size / 2;
  const angle = 180 + 180 * Math.min(1, Math.max(0, value));
  const rad = (angle * Math.PI) / 180;
  const needleX = cx + Math.cos(rad) * (radius - 16);
  const needleY = cy + Math.sin(rad) * (radius - 16);
  const ticks = Array.from({ length: 21 });

  const arc = (from: number, to: number) => {
    const a1 = (from * Math.PI) / 180;
    const a2 = (to * Math.PI) / 180;
    return `M ${cx + Math.cos(a1) * radius} ${cy + Math.sin(a1) * radius} A ${radius} ${radius} 0 0 1 ${
      cx + Math.cos(a2) * radius
    } ${cy + Math.sin(a2) * radius}`;
  };

  return (
    <div style={{ position: "absolute", left: x, top: y, width: size, height: size * 0.72, opacity }}>
      <svg width={size} height={size} style={{ overflow: "visible" }}>
        <path d={arc(180, 360)} fill="none" stroke="rgba(140,165,200,0.22)" strokeWidth={2} />
        <path
          d={arc(180, angle)}
          fill="none"
          stroke={color}
          strokeWidth={3}
          strokeLinecap="round"
          opacity={0.9}
        />
        {ticks.map((_, index) => {
          const a = (180 + (180 / 20) * index) * (Math.PI / 180);
          const inner = radius - (index % 5 === 0 ? 15 : 8);
          return (
            <line
              key={index}
              x1={cx + Math.cos(a) * inner}
              y1={cy + Math.sin(a) * inner}
              x2={cx + Math.cos(a) * radius}
              y2={cy + Math.sin(a) * radius}
              stroke="rgba(140,165,200,0.45)"
              strokeWidth={index % 5 === 0 ? 1.6 : 1}
            />
          );
        })}
        <line
          x1={cx}
          y1={cy}
          x2={needleX}
          y2={needleY}
          stroke={color}
          strokeWidth={3}
          strokeLinecap="round"
          style={{ filter: `drop-shadow(0 0 8px ${color})` }}
        />
        <circle cx={cx} cy={cy} r={5} fill={color} />
      </svg>
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: size * 0.44,
          textAlign: "center",
          fontFamily: theme.fonts.sans,
          fontSize: 22,
          fontWeight: 700,
          color: theme.colors.ink,
        }}
      >
        {label}
      </div>
      {sub ? (
        <div
          style={{
            position: "absolute",
            left: 0,
            right: 0,
            top: size * 0.44 + 32,
            textAlign: "center",
            fontFamily: theme.fonts.mono,
            fontSize: 13,
            letterSpacing: "0.22em",
            color: theme.colors.inkMute,
          }}
        >
          {sub}
        </div>
      ) : null}
    </div>
  );
};
