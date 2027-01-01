import React from "react";
import { Audio, Sequence, interpolate, staticFile, useCurrentFrame } from "remotion";

type SfxCue = { frame: number; src: string; volume?: number; duration?: number };

/**
 * Voiceover: constant full volume (volume={1.0}).
 * No decaying ramp, no fading envelope, no self-ducking.
 */
export const Voiceover: React.FC<{ src: string; startFrom?: number }> = ({ src, startFrom = 0 }) => (
  <Audio src={staticFile(src)} volume={1.0} startFrom={startFrom} />
);

/**
 * Music bed: only rendered if a real music file exists (caller must pass a
 * real, non-synthetic MP3 under public/music/).
 * During speech the bed is ducked to ~0.10-0.14, in pauses it is ~0.22-0.26.
 * Volume is computed with interpolate() and extrapolateLeft/extrapolateRight
 * set to "clamp" on local frames.
 */
export const MusicBed: React.FC<{
  src: string;
  duckRanges?: [number, number][]; // [startFrame, endFrame] where VO is speaking
  baseVolume?: number; // pause level (~0.22-0.26)
  duckVolume?: number; // speech level (~0.10-0.14)
}> = ({ src, duckRanges = [], baseVolume = 0.24, duckVolume = 0.12 }) => {
  const frame = useCurrentFrame();
  // No real music file -> do not render.
  if (!src) return null;
  // Volume breakpoints: pause -> baseVolume, speech -> duckVolume.
  const pts: Array<[number, number]> = [[0, baseVolume]];
  for (const [s, e] of duckRanges) {
    pts.push([s, duckVolume]);
    pts.push([e, baseVolume]);
  }
  pts.sort((a, b) => a[0] - b[0]);
  // dedupe by frame (keep the last value for duplicate frames)
  const xs: number[] = [];
  const ys: number[] = [];
  for (const [f, v] of pts) {
    if (xs.length > 0 && xs[xs.length - 1] === f) ys[ys.length - 1] = v;
    else {
      xs.push(f);
      ys.push(v);
    }
  }
  if (xs.length < 2) {
    return <Audio src={staticFile(src)} volume={baseVolume} />;
  }
  // interpolate() with extrapolateLeft/extrapolateRight "clamp" on local frames
  const vol = interpolate(frame, xs, ys, { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return <Audio src={staticFile(src)} volume={vol} />;
};

/**
 * SFX: short one-shots only, loop={false}, capped at 0.15-0.25.
 * Cues are triggered only on real cut frames (one-shot, never looping).
 */
export const SfxLayer: React.FC<{ cues: SfxCue[] }> = ({ cues }) => (
  <>
    {cues.map((c, i) => {
      const requested = c.volume ?? 0.2;
      const vol = Math.min(Math.max(requested, 0.15), 0.25);
      return (
        <Sequence key={i} from={c.frame} durationInFrames={c.duration ?? 20}>
          <Audio src={staticFile(c.src)} volume={vol} loop={false} />
        </Sequence>
      );
    })}
  </>
);

/**
 * Cut-frame SFX defaults using only real CC0 SFX files (no synthetic tones).
 * Short one-shots, each capped at 0.15-0.25, triggered only on cut frames.
 */
export const defaultCutSfx = (cutFrames: number[]): SfxCue[] => {
  const cues: SfxCue[] = [];
  cutFrames.forEach((f) => {
    if (f <= 0) return; // skip first frame
    // short whoosh peaking on the cut frame (one-shot, no loop)
    cues.push({ frame: Math.max(0, f - 6), src: "sfx/whoosh-1.wav", volume: 0.2, duration: 20 });
    // short UI click shortly after the cut
    cues.push({ frame: f + 4, src: "sfx/click-soft-1.wav", volume: 0.2, duration: 12 });
  });
  return cues;
};
