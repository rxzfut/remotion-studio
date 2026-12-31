# AGENTS.md — Remotion Studio (rxzfut/remotion-studio)

## Trigger word: `REVIDEO`

When the user says **`REVIDEO`** (or "revideo"), treat it as a full video task with this exact workflow:

1. **Read first:** `AGENTS.md`, `DESIGN.md`, and `video-config.json`.
2. **Plan the video:** write the script/captions and scene plan (timed to the composition duration/fps).
3. **Build/update code:** edit `src/` (composition/components) and `public/` assets as needed.
   - Use Remotion `<Audio>` for TTS voiceover (full/clear volume) and quieter CC0 SFX from `public/sfx/`.
   - Keep 9:16 text/captions clear of the bottom 480px and right ~150px UI zone.
   - Follow `DESIGN.md` (clean motion graphics, smooth springs/easing, staggered cards, readable phrase captions, warm/dark contrast, restrained accent color, no cluttered text).
4. **Update config:** set `video-config.json` (`mode`, `composition`, `tts_text`, `tts_voice`, `release_tag`, `asset_name`, `output_name`, `render_final`).
5. **Quality gate:** run `node node_modules/typescript/bin/tsc --noEmit` and fix errors before pushing.
6. **Ship:** commit and push to `main` (push to `src/**`, `public/**`, or `video-config.json` triggers the Video Pipeline automatically).
7. **Verify:** wait for the GitHub Actions run to finish; if it fails, read logs, fix, push, and wait again.
8. **Report:** reply only with the finished run link and a brief summary (skip long technical breakdowns unless something breaks).

## Defaults
- Repo: `rxzfut/remotion-studio` (local clone: `remotion/`).
- Main workflow: `.github/workflows/video-pipeline.yml` (auto on push + manual `workflow_dispatch` backup).
- Manual backups: `.github/workflows/preview-and-prep.yml`, `.github/workflows/render.yml`.
- TTS default: `en-US-AriaNeural` (edge-tts), mode `tts-and-stock`, `render_final: true`.

## RAW FOOTAGE PERCEPTION PASS (mandatory before editing raw footage)

When editing raw footage (e.g. M1 / `public/m1-source.mp4` / any raw release asset):
1. Run `python3 scripts/analyze_source.py <video>` (raw-video-prep mode) to produce:
   - `data/source-analysis.json`
   - `data/waveform-timeline.txt`
   - `data/contact-sheet.jpg`
2. BEFORE choosing anything, read `data/source-analysis.json` and `data/waveform-timeline.txt` FIRST.
3. If the current model supports image vision: open/inspect `data/contact-sheet.jpg`.
   If NOT: state plainly "used telemetry only (no image vision)".
4. Derive from the report, honoring any vibe hint in the prompt:
   - Style Pack (`vox-editorial` / `dark-cinema` / `creator-punchy`)
   - Music choice (skip extra music bed if source already has music)
   - Caption color/placement (avoid face boxes and 9:16/16:9 UI safe zones)
   - Transition timing (snap to detected cuts/audio peaks)
   - Effect intensity (from motion/energy report)
5. Before pushing, include a 3-line summary: **"What I detected → What I chose"** (3 lines).

## Audio quality rule (do not repeat)
- Never generate synthetic droning frequency-tone "music". Use proper CC0/licensed background music files in `public/music/` (or a user-provided track), ducked under narration.
- Use proper CC0 SFX at subtle levels; keep voiceover clear/full volume.
- Do not apply aggressive whole-mix loudnorm that pumps/ducks the voice.
