# AGENTS.md — working rules for the coding agent

This project produces technical documentaries. You (the agent) own the whole
pipeline: research notes → script → storyboard → scene code → render → QA.
These rules exist so the output stays deterministic, reviewable and editable.

## 1. Stack map

| Layer | Tool | Lives in |
| --- | --- | --- |
| Video engine, timeline, audio, captions | Remotion 4 + React 19 + TS | `src/` |
| Math / crypto animation | Manim CE (its own venv) | `manim/scenes/` |
| 3D | Three.js + @react-three/fiber + @remotion/three | `src/three/` |
| Muxing, frame extraction, inspection | FFmpeg / ffprobe | `scripts/` |
| Script + storyboard data | JSON per episode | `src/content/episodes/` |

Never introduce a new renderer or a paid API without being asked.

## 2. Hard rules

1. **Frame-driven only.** Animation must derive from `useCurrentFrame()`.
   No `Date.now()`, `Math.random()` (use `random(seed)`), no `useFrame` in R3F,
   no CSS transitions/keyframes, no GSAP playback. `useGsapTimeline()` seeks,
   it never plays.
2. **Assets through `staticFile()`.** Files live in `public/`. Fonts are local
   (`public/fonts`); never fetch from Google Fonts at render time.
3. **Import the theme.** Colors, type scale, spacing come from `src/theme.ts`.
   A scene with hard-coded hex values is a bug.
4. **1280-safe layout.** 1920×1080, keep text inside `VIDEO.safe` (92 px) and
   clear of the bottom 150 px if subtitles are on.
5. **Content is data, not JSX.** Narration and beat timing belong in
   `src/content/episodes/<slug>/script.json` (`DocumentaryScript`).
6. **One scene per file.** `src/scenes/<Name>.tsx`, registered in `src/Root.tsx`.
7. **Small renders first.** Verify a scene with a still or a 30-frame slice
   before rendering the full composition.

## 3. Create a new video (episode)

1. `src/content/episodes/<slug>/script.json` — copy the shape of
   `src/content/types.ts`. Fill `scenes[]` with `from` / `durationInFrames`
   and `narration`.
2. Create one component per scene in `src/scenes/`.
3. Register each in `src/Root.tsx` inside a `<Folder name="<slug>">` with
   explicit `durationInFrames`, `fps={30}`, `width/height={VIDEO.*}`.
4. If the episode has voiceover, synthesise or drop WAV/MP3 into
   `public/audio/` and add it via `<AudioBed tracks={[...]} />`.
5. Subtitles: put the SRT in `public/subtitles/`, read it with `useSrt()`,
   render with `<Subtitles captions={...} />`.
6. Render the full timeline with `npm run render -- <CompositionId> --out output/<slug>.mp4`.

## 4. Create a new scene

1. Copy an existing scene (`src/scenes/TestScene.tsx` is the reference).
2. Compose from: `<Stage>` → `<Camera>` → layout → overlays.
3. Build text with `<Kicker> / <Display> / <Lead> / <Mono>`; cards with
   `<Panel>`.
4. Animate entrances with `useEnter({delay, direction})`; stagger via
   `staggerDelay(i)`.
5. For diagrams: `<CipherGlyph>`, `<FlowLines>`, and plain SVG using
   `pathLength={1}` + `strokeDashoffset`.
6. Register the composition; check it with
   `npx remotion still <Id> preview/s.png --frame=<n>`.

## 5. Reuse inventory

| Component | Use for |
| --- | --- |
| `Stage` | background wash, grid, particles, vignette, grain |
| `Camera` | dolly/truck/dutch/defocus moves from keyframes |
| `Display/Headline/Lead/Mono/Kicker/Rule` | typography scale |
| `Panel` | glass HUD card with corner ticks |
| `CipherGlyph` | hexagon + keyhole crypto seal (draw-on) |
| `FlowLines` | curved links + travelling data packets |
| `Subtitles` | SRT-driven burned-in captions |
| `AudioBed` | independent tracks, per-track gain/fades |
| `NodeNetworkScene3D` | rotating node sphere (WebGL) |
| `useEnter`, `useGsapTimeline`, `cubicAt/pathFrom` | motion helpers |

If a new visual repeats twice, promote it into `src/components/`.

## 6. Preview

```bash
npm run studio                       # full Studio at :3000
npx remotion still TestBasics preview/s.png --frame=190   # one frame
npm run render -- TestBasics --frames 150-209 --out preview/slice.mp4
```

Prefer stills while iterating on layout — they render in seconds.

## 7. Render

```bash
npm run render:basics        # 10s reference render
npm run render -- <Id> --out output/<name>.mp4
npm run render -- <Id> --frames 0-89 --out preview/part1.mp4
```

`scripts/render.mjs` probes the result and writes `reports/render-<id>.json`.
A render only counts as successful if that probe passes.

## 8. Inspect the result

```bash
npm run inspect -- output/x.mp4          # duration, fps, codecs, streams
npm run frames -- output/x.mp4 --count 6 # preview/frames/x/*.png
npm run qa -- output/x.mp4 --expect 10 --require-audio --name x
```

Open the extracted frames. Check: text legible, nothing clipped, no empty
frames, motion arcs make sense. QA passing only proves the file is valid —
**never claim visual quality from a green QA run.**

## 9. Troubleshooting

| Symptom | Cause | Fix |
| --- | --- | --- |
| `Composition id can only contain…` | `/` in id | use `Folder` + plain id |
| Font 404 | font not copied to `public/fonts` | copy from `assets/fonts`, `staticFile("fonts/…")` |
| Text renders black | `style.color: undefined` overriding default | omit the key, don't pass `undefined` |
| WebGL/three blank | ANGLE not used | keep `Config.setChromiumOpenGlRenderer("angle")`; add `flat` to canvas |
| `delayRender` timeout | SRT/asset fetch failed | check `staticFile` path, `Config.setDelayRenderTimeoutInMilliseconds` |
| Audio missing | `<Audio>` outside a `Sequence` or wrong path | use `AudioBed`, verify with `npm run audio:duration` |
| Subtitle offset | SRT times are absolute, voice starts later | shift SRT by the voiceover offset |
| Manim `latex` not found | LaTeX not installed | see `docs/development-guide.md` (LaTeX section) |

## 10. Content vs visuals

- Script JSON owns: slug, scene order, frame ranges, narration, sources.
- React owns: layout, motion, color, timing curves.
- Never bake a sentence into a scene component if it will be narrated —
  read it from the script so a copy edit does not touch JSX.
- Keep research in `research/`, storyboards in `storyboards/`, both plain
  Markdown/JSON so they diff cleanly.

## 11. Definition of done (per scene)

- [ ] `npx tsc --noEmit` clean
- [ ] still rendered and visually inspected at 2+ timestamps
- [ ] full scene rendered to MP4
- [ ] `npm run qa` PASS with expected duration/fps/resolution
- [ ] audio present when the scene has narration
- [ ] frames archived under `preview/frames/<scene>/`
- [ ] report row added to `reports/`
