import React from "react";
import { AbsoluteFill, Easing, interpolate, useCurrentFrame } from "remotion";
import { useEnter } from "../animations/use-enter";
import { Camera } from "../components/Camera";
import { CipherGlyph } from "../components/CipherGlyph";
import { FlowLines } from "../components/FlowLines";
import { Panel } from "../components/Panel";
import { Stage } from "../components/Stage";
import { Display, Kicker, Lead, Mono, Rule } from "../components/Type";
import { theme, VIDEO } from "../theme";

const TitleLine: React.FC<{
  delay: number;
  children: React.ReactNode;
  color?: string;
}> = ({ delay, children, color }) => {
  const enter = useEnter({ delay, distance: 64, stiffness: 90 });

  return (
    <div style={enter.style}>
      <Display style={{ fontSize: 92, ...(color ? { color } : {}) }}>{children}</Display>
    </div>
  );
};

const Label: React.FC<{ delay: number; title: string; detail: string }> = ({
  delay,
  title,
  detail,
}) => {
  const enter = useEnter({ delay, distance: 22 });

  return (
    <div style={{ ...enter.style, display: "flex", gap: 14, alignItems: "flex-start" }}>
      <div
        style={{
          width: 7,
          height: 7,
          marginTop: 8,
          borderRadius: 7,
          backgroundColor: theme.colors.cyan,
          boxShadow: theme.shadow.glow(theme.colors.cyan),
        }}
      />
      <div>
        <Mono style={{ color: theme.colors.ink, fontSize: 19, letterSpacing: "0.16em" }}>
          {title}
        </Mono>
        <Mono style={{ color: theme.colors.inkMute, fontSize: 15 }}>{detail}</Mono>
      </div>
    </div>
  );
};

/**
 * Acceptance Test 1 (Remotion):
 * 10s, animated type, animated SVG geometry, data-flow overlay and a
 * camera-like whip/zoom transition.
 */
