import React from "react";
import { Composition, Folder } from "remotion";
import { AudioSubtitleScene } from "./scenes/AudioSubtitleScene";
import { TestScene } from "./scenes/TestScene";
import { ThreeTestScene } from "./scenes/ThreeTestScene";
import { BTC_QUANTUM, EpisodeBtcQuantum } from "./scenes/EpisodeBtcQuantum";
import { BALANCER_V2, EpisodeBalancer } from "./scenes/balancer/EpisodeBalancer";
import { VIDEO } from "./theme";
import "./fonts";

/**
 * Composition registry.
 *
 * `Test*` compositions are the environment's smoke tests. Real episodes get
 * their own folder (`Episode/<slug>/...`) so they never mix with the tests.
 */
export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Folder name="Episode">
        <Composition
          id={BTC_QUANTUM.id}
          component={EpisodeBtcQuantum}
          durationInFrames={BTC_QUANTUM.durationInFrames}
          fps={BTC_QUANTUM.fps}
          width={BTC_QUANTUM.width}
          height={BTC_QUANTUM.height}
        />
        <Composition
          id={BALANCER_V2.id}
          component={EpisodeBalancer}
          durationInFrames={BALANCER_V2.durationInFrames}
          fps={BALANCER_V2.fps}
          width={BALANCER_V2.width}
          height={BALANCER_V2.height}
        />
      </Folder>
      <Folder name="Test">
        <Composition
          id="TestBasics"
          component={TestScene}
          durationInFrames={300}
          fps={VIDEO.fps}
          width={VIDEO.width}
          height={VIDEO.height}
        />
        <Composition
          id="TestThree"
          component={ThreeTestScene}
          durationInFrames={240}
          fps={VIDEO.fps}
          width={VIDEO.width}
          height={VIDEO.height}
        />
        <Composition
          id="TestAudioSubtitles"
          component={AudioSubtitleScene}
          durationInFrames={420}
          fps={VIDEO.fps}
          width={VIDEO.width}
          height={VIDEO.height}
        />
      </Folder>
    </>
  );
};
