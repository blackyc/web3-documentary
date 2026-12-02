import React from "react";
import { random } from "remotion";
import { theme } from "../../theme";
import { beat } from "./ui";
import state from "../../content/episodes/balancer-v2/state.json";

/* ------------------------------------------------------------------ */
/* data                                                                */
/* ------------------------------------------------------------------ */

export type PoolState = {
  name: string;
  address: string;
  rounds: number;
  trick: number;
  steps: { drain: number; loop: number; settle: number; total: number };
  rate: { before: string; after: string };
  supply: { before: string; after: string };
  balances: {
    before: Record<string, string>;
    after: Record<string, string>;
  };
  profit: Record<string, string>;
};

export const POOLS = state.pools as unknown as Record<"oseth" | "wsteth", PoolState>;
export const TX = state.tx1;
export const TX2 = state.tx2;

export const num = (value: string | number): number => Number(value);

/** 4922.3565 → "4,922.36" */
export const fmt = (value: string | number, digits = 2): string => {
  const fixed = num(value).toFixed(digits);
  const [whole, decimal] = fixed.split(".");
  const grouped = whole.replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  return decimal ? `${grouped}.${decimal}` : grouped;
};

/** Collapse a long balance for tight labels: 11847 → "11.8K" */
export const compact = (value: string | number, digits = 1): string => {
  const n = num(value);
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(digits)}M`;
  if (n >= 1_000) return `${(n / 1_000).toFixed(digits)}K`;
  if (n >= 1) return n.toFixed(digits);
  if (n >= 0.01) return n.toFixed(2);
  return n.toFixed(4);
};

/* ------------------------------------------------------------------ */
/* pool board                                                          */
/* ------------------------------------------------------------------ */

export type Column = {
  key: string;
  /** Current value (already interpolated by the caller). */
  value: number;
  /** Reference value that maps to a full column. */
  max: number;
  color: string;
  kind?: "token" | "bpt";
  /** Value the pool started with, drawn as a ghost line. */
  ghost?: number;
  /** Optional custom formatter for the big readout. */
  format?: (value: number) => string;
};

const ColumnView: React.FC<{
  x: number;
  y: number;
  width: number;
  height: number;
  column: Column;
  frame: number;
  opacity?: number;
  showGhost?: boolean;
}> = ({ x, y, width, height, column, frame, opacity = 1, showGhost = false }) => {
  const fill = Math.max(0.004, Math.min(1, column.value / column.max));
  const fillHeight = height * fill;
  const isBpt = column.kind === "bpt";
  const ghostHeight = column.ghost ? Math.min(1, column.ghost / column.max) * height : 0;
  const dots = isBpt ? 18 : 30;

  return (
    <div style={{ position: "absolute", left: x, top: y, width, opacity }}>
      {/* value */}
      <div
        style={{
          fontFamily: theme.fonts.mono,
          fontSize: 13,
          letterSpacing: "0.18em",
          color: isBpt ? theme.colors.amber : theme.colors.inkDim,
          marginBottom: 6,
          whiteSpace: "nowrap",
        }}
      >
        {column.key}
      </div>
      <div
        style={{
          fontFamily: theme.fonts.mono,
          fontSize: 26,
          fontWeight: 700,
          letterSpacing: "-0.02em",
          color: isBpt ? theme.colors.amber : theme.colors.ink,
          fontVariantNumeric: "tabular-nums",
          marginBottom: 12,
          whiteSpace: "nowrap",
        }}
      >
        {column.format ? column.format(column.value) : compact(column.value, 2)}
      </div>

      <div
        style={{
          position: "absolute",
          left: 0,
          top: 64,
          width,
          height,
          border: `1px solid ${column.color}33`,
          borderTop: "none",
          background: "rgba(6,10,18,0.55)",
          overflow: "hidden",
        }}
      >
        {/* ghost of the starting level */}
        {showGhost && ghostHeight > 4 ? (
          <div
            style={{
              position: "absolute",
              left: 0,
              right: 0,
              bottom: ghostHeight,
              height: 2,
              borderTop: `2px dashed ${column.color}88`,
            }}
          />
        ) : null}

        {/* liquid */}
        <div
          style={{
            position: "absolute",
            left: 0,
            right: 0,
            bottom: 0,
            height: fillHeight,
            background: `linear-gradient(180deg, ${column.color}CC, ${column.color}44)`,
            boxShadow: `inset 0 0 32px ${column.color}55`,
          }}
        />
        <div
          style={{
            position: "absolute",
            left: 0,
            right: 0,
            bottom: Math.max(0, fillHeight - 1),
            height: 2,
            background: column.color,
            boxShadow: `0 0 14px ${column.color}`,
          }}
        />

        {/* particles inside the liquid */}
        {Array.from({ length: dots }).map((_, index) => {
          const px = random(`${column.key}-px-${index}`) * width;
          const py = random(`${column.key}-py-${index}`) * Math.max(1, fillHeight);
          const drift = Math.sin((frame + index * 11) / 26) * 6;
          return (
            <div
              key={index}
              style={{
                position: "absolute",
                left: px + drift,
                bottom: py + 2,
                width: 3,
                height: 3,
                borderRadius: 2,
                background: column.color,
                opacity: 0.55,
                boxShadow: `0 0 6px ${column.color}`,
              }}
            />
          );
        })}
      </div>
    </div>
  );
};

/** Three-column board: two real tokens + the BPT supply. */
export const PoolBoard: React.FC<{
  x: number;
  y: number;
  width: number;
  height: number;
  columns: Column[];
  frame: number;
  showGhost?: boolean;
  opacity?: number;
}> = ({ x, y, width, height, columns, frame, showGhost = false, opacity = 1 }) => {
  const gap = 34;
  const colWidth = (width - gap * (columns.length - 1)) / columns.length;
  return (
    <div style={{ position: "absolute", left: x, top: y, width, height: height + 74, opacity }}>
      {columns.map((column, index) => (
        <ColumnView
          key={column.key}
          x={index * (colWidth + gap)}
          y={0}
          width={colWidth}
          height={height}
          column={column}
          frame={frame}
          showGhost={showGhost}
        />
      ))}
    </div>
  );
};

/* ------------------------------------------------------------------ */
/* particle flow                                                       */
/* ------------------------------------------------------------------ */

type Point = { x: number; y: number };

const curveAt = (from: Point, to: Point, bend: number, t: number): Point => {
  const mx = (from.x + to.x) / 2;
  const my = (from.y + to.y) / 2 - bend;
  const inv = 1 - t;
  return {
    x: inv * inv * from.x + 2 * inv * t * mx + t * t * to.x,
    y: inv * inv * from.y + 2 * inv * t * my + t * t * to.y,
  };
};

export const FlowCurve: React.FC<{
  from: Point;
  to: Point;
  bend?: number;
  color?: string;
  opacity?: number;
  width?: number;
}> = ({ from, to, bend = 70, color = theme.colors.cyan, opacity = 1, width = 1.5 }) => {
  const mx = (from.x + to.x) / 2;
  const my = (from.y + to.y) / 2 - bend;
  return (
    <svg width={1920} height={1080} style={{ position: "absolute", inset: 0, opacity, pointerEvents: "none" }}>
      <path
        d={`M ${from.x} ${from.y} Q ${mx} ${my} ${to.x} ${to.y}`}
        fill="none"
        stroke={color}
        strokeWidth={width}
        strokeDasharray="3 9"
        opacity={0.35}
      />
    </svg>
  );
};

/** Deterministic particle stream along a quadratic curve. */
export const Flow: React.FC<{
  from: Point;
  to: Point;
  bend?: number;
  count?: number;
  color?: string;
  /** 0..1 — fraction of particles that are active. */
  intensity?: number;
  frame: number;
  speed?: number;
  size?: number;
  seed?: string;
}> = ({ from, to, bend = 70, count = 26, color = theme.colors.cyan, intensity = 1, frame, speed = 0.006, size = 4, seed = "flow" }) => (
  <>
    {Array.from({ length: count }).map((_, index) => {
      if (index / count > intensity) return null;
      const offset = random(`${seed}-${index}`);
      const t = ((frame * speed + offset) % 1 + 1) % 1;
      const p = curveAt(from, to, bend, t);
      const fade = Math.sin(Math.PI * t);
      return (
        <div
          key={index}
          style={{
            position: "absolute",
            left: p.x,
            top: p.y,
            width: size * (0.6 + random(`${seed}-s-${index}`) * 0.8),
            height: size * (0.6 + random(`${seed}-s-${index}`) * 0.8),
            borderRadius: "50%",
            background: color,
            boxShadow: `0 0 ${size * 3}px ${color}`,
            opacity: fade * 0.9,
          }}
        />
      );
    })}
  </>
);

/* ------------------------------------------------------------------ */
/* step grid                                                           */
/* ------------------------------------------------------------------ */

const PHASE_COLORS: Record<string, string> = {
  drain: theme.colors.amber,
  loop: theme.colors.danger,
  settle: theme.colors.ok,
};

/** One batchSwap = every cell. 22 / 90 / 9. */
export const StepGrid: React.FC<{
  x: number;
  y: number;
  cell?: number;
  gap?: number;
  progress: number;
  compactMode?: boolean;
}> = ({ x, y, cell = 24, gap = 5, progress, compactMode = false }) => {
  const phases = [
    { key: "drain", steps: POOLS.oseth.steps.drain, perRow: 11, label: "抽干" },
    { key: "loop", steps: POOLS.oseth.steps.loop, perRow: 15, label: "来回" },
    { key: "settle", steps: POOLS.oseth.steps.settle, perRow: 9, label: "结账" },
  ];

  const total = phases.reduce((sum, phase) => sum + phase.steps, 0);
  const lit = Math.round(progress * total);

  let cursor = 0;

  return (
    <div style={{ position: "absolute", left: x, top: y, display: "flex", flexDirection: "column", gap: 26 }}>
      {phases.map((phase) => {
        const color = PHASE_COLORS[phase.key];
        const block = (
          <div key={phase.key}>
            {!compactMode ? (
              <div
                style={{
                  marginBottom: 10,
                  display: "flex",
                  alignItems: "baseline",
                  gap: 10,
                  fontFamily: theme.fonts.mono,
                  fontSize: 13,
                  letterSpacing: "0.16em",
                  color,
                }}
              >
                <span>{phase.label}</span>
                <span style={{ color: theme.colors.inkMute }}>{phase.steps}</span>
              </div>
            ) : null}
            <div
              style={{
                display: "grid",
                gridTemplateColumns: `repeat(${phase.perRow}, ${cell}px)`,
                gap,
              }}
            >
              {Array.from({ length: phase.steps }).map((_, index) => {
                const globalIndex = cursor + index;
                const on = globalIndex < lit;
                return (
                  <div
                    key={index}
                    style={{
                      width: cell,
                      height: cell,
                      borderRadius: 3,
                      background: on ? color : "rgba(140,165,200,0.10)",
                      border: `1px solid ${on ? `${color}CC` : "rgba(140,165,200,0.14)"}`,
                      boxShadow: on ? `0 0 10px ${color}55` : undefined,
                    }}
                  />
                );
              })}
            </div>
          </div>
        );
        cursor += phase.steps;
        return block;
      })}
    </div>
  );
};

/* ------------------------------------------------------------------ */
/* rate chart                                                          */
/* ------------------------------------------------------------------ */

/** The BPT share value falling from 1.0273 to 0.0202 over `rounds` rounds. */
export const RateChart: React.FC<{
  x: number;
  y: number;
  width: number;
  height: number;
  rounds: number;
  progress: number;
  before: string;
  after: string;
  frame: number;
}> = ({ x, y, width, height, rounds, progress, before, after, frame }) => {
  const start = num(before);
  const end = num(after);
  const step = Math.max(0, Math.min(rounds, Math.floor(progress * rounds)));
  const pad = 44;

  const valueAt = (round: number) => {
    const t = round / rounds;
    return start + (end - start) * Math.pow(t, 0.72);
  };

  const px = (round: number) => pad + (round / rounds) * (width - pad * 2);
  const py = (value: number) => pad + (1 - value / start) * (height - pad * 2);

  let path = `M ${px(0)} ${py(start)}`;
  for (let index = 1; index <= step; index += 1) {
    path += ` H ${px(index)} V ${py(valueAt(index))}`;
  }
  const fill = `${path} V ${height - pad} H ${px(0)} Z`;

  return (
    <svg width={width} height={height} style={{ position: "absolute", left: x, top: y }}>
      <defs>
        <linearGradient id="rate-fill" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={theme.colors.danger} stopOpacity={0.28} />
          <stop offset="100%" stopColor={theme.colors.danger} stopOpacity={0} />
        </linearGradient>
      </defs>

      {[0, 0.25, 0.5, 0.75, 1].map((tick) => (
        <line
          key={tick}
          x1={pad}
          y1={pad + tick * (height - pad * 2)}
          x2={width - pad}
          y2={pad + tick * (height - pad * 2)}
          stroke="rgba(140,165,200,0.12)"
        />
      ))}

      <path d={fill} fill="url(#rate-fill)" />
      <path d={path} fill="none" stroke={theme.colors.danger} strokeWidth={2.4} />

      {Array.from({ length: rounds + 1 }).map((_, index) => (
        <line
          key={index}
          x1={px(index)}
          y1={height - pad + 4}
          x2={px(index)}
          y2={height - pad + (index % 5 === 0 ? 14 : 8)}
          stroke={index <= step ? "rgba(255,107,129,0.6)" : "rgba(140,165,200,0.18)"}
        />
      ))}

      <circle cx={px(step)} cy={py(valueAt(step))} r={4} fill={theme.colors.danger} />

      <text x={pad} y={pad - 14} fill="rgba(154,167,188,0.6)" fontFamily={theme.fonts.mono} fontSize={12} letterSpacing="0.18em">
        {start.toFixed(4)}
      </text>
      <text
        x={width - pad}
        y={height - pad + 34}
        textAnchor="end"
        fill="rgba(154,167,188,0.6)"
        fontFamily={theme.fonts.mono}
        fontSize={12}
        letterSpacing="0.18em"
      >
        ROUND {String(rounds).padStart(2, "0")}
      </text>
      <text x={pad} y={height - pad + 34} fill="rgba(154,167,188,0.45)" fontFamily={theme.fonts.mono} fontSize={12} letterSpacing="0.18em">
        START
      </text>

      {/* the pulsing end value */}
      <text
        x={width - pad}
        y={pad + 4}
        textAnchor="end"
        fill={theme.colors.danger}
        fontFamily={theme.fonts.mono}
        fontSize={26}
        fontWeight={700}
      >
        {valueAt(step).toFixed(4)}
      </text>

      {/* a scanning pulse so the chart never feels static */}
      <line
        x1={px(step)}
        y1={pad}
        x2={px(step)}
        y2={height - pad + 14}
        stroke="rgba(255,255,255,0.2)"
        strokeDasharray="3 6"
      />
      <circle cx={px(step)} cy={py(valueAt(step))} r={10 + Math.sin(frame / 6) * 2} fill="none" stroke={`${theme.colors.danger}55`} />
    </svg>
  );
};

/* ------------------------------------------------------------------ */
/* small helpers                                                       */
/* ------------------------------------------------------------------ */

export const usePulse = (frame: number, period = 40): number => 0.5 + 0.5 * Math.sin(frame / period);

export const revealOpacity = (frame: number, at: number, duration = 18): number => beat(frame, at, at + duration);