export const TestScene: React.FC = () => {
  const frame = useCurrentFrame();

  const glyphProgress = interpolate(frame, [36, 132], [0, 1], {
    easing: Easing.out(Easing.cubic),
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const flowProgress = interpolate(frame, [132, 250], [0, 1], {
    easing: Easing.inOut(Easing.cubic),
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const glow = interpolate(frame, [132, 160, 250], [0, 0.5, 0.22], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const flash = interpolate(frame, [146, 151, 160], [0, 0.09, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const endCard = interpolate(frame, [240, 264], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const leadEnter = useEnter({ delay: 30, distance: 26 });
  const metaEnter = useEnter({ delay: 42, distance: 18 });
  const formulaEnter = useEnter({ delay: 118, distance: 14 });

  return (
    <Stage accent="cyan" seed="basics">
      <Camera
        keyframes={[
          { at: 0, scale: 1.08 },
          { at: 0.42, scale: 1.015 },
          { at: 0.49, scale: 1.03, x: -30, blur: 8 },
          { at: 0.55, scale: 1.005, x: 0, blur: 0 },
          { at: 0.8, scale: 1.02 },
          { at: 1, scale: 1.1 },
        ]}
      >
        <AbsoluteFill style={{ padding: VIDEO.safe }}>
          <div style={{ position: "absolute", left: VIDEO.safe, top: 92 }}>
            <Kicker>Environment test / Remotion</Kicker>
          </div>

          <div style={{ position: "absolute", left: VIDEO.safe, top: 146, width: 940 }}>
            <TitleLine delay={10}>PROVE WITHOUT</TitleLine>
            <TitleLine delay={18} color={theme.colors.cyan}>
              REVEALING
            </TitleLine>
          </div>

          <div
            style={{
              ...leadEnter.style,
              position: "absolute",
              left: VIDEO.safe,
              top: 352,
              width: 760,
            }}
          >
            <Lead>
              Animated type, drawn SVG geometry, travelling data packets and a
              camera move — rendered locally on this machine.
            </Lead>
          </div>

          <div style={{ position: "absolute", left: VIDEO.safe, top: 508 }}>
            <Rule width={86} />
          </div>

          <div
            style={{
              ...metaEnter.style,
              position: "absolute",
              left: VIDEO.safe,
              top: 542,
              display: "flex",
              gap: 20,
              alignItems: "center",
            }}
          >
            <Mono style={{ fontSize: 16, letterSpacing: "0.18em" }}>{VIDEO.width}×{VIDEO.height}</Mono>
            <span style={{ width: 4, height: 4, borderRadius: 4, background: theme.colors.inkMute }} />
            <Mono style={{ fontSize: 16, letterSpacing: "0.18em" }}>{VIDEO.fps} FPS</Mono>
            <span style={{ width: 4, height: 4, borderRadius: 4, background: theme.colors.inkMute }} />
            <Mono style={{ fontSize: 16, letterSpacing: "0.18em" }}>H.264 / AAC</Mono>
          </div>

          <div style={{ position: "absolute", left: 1150, top: 168 }}>
            <CipherGlyph progress={glyphProgress} frame={frame} size={440} />
          </div>

          <Panel
            label="public input"
            style={{ position: "absolute", left: VIDEO.safe, top: 620, width: 350 }}
          >
            <Mono style={{ color: theme.colors.ink, fontSize: 25 }}>x = 0x8f…c1</Mono>
            <Mono style={{ fontSize: 15, color: theme.colors.inkMute }}>state before</Mono>
          </Panel>

          <div style={{ ...formulaEnter.style, position: "absolute", left: VIDEO.safe, top: 762 }}>
            <Mono style={{ fontSize: 19, color: theme.colors.ink }}>verify(π, x) → true</Mono>
          </div>

          <div style={{ position: "absolute", left: 1150, top: 640 }}>
            <Label delay={70} title="WITNESS" detail="private input" />
          </div>
          <div style={{ position: "absolute", left: 1150, top: 706 }}>
            <Label delay={86} title="CIRCUIT" detail="constraint system" />
          </div>
          <div style={{ position: "absolute", left: 1150, top: 772 }}>
            <Label delay={102} title="VERIFIER" detail="stateless check" />
          </div>

          <Panel
            label="proof"
            accent={theme.colors.violet}
            style={{ position: "absolute", left: 1450, top: 790, width: 340 }}
          >
            <Mono style={{ color: theme.colors.ink, fontSize: 25 }}>π = (A, B, C)</Mono>
            <Mono style={{ fontSize: 15, color: theme.colors.inkMute }}>constant size</Mono>
          </Panel>

          <FlowLines
            progress={flowProgress}
            links={[
              {
                from: { x: 430, y: 672 },
                to: { x: 1150, y: 470 },
                controls: [
                  { x: 760, y: 672 },
                  { x: 900, y: 470 },
                ],
              },
              {
                from: { x: 1560, y: 610 },
                to: { x: 1500, y: 800 },
                controls: [
                  { x: 1660, y: 700 },
                  { x: 1610, y: 800 },
                ],
              },
            ]}
            color={theme.colors.cyan}
            showPaths
          />

          <div
            style={{
              position: "absolute",
              right: VIDEO.safe,
              top: 92,
              fontFamily: theme.fonts.mono,
              fontSize: 15,
              letterSpacing: "0.2em",
              color: theme.colors.inkMute,
            }}
          >
            FRAME {String(frame).padStart(4, "0")} / 0300
          </div>


          <div
            style={{
              position: "absolute",
              left: VIDEO.safe,
              right: VIDEO.safe,
              bottom: 150,
              opacity: 0.9,
            }}
          >
            <div style={{ position: "relative", height: 1, backgroundColor: theme.colors.line }}>
              {new Array(10).fill(0).map((_, index) => (
                <div
                  key={index}
                  style={{
                    position: "absolute",
                    left: `${(index / 9) * 100}%`,
                    top: -4,
                    width: 1,
                    height: 9,
                    backgroundColor: theme.colors.lineStrong,
                  }}
                />
              ))}
              <div
                style={{
                  position: "absolute",
                  left: `${Math.min(100, Math.max(0, (frame / 299) * 100))}%`,
                  top: -9,
                  width: 2,
                  height: 19,
                  backgroundColor: theme.colors.cyan,
                  boxShadow: theme.shadow.glow(theme.colors.cyan),
                }}
              />
            </div>
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                marginTop: 10,
                fontFamily: theme.fonts.mono,
                fontSize: 12,
                letterSpacing: "0.2em",
                color: theme.colors.inkMute,
              }}
            >
              <span>00:00</span>
              <span>TEST REEL / 10.00s</span>
              <span>00:10</span>
            </div>
          </div>
          <div
            style={{
              position: "absolute",
              left: VIDEO.safe,
              right: VIDEO.safe,
              bottom: 78,
              height: 1,
              background: `linear-gradient(90deg, ${theme.colors.lineStrong}, transparent)`,
            }}
          />

          <div
            style={{
              position: "absolute",
              left: VIDEO.safe,
              bottom: 44,
              fontFamily: theme.fonts.mono,
              fontSize: 14,
              letterSpacing: "0.22em",
              color: theme.colors.inkMute,
            }}
          >
            ZERO-KNOWLEDGE / TEST REEL
          </div>

          <AbsoluteFill
            style={{
              background: `radial-gradient(55% 50% at 68% 46%, ${theme.colors.cyan}1F 0%, transparent 70%)`,
              opacity: glow,
              mixBlendMode: "screen",
            }}
          />

          <AbsoluteFill
            style={{ backgroundColor: theme.colors.cyan, opacity: flash, mixBlendMode: "screen" }}
          />

          <AbsoluteFill
            style={{
              backgroundColor: "#04070D",
              opacity: endCard,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <AbsoluteFill
              style={{
                background: `radial-gradient(42% 38% at 50% 46%, ${theme.colors.cyan}1A 0%, transparent 70%)`,
              }}
            />
            <div style={{ textAlign: "center", transform: `translateY(${(1 - endCard) * 24}px)` }}>
              <Kicker>Environment verified</Kicker>
              <Display style={{ fontSize: 88, marginTop: 14 }}>PIPELINE READY</Display>
              <Mono style={{ marginTop: 20, letterSpacing: "0.2em", color: theme.colors.inkDim }}>
                REMOTION · THREE.JS · MANIM · FFMPEG
              </Mono>
            </div>
          </AbsoluteFill>
        </AbsoluteFill>
      </Camera>
    </Stage>
  );
};
