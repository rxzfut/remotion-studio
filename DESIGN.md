# DESIGN.md — Remotion Studio Visual Direction

## Look & feel
- **Style:** Clean motion graphics. Modern, confident, minimal.
- **Mood:** Warm, clear, and professional — not flashy, not generic.

## Motion
- Use smooth springs and eased motion (no harsh linear movement for UI/text).
- Prefer gentle entrances (fade + translate/scale), staggered reveals, and purposeful transitions.
- Stagger cards/lists so information lands in readable steps.
- Keep motion supportive: animate to clarify hierarchy, not to decorate.

## Typography & captions
- Readable phrase captions, not dense paragraphs.
- Short lines, strong hierarchy, generous spacing.
- Keep on-screen text minimal: one idea per beat.
- Ensure captions/text remain legible on mobile (large type, high contrast).

## Color
- Warm light backgrounds (`#F7F6F3` / off-white) with dark ink text (`#141414`).
- Use dark sections for contrast/emphasis when needed (`#111111`).
- One restrained accent color (YouTube red `#E63224`) for highlights, progress, and key actions.
- Avoid cluttered gradients/rainbow palettes; use color intentionally.

## Layout
- Generous padding and clean cards/surfaces.
- No cluttered text or overcrowded screens.
- 9:16 safe zones: keep text/captions clear of bottom 480px and right ~150px UI zone.
- Keep key visuals centered in the safe area.

## Audio
- TTS voiceover is primary (clear/full volume).
- CC0 SFX are secondary (quieter, subtle accents for transitions/actions).
- Audio should reinforce timing, not compete with narration.

## Vox explainer style (paper collage)

The videos are Vox-style paper-collage explainers: each beat is a collage "poster" built from
torn/scissor-cut paper edges, tape, halftone dots, newspaper clippings, paper-stencil
shapes, real paper drop-shadows, bold flat colors, printed cut-outs (NOT 3D, NOT CGI,
NOT photoreal), with headline text baked in.

- Torn edges: use clip-path polygons for panel cutouts.
- Tape strips for paper texture.
- Halftone + noise paper overlays.
- Cut-out words (CutWord) with rotation and drop shadows.
- Per-beat scenes (Hook, Idea, Script, Film&Edit, Package, CTA) with staggered/still motion.
- Captions above the bottom 480px and right ~150px safe zone.
- Audio: TTS voiceover (full volume) + CC0 SFX (quieter) synced via Remotion `<Audio>`.
