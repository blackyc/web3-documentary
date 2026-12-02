# Architecture

Four engines, one timeline. Each tool does the thing it is best at, and the
seams between them are files and data — never shared runtime state.

```
 research/            scripts/               storyboards/
 (sources, notes)     (narration, SRT)       (beat sheets)
        \                  |                     /
         \                 v                    /
          +----> src/content/episodes/<slug>/script.json
                             |
              +--------------+---------------+
              |                              |
              v                              v
   ┌─────────────────────┐        ┌─────────────────────┐
   │ Remotion (React/TS) │        │ Manim (Python)      │
   │ main timeline,      │        │ math/crypto visuals │
   │ type, SVG, audio,   │        │ → MP4 (transparent  │
   │ captions, 3D        │        │   or dark bg)       │
   └──────────┬──────────┘        └──────────┬──────────┘
              |   @remotion/three             |
              v                               v
   ┌─────────────────────┐        ┌─────────────────────┐
   │ Chrome Headless +   │        │ FFmpeg              │
   │ WebGL (ANGLE)       │        │ mux · concat · QA   │
   └──────────┬──────────┘        └──────────┬──────────┘
              \                              /
               +------------ MP4 ------------+
                              |
                     output/ + reports/
```

## Responsibilities

### Remotion — the spine

Owns the composition: sequence order, frame ranges, typography, transitions,
audio mix, burned-in captions, and the 3D canvas.

- Every scene is a React component driven by `useCurrentFrame()`.
- `src/Root.tsx` is the only registry; composition ids are alphanumeric.
- Rendering is deterministic: no wall clock, no unseeded randomness, no CSS
  animations. The same frame always produces the same pixels.
- Assets resolve through `staticFile()` from `public/`.

### Manim — mathematics

Used when the visual *is* the math: function plots, transformations, modular
arithmetic, circuit diagrams with labels, anything where a coordinate system
and LaTeX matter more than layout.

- Runs in `manim/.venv`, completely independent of `node_modules`.
- Exports MP4 at the same resolution/fps as the Remotion timeline
  (1920×1080, 30 fps) so it can be placed without rescaling.
- Integration point: import the rendered file with `<OffthreadVideo>` /
  `<Video>` inside a `Sequence`, or keep it as a standalone segment and
  concatenate with FFmpeg.
- Manim does not know about the documentary; it receives numbers and returns
  pixels.

### Three.js — optional depth

Used for node networks, rotating objects, spatial metaphors. Loaded through
`@remotion/three`'s `<ThreeCanvas>`, so it participates in Remotion's frame
loop instead of running its own.

- Animation is computed from `useCurrentFrame()`; `useFrame` is forbidden
  because it advances with real time and breaks parallel rendering.
- WebGL runs in Chrome Headless with ANGLE (`Config.setChromiumOpenGlRenderer`).
- Keep scenes cheap: the sphere network is ~92 nodes / ~500 edges, one draw
  call per primitive type.

### FFmpeg — glue and verification

Never used for creative editing, always for mechanical work:

- mux video + audio (`-c:v copy -c:a aac`),
- concatenate segments,
- extract representative frames for review,
- probe streams, durations, fps,
- measure frame luminance for blank-frame detection.

## Data flow

1. `research/` holds sources; `storyboards/` holds beat sheets.
2. A script becomes `src/content/episodes/<slug>/script.json`
   (`DocumentaryScript` in `src/content/types.ts`): scene order, frame ranges,
   narration, sources.
3. Scenes read timing/copy from that data; visuals live in React.
4. Voiceover lands in `public/audio/`, SRT in `public/subtitles/`.
5. `scripts/render.mjs` renders and immediately probes the output.
6. `scripts/qa.mjs` checks resolution/fps/duration/audio/blank frames and
   writes `reports/qa-*.md`.
7. Frames land in `preview/frames/<scene>/` for human or VLM review.

## Boundaries that keep it maintainable

| Boundary | Rule |
| --- | --- |
| Content ↔ visuals | narration/timing in JSON, layout/motion in TSX |
| Remotion ↔ Manim | file hand-off (MP4), no shared code |
| Remotion ↔ three | `ThreeCanvas`, frame-driven props only |
| App ↔ assets | `public/` + `staticFile()`, no remote URLs |
| Render ↔ verification | every render is probed; a render is not "done" until QA passes |

## Version policy

- All `@remotion/*` packages share one exact version (`4.0.545`). Mixing
  versions is the most common source of renderer crashes.
- React 19.3.1 is what the template pins; `@react-three/fiber` 9.x requires
  React 19.
- Node 22 LTS satisfies Remotion's engine range.
- Python dependencies live only in `manim/.venv`; no global installs.

## Failure modes and where they surface

| Failure | Surfaces as | Guard |
| --- | --- | --- |
| Font not in `public/` | 404 + `delayRender` timeout | fonts copied, `loadFont` awaited |
| WebGL unavailable | blank 3D area, render still "succeeds" | QA luminance + frame review |
| SRT fetch fails | render hangs then throws | `useSrt` uses `delayRender` / `cancelRender` |
| Audio path typo | silent MP4 | `qa --require-audio`, `audio:duration` |
| Version drift | bundler/renderer mismatch | exact pins in `package.json` |
| Frame-dependent on time | flicker between runs | lint review: no `Date.now`, no `useFrame` |
