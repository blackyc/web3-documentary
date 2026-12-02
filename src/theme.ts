/**
 * Single source of truth for the visual language.
 *
 * Every scene imports from here — never hard-code a color, font or spacing
 * value inside a scene. This keeps the documentary visually coherent and
 * makes a global restyle a one-file change.
 */

export const VIDEO = {
  width: 1920,
  height: 1080,
  fps: 30,
  /** Inner margin that keeps content clear of the frame edge. */
  safe: 92,
} as const;

export const theme = {
  colors: {
    bg: "#04060B",
    bgElevated: "#080D16",
    panel: "rgba(13, 21, 35, 0.72)",
    line: "rgba(140, 165, 200, 0.16)",
    lineStrong: "rgba(140, 165, 200, 0.32)",
    ink: "#EAF0FA",
    inkDim: "#9AA7BC",
    inkMute: "#5B687C",
    cyan: "#3DE1FF",
    cyanSoft: "rgba(61, 225, 255, 0.14)",
    violet: "#8F7BFF",
    violetSoft: "rgba(143, 123, 255, 0.14)",
    amber: "#FFC46B",
    danger: "#FF6B81",
    ok: "#4BE3A2",
    /** Truncated decimals / money left on the table. */
    round: "#FF8A4C",
  },
  fonts: {
    sans: '"Inter", "Noto Sans SC", "Segoe UI", system-ui, sans-serif',
    mono: '"JetBrains Mono", "Noto Sans SC", "Cascadia Code", Consolas, monospace',
  },
  type: {
    display: 132,
    h1: 92,
    h2: 60,
    h3: 38,
    body: 29,
    small: 21,
    mono: 22,
  },
  radius: {
    sm: 8,
    md: 14,
    lg: 22,
  },
  shadow: {
    panel: "0 24px 80px rgba(0, 0, 0, 0.45)",
    glow: (color: string) => `0 0 48px ${color}`,
  },
} as const;

export const space = (units: number): number => units * 8;

export const clamp = (value: number, min: number, max: number): number =>
  Math.min(max, Math.max(min, value));
