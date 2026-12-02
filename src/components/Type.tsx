import React from "react";
import { theme } from "../theme";

type BaseProps = {
  children: React.ReactNode;
  style?: React.CSSProperties;
  color?: string;
  align?: React.CSSProperties["textAlign"];
};

const base: React.CSSProperties = {
  margin: 0,
  fontFamily: theme.fonts.sans,
  color: theme.colors.ink,
  textWrap: "balance",
};

export const Kicker: React.FC<BaseProps> = ({
  children,
  style,
  color = theme.colors.cyan,
  align,
}) => (
  <div
    style={{
      ...base,
      color,
      textAlign: align,
      fontFamily: theme.fonts.mono,
      fontSize: theme.type.small,
      fontWeight: 600,
      letterSpacing: "0.24em",
      textTransform: "uppercase",
      ...style,
    }}
  >
    {children}
  </div>
);

export const Display: React.FC<BaseProps> = ({ children, style, color, align }) => (
  <h1
    style={{
      ...base,
      color: color ?? theme.colors.ink,
      textAlign: align,
      fontSize: theme.type.display,
      fontWeight: 800,
      lineHeight: 0.94,
      letterSpacing: "-0.035em",
      ...style,
    }}
  >
    {children}
  </h1>
);

export const Headline: React.FC<BaseProps> = ({ children, style, color, align }) => (
  <h2
    style={{
      ...base,
      color: color ?? theme.colors.ink,
      textAlign: align,
      fontSize: theme.type.h2,
      fontWeight: 700,
      lineHeight: 1.06,
      letterSpacing: "-0.025em",
      ...style,
    }}
  >
    {children}
  </h2>
);

export const Lead: React.FC<BaseProps> = ({ children, style, color, align }) => (
  <p
    style={{
      ...base,
      color: color ?? theme.colors.inkDim,
      textAlign: align,
      fontSize: theme.type.body,
      fontWeight: 400,
      lineHeight: 1.55,
      letterSpacing: "-0.005em",
      ...style,
    }}
  >
    {children}
  </p>
);

export const Mono: React.FC<BaseProps> = ({
  children,
  style,
  color = theme.colors.inkDim,
  align,
}) => (
  <div
    style={{
      ...base,
      color,
      textAlign: align,
      fontFamily: theme.fonts.mono,
      fontSize: theme.type.mono,
      fontWeight: 400,
      lineHeight: 1.5,
      letterSpacing: "0.01em",
      ...style,
    }}
  >
    {children}
  </div>
);

export const Rule: React.FC<{ width?: number; color?: string; style?: React.CSSProperties }> = ({
  width = 72,
  color = theme.colors.cyan,
  style,
}) => (
  <div
    style={{
      width,
      height: 3,
      borderRadius: 2,
      backgroundColor: color,
      boxShadow: theme.shadow.glow(color),
      ...style,
    }}
  />
);
