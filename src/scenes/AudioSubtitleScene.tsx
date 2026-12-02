import React from "react";
import {
  AbsoluteFill,
  interpolate,
  random,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { useEnter } from "../animations/use-enter";
import { AudioBed } from "../audio/AudioBed";
import { useSrt } from "../audio/use-srt";
import { Subtitles } from "../components/Subtitles";
import { Panel } from "../components/Panel";
import { Stage } from "../components/Stage";
import { Display, Kicker, Mono } from "../components/Type";
import { theme, VIDEO } from "../theme";

const BAR_COUNT = 84;

const Waveform: React.FC<{ seed: string; level: number }> = ({ seed, level }) => {
  const frame = useCurrentFrame();

  return (
    <div style={{ display: "flex", alignItems: "center", gap: 3, height: 44, flex: 1 }}>
      {new Array(BAR_COUNT).fill(0).map((_, index) => {
        const base = random(`${seed}-${index}`) * 0.6 + 0.4;
        const wobble = Math.sin(frame * 0.18 + index * 0.7) * 0.5 + 0.5;
        const height = Math.max(3, base * wobble * 44 * level);

        return (
          <div
            key={index}
            style={{
              flex: 1,
              minWidth: 2,
              height,
              borderRadius: 2,
              backgroundColor: theme.colors.cyan,
              opacity: 0.35 + wobble * 0.5,
            }}
          />
        );
      })}
    </div>
  );
};

const TrackRow: React.FC<{
  name: string;
  detail: string;
  level: number;
  seed: string;
  accent: string;
}> = ({ name, detail, level, seed, accent }) => (
  <div style={{ display: "flex", alignItems: "center", gap: 22 }}>
    <div style={{ width: 210 }}>
      <Mono style={{ color: accent, fontSize: 18, letterSpacing: "0.16em" }}>{name}</Mono>
      <Mono style={{ color: theme.colors.inkMute, fontSize: 14 }}>{detail}</Mono>
    </div>
    <Waveform seed={seed} level={level} />
    <Mono
      style={{
        color: theme.colors.inkDim,
        fontSize: 15,
        width: 78,
        textAlign: "right",
        whiteSpace: "nowrap",
      }}
    >
      {(20 * Math.log10(Math.max(level, 0.001))).toFixed(1)} dB
    </Mono>
  </div>
);

/**
 * Acceptance support scene: independent audio tracks, fades, SRT subtitles
 * and subtitle timing all working together.
 */
export const AudioSubtitleScene: React.FC = () => {
  const frame = useCurrentFrame();
  const captions = useSrt(staticFile("subtitles/test.srt"));
  const { durationInFrames } = useVideoConfig();

  const voLevel = 0.9 * (0.35 + 0.35 * Math.abs(Math.sin(frame * 0.09)));
  const musicLevel = 0.22 * (0.6 + 0.2 * Math.sin(frame * 0.03));
  const sfxLevel = frame > 140 && frame < 190 ? 0.7 : 0.04;

  const titleEnter = useEnter({ delay: 6, distance: 28 });
  const panelEnter = useEnter({ delay: 20, distance: 30 });

  const fadeOut = interpolate(frame, [durationInFrames - 24, durationInFrames], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <Stage accent="cyan" seed="audio">
      <AudioBed
        tracks={[
          { src: "audio/voiceover-test.wav", from: 18, volume: 0.95, fadeInFrames: 6, fadeOutFrames: 14 },
          { src: "audio/bgm-test.wav", from: 0, volume: 0.16, fadeInFrames: 45, fadeOutFrames: 60, loop: true },
          { src: "audio/sfx-whoosh.wav", from: 146, volume: 0.5, fadeInFrames: 2, fadeOutFrames: 12 },
        ]}
      />

      <AbsoluteFill style={{ opacity: fadeOut }}>
        <div style={{ position: "absolute", left: VIDEO.safe, top: 110 }}>
          <Kicker>Audio pipeline / SRT</Kicker>
        </div>

        <div style={{ ...titleEnter.style, position: "absolute", left: VIDEO.safe, top: 166 }}>
          <Display style={{ fontSize: 104 }}>
            THREE TRACKS,
            <br />
            <span style={{ color: theme.colors.cyan }}>ONE MIX</span>
          </Display>
        </div>

        <div style={{ ...panelEnter.style, position: "absolute", left: VIDEO.safe, top: 470, width: 1060 }}>
          <Panel label="audio bed" padding={30}>
            <div style={{ display: "flex", flexDirection: "column", gap: 22 }}>
              <TrackRow name="VOICE" detail="narration.wav" level={voLevel} seed="vo" accent={theme.colors.cyan} />
              <TrackRow name="MUSIC" detail="bed.wav · loop" level={musicLevel} seed="bgm" accent={theme.colors.violet} />
              <TrackRow name="SFX" detail="whoosh.wav" level={sfxLevel} seed="sfx" accent={theme.colors.amber} />
            </div>
          </Panel>
        </div>

        <div
          style={{
            position: "absolute",
            right: VIDEO.safe,
            top: 500,
            width: 520,
            textAlign: "right",
          }}
        >
          <Mono style={{ fontSize: 14, letterSpacing: "0.22em", color: theme.colors.inkMute }}>
            SRT · PARSED AT RENDER TIME
          </Mono>
          <Mono style={{ fontSize: 20, color: theme.colors.inkDim, marginTop: 12 }}>
            {captions.length} cues loaded
          </Mono>
          <Mono style={{ fontSize: 14, color: theme.colors.inkMute, marginTop: 30 }}>
            volume() · fade in/out · independent sequences
          </Mono>
        </div>

        <Subtitles
          captions={captions}
          highlight={["proof", "witness", "verifier", "zero-knowledge"]}
        />
      </AbsoluteFill>
    </Stage>
  );
};
