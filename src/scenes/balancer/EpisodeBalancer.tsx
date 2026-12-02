import React from "react";
import { AbsoluteFill, Audio, interpolate, Sequence, staticFile, useCurrentFrame } from "remotion";
import { theme, VIDEO } from "../../theme";
import script from "../../content/episodes/balancer-v2/script.json";
import { ColdOpen } from "./ColdOpen";
import { Counter } from "./Counter";
import { Rule } from "./Rule";
import { Attack } from "./Attack";
import { Drain } from "./Drain";
import { RoundTrip } from "./RoundTrip";
import { Settle } from "./Settle";
import { Withdraw } from "./Withdraw";
import { Aftermath } from "./Aftermath";
import { Outro } from "./Outro";
import type { ShotCopy } from "./ui";

const SHOTS: Record<string, React.FC> = {
  "cold-open": ColdOpen,
  counter: Counter,
  rule: Rule,
  attack: Attack,
  drain: Drain,
  loop: RoundTrip,
  settle: Settle,
  withdraw: Withdraw,
  aftermath: Aftermath,
  outro: Outro,
};

const COPY = script.shots as unknown as ShotCopy[];

const shotById = (id: string): ShotCopy => {
  const found = COPY.find((shot) => shot.id === id);
  if (!found) throw new Error(`missing shot ${id}`);
  return found;
};

const loopStart = shotById("loop").from;
const settleStart = shotById("settle").from;
const withdrawStart = shotById("withdraw").from;

/** One coin per four rounds of the round-trip. */
const COIN_AT = [200, 265, 330, 395, 460, 525, 590, 650].map((local) => loopStart + local);

/** Bulk coin movement: profit lands, then the actual withdrawal. */
const SHOWER_AT = [settleStart + 340, withdrawStart + 210];

const TOTAL = script.totalFrames;
const BGM_LEN = 5460; // 182s, the length of the supplied bed
const XFADE_AT = 5160;

const bedGain = (frame: number, start: number, stop: number): number => {
  const fadeIn = interpolate(frame, [start, start + 45], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const fadeOut = interpolate(frame, [stop - 46, stop - 4], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  return 0.34 * fadeIn * fadeOut;
};

/** The bed hands over to its second pass between 170s and 171.33s. */
const xfade = (frame: number): number =>
  Math.min(1, Math.max(0, (frame - (XFADE_AT - 4)) / 48));

/** Equal-power hand-over keeps the bed at constant loudness. */
const bedA = (frame: number): number =>
  bedGain(frame, 0, BGM_LEN) * Math.cos((xfade(frame) * Math.PI) / 2);

const bedB = (frame: number): number =>
  0.34 * Math.sin((xfade(frame) * Math.PI) / 2);

const duck = (frame: number): number =>
  SHOWER_AT.reduce((gain, at) => {
    const distance = Math.abs(frame - at);
    return Math.min(
      gain,
      interpolate(distance, [0, 16], [0.45, 1], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      }),
    );
  }, 1);

const ProgressRail: React.FC = () => {
  const frame = useCurrentFrame();
  const progress = Math.min(1, frame / TOTAL);

  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 2, zIndex: 60 }}>
      <div style={{ position: "absolute", inset: 0, background: "rgba(255,255,255,0.05)" }} />
      <div
        style={{
          position: "absolute",
          left: 0,
          top: 0,
          bottom: 0,
          width: `${progress * 100}%`,
          background: `linear-gradient(90deg, ${theme.colors.cyan}, ${theme.colors.round})`,
          boxShadow: `0 0 12px ${theme.colors.cyan}66`,
        }}
      />
      {COPY.slice(1).map((shot) => (
        <div
          key={shot.id}
          style={{
            position: "absolute",
            left: `${(shot.from / TOTAL) * 100}%`,
            top: 0,
            width: 1,
            height: 7,
            background: "rgba(255,255,255,0.3)",
          }}
        />
      ))}
    </div>
  );
};

/**
 * Episode — Balancer V2.
 * 3:43, ten chapters, one claim per shot.
 */
export const EpisodeBalancer: React.FC = () => {
  return (
    <AbsoluteFill style={{ backgroundColor: theme.colors.bg }}>
      {COPY.map((shot) => {
        const Component = SHOTS[shot.id];
        if (!Component) return null;
        return (
          <Sequence
            key={shot.id}
            from={shot.from}
            durationInFrames={shot.durationInFrames}
            name={`${shot.chapter} · ${shot.kicker}`}
          >
            <Component />
          </Sequence>
        );
      })}

      {/* music bed, crossfaded at 170s so the loop is inaudible */}
      <Audio
        src={staticFile("audio/balancer/bgm.mp3")}
        volume={(frame) => bedA(frame) * duck(frame)}
      />
      <Sequence from={XFADE_AT} durationInFrames={TOTAL - XFADE_AT} layout="none" name="bgm:second-pass">
        <Audio
          src={staticFile("audio/balancer/bgm.mp3")}
          volume={(frame) => bedB(frame + XFADE_AT) * duck(frame + XFADE_AT)}
          startFrom={0}
        />
      </Sequence>

      {COIN_AT.map((at, index) => (
        <Sequence key={`coin-${at}`} from={at} durationInFrames={80} layout="none" name={`sfx:coin-${index + 1}`}>
          <Audio src={staticFile("audio/balancer/coin.mp3")} volume={0.7} />
        </Sequence>
      ))}

      {SHOWER_AT.map((at, index) => (
        <Sequence key={`shower-${at}`} from={at} durationInFrames={130} layout="none" name={`sfx:shower-${index + 1}`}>
          <Audio src={staticFile("audio/balancer/shower.mp3")} volume={index === 1 ? 1.8 : 1.05} />
        </Sequence>
      ))}

      <ProgressRail />
    </AbsoluteFill>
  );
};

export const BALANCER_V2 = {
  id: "Episode-Balancer-V2",
  durationInFrames: TOTAL,
  fps: VIDEO.fps,
  width: VIDEO.width,
  height: VIDEO.height,
};
