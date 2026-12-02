import React from "react";
import { AbsoluteFill } from "remotion";
import { cubicAt, defaultControls, pathFrom, type Point } from "../animations/geometry";
import { theme, VIDEO } from "../theme";

export type FlowLink = {
  from: Point;
  to: Point;
  controls?: [Point, Point];
  /** Optional label rendered at the midpoint. */
  label?: string;
  /** Relative speed multiplier for the packets. */
  speed?: number;
};

type Props = {
  links: FlowLink[];
  /** 0..1 progress of the whole flow. */
  progress: number;
  color?: string;
  packetRadius?: number;
  showPaths?: boolean;
};

/**
 * Animated data-flow overlay: curved links plus travelling packets.
 * Coordinates are in composition space (1920x1080), so scenes place anchors
 * using the same numbers as the layout.
 */
export const FlowLines: React.FC<Props> = ({
  links,
  progress,
  color = theme.colors.cyan,
  packetRadius = 5,
  showPaths = true,
}) => {
  return (
    <AbsoluteFill>
      <svg
        width={VIDEO.width}
        height={VIDEO.height}
        viewBox={`0 0 ${VIDEO.width} ${VIDEO.height}`}
        style={{ position: "absolute", inset: 0 }}
      >
        <defs>
          <filter id="flow-glow" x="-60%" y="-60%" width="220%" height="220%">
            <feGaussianBlur stdDeviation="6" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        {links.map((link, index) => {
          const d = pathFrom(link.from, link.to, link.controls);
          const speed = link.speed ?? 1;
          const [c1, c2] = link.controls ?? defaultControls(link.from, link.to);
          const travel = (progress * speed) % 1;

          return (
            <g key={`link-${index}`}>
              {showPaths && (
                <>
                  <path d={d} stroke={color} strokeOpacity={0.1} strokeWidth={2} fill="none" />
                  <path
                    d={d}
                    stroke={color}
                    strokeOpacity={0.55}
                    strokeWidth={1.4}
                    strokeDasharray="7 9"
                    fill="none"
                    strokeDashoffset={-progress * 220}
                  />
                </>
              )}

              {[0, 0.33, 0.66].map((phase) => {
                const t = (travel + phase) % 1;
                const point = cubicAt(t, link.from, c1, c2, link.to);
                const edgeFade = Math.min(1, Math.min(t, 1 - t) * 6);

                return (
                  <g key={`packet-${index}-${phase}`} opacity={edgeFade}>
                    <circle
                      cx={point.x}
                      cy={point.y}
                      r={packetRadius * 3.2}
                      fill={color}
                      opacity={0.16}
                      filter="url(#flow-glow)"
                    />
                    <circle cx={point.x} cy={point.y} r={packetRadius} fill={color} />
                  </g>
                );
              })}
            </g>
          );
        })}
      </svg>
    </AbsoluteFill>
  );
};
