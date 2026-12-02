# Agent workflow

This document is the operating loop for an AI coding agent working in this
repo. It assumes the agent can read/write files and run shell commands in the
project directory — verify that before starting (see *Capability check*).

## Capability check

The environment installs Remotion's Agent Skills into `.agents/skills/`
(linked from `.claude/skills`). Skills are **guidance, not permissions**. They
teach the agent Remotion idioms; they do not grant filesystem or terminal
access. Confirm:

```bash
node --version && npm --version           # toolchain reachable
npm run compositions                      # project bundles
node scripts/inspect-video.mjs --help 2>&1 | head -1
```

If any of those fail, fix the environment before writing scenes.

## The loop

```
research → script.json → storyboard → scene code → still → clip → QA → review
   ↑                                                              |
   +------------------------ feedback ----------------------------+
```

### 0. Frame the episode

1. Collect sources into `research/<slug>.md` (claim → source → date).
2. Write the logline and the scene list into
   `storyboards/<slug>.md` (beat, visual idea, narration).
3. Encode it as `src/content/episodes/<slug>/script.json` matching
   `DocumentaryScript`.

Do not write JSX before the scene list exists. Visual decisions made before the
argument is clear get thrown away.

### 1. Build one scene

1. Create `src/scenes/<Name>.tsx`; copy the structure of `TestScene`.
2. Register it in `src/Root.tsx` with explicit duration.
3. Iterate with stills — not full renders:

```bash
npx remotion still <Id> preview/s-<n>.png --frame=<n>
```

4. Look at the still. Fix collisions, clipping, contrast, empty areas.
5. When the layout holds at 3 timestamps, render a slice:

```bash
npm run render -- <Id> --frames 0-90 --out preview/<name>-slice.mp4
```

### 2. Add narration and captions

1. Voiceover into `public/audio/` (WAV/MP3).
2. Measure it: `npm run audio:duration -- public/audio/<file>.wav`.
3. Generate/shift the SRT to match the voice start offset.
4. Wire `<AudioBed>` at composition level and `<Subtitles>` inside the scene.
5. Re-render and confirm the cue appears at the right frame.

### 3. Render the scene

```bash
npm run render -- <Id> --out output/<slug>-<scene>.mp4
```

`render.mjs` fails if the file cannot be probed. Never report success from the
CLI's exit code alone.

### 4. Verify

```bash
npm run qa -- output/<file>.mp4 --expect <seconds> --require-audio --name <id>
npm run frames -- output/<file>.mp4 --count 6
```

Open the frames. Checklist:

- text is legible at 1080p (view at 100 %),
- nothing clipped by the safe area,
- no frame is empty or fully black,
- motion has an arc (enter → hold → exit), not a hard pop,
- subtitles don't cover the subject,
- audio isn't clipped or silent.

If a frame fails, fix the scene and re-run from step 1. Do not "fix in post".

### 5. Assemble

For multi-scene episodes either:

- keep one composition with `<Sequence>` per scene (preferred: single render,
  consistent audio), or
- render segments and concatenate:

```bash
ffmpeg -f concat -safe 0 -i list.txt -c copy output/episode.mp4
```

Then run `qa` on the assembled file with the total expected duration.

## Diagnosing failures

| Signal | First check |
| --- | --- |
| `delayRender` timeout | `staticFile()` path exists in `public/`, network fetch not used |
| Render crashes at frame N | scene at N: `npx remotion still <Id> x.png --frame=N` |
| Black 3D area | ANGLE config, `flat` on canvas, camera near/far planes |
| Audio missing | file path, `Sequence` wrapping, `qa --require-audio` |
| Duration off by seconds | `durationInFrames` vs `fps`; `--frames` slice left in the command |
| Colors wrong | tone mapping (`flat`), theme tokens, `style.color: undefined` |
| Font fallback | file present in `public/fonts`, `loadFont` called before render |

Read the *first* error, not the last. Remotion wraps renderer errors and the
root cause is usually the innermost message.

## Extending QA with a vision model

`scripts/qa.mjs` is intentionally mechanical. To add visual judgement, consume
`preview/frames/<scene>/*.png` and ask a VLM:

- "Is any text clipped or overlapping?"
- "Does this frame look like a slide deck or a composed shot?"
- "Rate contrast of the caption against the background."

Keep the mechanical checks as the gate; the VLM is advisory. A green
`qa-*.md` never means "looks good" — it means "the file is valid".

## Rules the agent must not break

1. No content production without a script entry.
2. No paid services, no uploads, no telemetry.
3. No global installs; Python stays in `manim/.venv`.
4. No deletion of `output/`, `reports/`, `research/` history — append instead.
5. No claiming success from logs without probing the artifact.
6. No `useFrame`, `Date.now()`, `Math.random()` in scenes.

## Hand-off format

When reporting progress, state:

- composition id and file path,
- duration / resolution / fps / audio from `inspect`,
- QA result with the report path,
- what was visually checked (which frames) and what still looks wrong.

That is the minimum another agent or a human needs to continue.
