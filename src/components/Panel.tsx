import React from "react";
import { theme, space } from "../theme";

type Props = {
  children: React.ReactNode;
  style?: React.CSSProperties;
  accent?: string;
  label?: string;
  padding?: number;
};

const Corner: React.FC<{ accent: string; position: "tl" | "tr" | "bl" | "br" }> = ({
  accent,
  position,
}) => {
  const size = 14;
  const common: React.CSSProperties = {
    position: "absolute",
    width: size,
    height: size,
    borderColor: accent,
    opacity: 0.7,
  };

  const map: Record<typeof position, React.CSSProperties> = {
    tl: { top: -1, left: -1, borderTop: "1px solid", borderLeft: "1px solid" },
    tr: { top: -1, right: -1, borderTop: "1px solid", borderRight: "1px solid" },
    bl: { bottom: -1, left: -1, borderBottom: "1px solid", borderLeft: "1px solid" },
    br: { bottom: -1, right: -1, borderBottom: "1px solid", borderRight: "1px solid" },
  };

  return <div style={{ ...common, ...map[position] }} />;
};

/** Glass panel with technical corner ticks — the base container for HUD blocks. */
export const Panel: React.FC<Props> = ({
  children,
  style,
  accent = theme.colors.cyan,
  label,
  padding = space(4),
}) => (
  <div
    style={{
      position: "relative",
      padding,
      borderRadius: theme.radius.md,
      border: `1px solid ${theme.colors.line}`,
      background: theme.colors.panel,
      boxShadow: theme.shadow.panel,
      backdropFilter: "blur(10px)",
      ...style,
    }}
  >
    <Corner accent={accent} position="tl" />
    <Corner accent={accent} position="tr" />
    <Corner accent={accent} position="bl" />
    <Corner accent={accent} position="br" />

    {label ? (
      <div
        style={{
          position: "absolute",
          top: -10,
          left: space(2),
          padding: "0 8px",
          background: theme.colors.bg,
          color: accent,
          fontFamily: theme.fonts.mono,
          fontSize: 14,
          letterSpacing: "0.18em",
          textTransform: "uppercase",
        }}
      >
        {label}
      </div>
    ) : null}

    {children}
  </div>
);
