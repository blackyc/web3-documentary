import type { Caption } from "@remotion/captions";
import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { captionAt } from "../audio/use-srt";
import { theme } from "../theme";

type Props = {
  captions: Caption[];
  /** Distance from the bottom edge in px. */
  bottom?: number;
  maxWidth?: number;
  /** Words rendered in the accent color. */
  highlight?: string[];
};

const escape = (value: string) => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/**
 * Burned-in subtitles. Timing comes from SRT; the look is intentionally
 * understated so it reads over both dark scenes and bright diagrams.
 */
export const Subtitles: React.FC<Props> = ({
  captions,
  bottom = 86,
  maxWidth = 1320,
  highlight = [],
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const timeMs = (frame / fps) * 1000;
  const caption = captionAt(captions, timeMs);

  if (!caption) {
    return null;
  }

  const startFrame = (caption.startMs / 1000) * fps;
  const endFrame = (caption.endMs / 1000) * fps;
  const enter = interpolate(frame, [startFrame, startFrame + 7], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const exit = interpolate(frame, [endFrame - 7, endFrame], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const opacity = Math.min(enter, exit);
  const lift = (1 - enter) * 14;

  const pattern =
    highlight.length > 0
      ? new RegExp(`\\b(${highlight.map(escape).join("|")})\\b`, "gi")
      : null;

  const parts = pattern ? caption.text.split(pattern) : [caption.text];

  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          bottom,
          display: "flex",
          justifyContent: "center",
          opacity,
          transform: `translateY(${lift}px)`,
        }}
      >
        <div
          style={{
            maxWidth,
            display: "flex",
            gap: 18,
            alignItems: "stretch",
            padding: "18px 28px 20px 24px",
            borderRadius: theme.radius.md,
            border: `1px solid ${theme.colors.line}`,
            borderLeft: `3px solid ${theme.colors.cyan}`,
            background: "rgba(4, 7, 13, 0.78)",
            backdropFilter: "blur(14px)",
            boxShadow: theme.shadow.panel,
          }}
        >
          <div
            style={{
              fontFamily: theme.fonts.mono,
              fontSize: 16,
              lineHeight: "34px",
              color: theme.colors.cyan,
              letterSpacing: "0.12em",
            }}
          >
            {String(Math.floor(caption.startMs / 60000))}:
            {String(Math.floor((caption.startMs % 60000) / 1000)).padStart(2, "0")}
          </div>

          <div
            style={{
              fontFamily: theme.fonts.sans,
              fontSize: 34,
              lineHeight: 1.38,
              fontWeight: 500,
              color: theme.colors.ink,
              letterSpacing: "-0.01em",
              textShadow: "0 2px 18px rgba(0,0,0,0.6)",
            }}
          >
            {parts.map((part, index) =>
              pattern && pattern.test(part) ? (
                <span key={index} style={{ color: theme.colors.cyan }}>
                  {part}
                </span>
              ) : (
                <span key={index}>{part}</span>
              ),
            )}
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};
