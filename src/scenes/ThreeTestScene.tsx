import React from "react";
import {
  AbsoluteFill,
  interpolate,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { useEnter } from "../animations/use-enter";
import { Camera } from "../components/Camera";
import { Stage } from "../components/Stage";
import { Mono, Kicker, Display, Lead } from "../components/Type";
import { NETWORK_STATS, NodeNetworkScene3D } from "../three/NodeNetwork";
import { theme, VIDEO } from "../theme";

/**
 * Acceptance Test 2 (Three.js):
 * a rotating 3D node network rendered by @remotion/three.
 */
export const ThreeTestScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();

  const titleEnter = useEnter({ delay: 8, distance: 30 });
  const subEnter = useEnter({ delay: 18, distance: 20 });

  const vignette = interpolate(frame, [0, 20], [1, 0.35], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const gridFade = interpolate(
    frame,
    [0, durationInFrames * 0.6, durationInFrames],
    [0.55, 0.92, 0.62],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
  );

  return (
    <Stage accent="violet" seed="three" grid={false} particles>
      <Camera
        keyframes={[
          { at: 0, scale: 1.0, y: 10 },
          { at: 0.5, scale: 1.06, y: 0 },
          { at: 1, scale: 1.14, y: -14 },
        ]}
      >
        <AbsoluteFill>
          <div style={{ position: "absolute", inset: 0, opacity: gridFade }}>
            <NodeNetworkScene3D />
          </div>

          <AbsoluteFill
            style={{
              background:
                "linear-gradient(90deg, rgba(4,6,11,0.92) 0%, rgba(4,6,11,0.5) 42%, transparent 70%)",
              opacity: 0.95,
            }}
          />

          <div style={{ position: "absolute", left: VIDEO.safe, top: 108 }}>
            <Kicker color={theme.colors.violet}>Acceptance test / Three.js</Kicker>
          </div>

          <div style={{ ...titleEnter.style, position: "absolute", left: VIDEO.safe, top: 170, width: 780 }}>
            <Display style={{ fontSize: 96 }}>
              NODES,
              <br />
              <span style={{ color: theme.colors.violet }}>NOT SLIDES</span>
            </Display>
          </div>

          <div style={{ ...subEnter.style, position: "absolute", left: VIDEO.safe, top: 470, width: 620 }}>
            <Lead>
              Ninety-two nodes on a Fibonacci sphere, drawn as real geometry
              inside Remotion and rotated frame by frame.
            </Lead>
          </div>

          <div
            style={{
              position: "absolute",
              left: VIDEO.safe,
              bottom: 120,
              display: "flex",
              gap: 48,
            }}
          >
            {[
              { label: "NODES", value: String(NETWORK_STATS.nodes) },
              { label: "EDGES", value: String(NETWORK_STATS.edges) },
              { label: "RENDERER", value: "WEBGL" },
            ].map((item) => (
              <div key={item.label}>
                <Mono style={{ fontSize: 13, letterSpacing: "0.24em", color: theme.colors.inkMute }}>
                  {item.label}
                </Mono>
                <Mono style={{ fontSize: 30, color: theme.colors.ink }}>{item.value}</Mono>
              </div>
            ))}
          </div>

          <div
            style={{
              position: "absolute",
              right: VIDEO.safe,
              bottom: 120,
              textAlign: "right",
            }}
          >
            <Mono style={{ fontSize: 14, letterSpacing: "0.22em", color: theme.colors.inkMute }}>
              t = {(frame / fps).toFixed(2)}s
            </Mono>
            <Mono style={{ fontSize: 14, letterSpacing: "0.22em", color: theme.colors.inkMute }}>
              {durationInFrames} FRAMES @ {fps} FPS
            </Mono>
          </div>

          <AbsoluteFill
            style={{
              background:
                "radial-gradient(70% 60% at 50% 50%, transparent 40%, rgba(0,0,0,0.6) 100%)",
              opacity: vignette,
              pointerEvents: "none",
            }}
          />
        </AbsoluteFill>
      </Camera>
    </Stage>
  );
};
