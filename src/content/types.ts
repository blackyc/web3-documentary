/**
 * Content model — the boundary between research/writing and visuals.
 *
 * Scripts and storyboards live as JSON in `src/content/episodes/<slug>/`.
 * Scenes must never hard-code narration: they receive timing and copy from
 * these structures so a script edit does not require touching React code.
 */

export type SceneBeat = {
  /** Composition frame where the beat starts. */
  from: number;
  durationInFrames: number;
  /** Narration line spoken here (drives TTS + SRT). */
  narration?: string;
  /** Visual intent, e.g. "witness -> circuit -> verifier flow". */
  visual?: string;
};

export type SceneSpec = {
  id: string;
  /** Registered Remotion composition id, e.g. `Episode/Tornado/01-Intro`. */
  compositionId?: string;
  title: string;
  durationInFrames: number;
  beats: SceneBeat[];
  /** Manim scene class when this scene is produced by Manim instead of React. */
  manimScene?: string;
  notes?: string;
};

export type DocumentaryScript = {
  slug: string;
  title: string;
  /** One-line logline used in the opening card. */
  logline: string;
  fps: number;
  width: number;
  height: number;
  /** Ordered scene list; total duration is the sum. */
  scenes: SceneSpec[];
  sources: { title: string; url: string; note?: string }[];
  status: "draft" | "script-locked" | "in-production" | "rendered";
};
