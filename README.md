# Remotion Studio

A polished Remotion workspace for crafting cinematic, programmatic videos with precision and style.

This repository is set up as a ready-to-build Remotion project, with manual GitHub Actions for preview prep and final 1080p renders.

## What’s inside

- **Remotion project** — a 30-second vertical (9:16, 1080×1920, 30 fps) motion-graphics video (`Main`) in [`src/`](src/), with light SFX in [`public/sfx/`](public/sfx/).
- **Preview & prep workflow** — generates prep assets and low-res preview stills on GitHub Actions.
- **Render workflow** — renders a final 1080p MP4 on GitHub Actions and uploads it as a downloadable artifact.
- **Creative direction skills** — local guidance for motion, sound, video rules, and cloud rendering in [`.claude/skills/`](.claude/skills/).

## Project structure

```text
.
├── .claude/skills/          # Motion, sound, video-rules, and coldframe skills
├── .github/workflows/       # Manual Actions for preview prep and rendering
├── src/
│   ├── Root.tsx             # Remotion composition registry
│   └── index.ts             # Remotion entry point
├── package.json
└── tsconfig.json
```

## Getting started

### 1. Install dependencies

```bash
npm install
```

### 2. Open the Remotion Studio

```bash
npx remotion studio
```

### 3. Render locally (optional)

```bash
npx remotion render Main out/video.mp4
```

> Note: the `npm run studio` / `npm run render` scripts in this workspace include an Android-specific `ESBUILD_BINARY_PATH`. On a standard desktop/CI environment, use the `npx remotion ...` commands above.

## GitHub Actions

Both workflows are manual (`workflow_dispatch`) and can be started from the GitHub app or browser: **Actions → select workflow → Run workflow**.

### Preview and Prep

Workflow: [`.github/workflows/preview-and-prep.yml`](.github/workflows/preview-and-prep.yml)

Prepares assets and renders 6 low-res preview stills (evenly spaced frames, scale 0.5), uploaded as downloadable artifacts.

**Modes:**

- **`tts-and-stock`** — generates an edge-tts voiceover (`tts_text`, `tts_voice`) and fetches CC0 SFX samples. If a `PEXELS_API_KEY` repository secret is set, it also downloads a stock footage sample.
- **`raw-video-prep`** — downloads a raw video from a GitHub Release (`release_tag`, optional `asset_name`), cuts silence with `auto-editor`, and saves a word-by-word transcript (`transcript.words.json` / `.tsv`) using `faster-whisper`.

**Artifacts:** preview stills (`preview-stills-<composition>`) and prep outputs (`prep-outputs-<mode>`).

### Render

Workflow: [`.github/workflows/render.yml`](.github/workflows/render.yml)

Renders the final 1080p H.264 MP4 with Remotion, verifies output with `ffprobe`, and uploads the video as a downloadable artifact.

**Inputs:** `composition` (default `Main`), optional `props` (JSON), and `output_name`.

**Artifact:** `remotion-render-<composition>`.

## Included skills

The repo includes local creative/rendering guidance in [`.claude/skills/`](.claude/skills/):

- [`video-rules`](.claude/skills/video-rules/SKILL.md) — story, pacing, format, and quality rules for product videos.
- [`motion-direction`](.claude/skills/motion-direction/SKILL.md) — cinematic motion, camera, transitions, and beat planning.
- [`sound-design`](.claude/skills/sound-design/SKILL.md) — music, SFX, timing, and loudness guidance.
- [`coldframe`](.claude/skills/coldframe/SKILL.md) — cloud rendering workflow for Remotion.

## Notes

- Preview with low-res stills before full renders.
- Keep media assets organized under `public/` as the project grows.
- For cloud renders, see the [`coldframe` skill](.claude/skills/coldframe/SKILL.md).
