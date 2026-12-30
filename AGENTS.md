# AGENTS.md — Remotion Studio (rxzfut/remotion-studio)

## Before every video task
- Read `AGENTS.md` and `DESIGN.md` before making changes.
- Read `video-config.json` to understand the current video mode, composition, narration, and output settings.

## Video production rules
- **Voiceover + SFX sync:** Use Remotion's `<Audio>` component for narration and sound effects. Keep TTS voiceover at full/clear volume; keep CC0 SFX (from `public/sfx/`) quieter so they support, not overpower, the narration.
- **9:16 safe zones:** On vertical (1080×1920) videos, keep text and captions clear of the bottom 480px and the right ~150px UI zone. Place important copy and captions in the safe area.
- **Design:** Follow `DESIGN.md` (clean motion graphics, smooth springs/easing, staggered cards, readable phrase captions, warm/dark contrast, restrained accent color, no cluttered text).
- **Composition source of truth:** `src/Root.tsx` registers compositions; `video-config.json` controls workflow inputs/defaults.

## Quality gate
- Run TypeScript check before pushing: `node node_modules/typescript/bin/tsc --noEmit` (or `npx tsc --noEmit`).
- Do not push broken TypeScript.

## Delivery workflow (one-prompt)
1. Update the Remotion code/assets as needed.
2. Update `video-config.json` (`mode`, `composition`, `tts_text`, `tts_voice`, `release_tag`, `asset_name`, `output_name`, `render_final`).
3. Commit and push to `main` (changes to `src/`, `public/`, or `video-config.json` trigger the automatic pipeline).
4. Wait for the GitHub Actions run to finish.
5. If it fails: read the failed logs, fix the issue, push, and re-run/wait again.
6. Reply only with the finished run link and a brief summary. Skip long technical breakdowns unless something breaks.
