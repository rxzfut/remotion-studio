import React from "react";
import { Audio, Sequence, interpolate, staticFile, useCurrentFrame } from "remotion";

type SfxCue = { frame: number; src: string; volume?: number; duration?: number };

export const Voiceover: React.FC<{ src: string; volume?: number; startFrom?: number }> = ({ src, volume = 1, startFrom = 0 }) => (
  <Audio src={staticFile(src)} volume={volume} startFrom={startFrom} />
);

export const MusicBed: React.FC<{
  src: string;
  duckRanges?: [number, number][]; // [startFrame, endFrame] where VO is speaking
  baseVolume?: number;
  duckVolume?: number;
  fadeIn?: number;
  fadeOutStart?: number;
  fadeOutDuration?: number;
}> = ({ src, duckRanges = [], baseVolume = 0.32, duckVolume = 0.15, fadeIn = 30, fadeOutStart, fadeOutDuration = 45 }) => {
  const frame = useCurrentFrame();
  // compute duck factor
  let duck = 0;
  for (const [s, e] of duckRanges) {
    // smooth duck envelope
    const inRamp = 10;
    if (frame >= s - inRamp && frame < s) duck = Math.max(duck, interpolate(frame, [s - inRamp, s], [0, 1]));
    else if (frame >= s && frame <= e) duck = Math.max(duck, 1);
    else if (frame > e && frame <= e + inRamp) duck = Math.max(duck, interpolate(frame, [e, e + inRamp], [1, 0]));
  }
  let vol = interpolate(duck, [0, 1], [baseVolume, duckVolume]);
  // fade in
  vol *= interpolate(frame, [0, fadeIn], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  // fade out
  if (fadeOutStart !== undefined) {
    vol *= interpolate(frame, [fadeOutStart, fadeOutStart + fadeOutDuration], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  }
  return <Audio src={staticFile(src)} volume={vol} />;
};

export const SfxLayer: React.FC<{ cues: SfxCue[] }> = ({ cues }) => (
  <>
    {cues.map((c, i) => (
      <Sequence key={i} from={c.frame} durationInFrames={c.duration ?? 30}>
        <Audio src={staticFile(c.src)} volume={c.volume ?? 0.2} />
      </Sequence>
    ))}
  </>
);

export const AmbientBed: React.FC<{ src: string; volume?: number }> = ({ src, volume = 0.035 }) => (
  <Audio src={staticFile(src)} volume={volume} loop />
);

export const defaultCutSfx = (cutFrames: number[]): SfxCue[] => {
  const cues: SfxCue[] = [];
  cutFrames.forEach((f, i) => {
    if (f <= 0) return; // skip first frame
    // riser starting 20-25 frames before cut
    cues.push({ frame: Math.max(0, f - 24), src: "sfx/riser.wav", volume: 0.10, duration: 28 });
    // whoosh peaking ON the cut frame (start so peak lands on cut; whoosh is short)
    cues.push({ frame: Math.max(0, f - 6), src: "sfx/whoosh-1.wav", volume: 0.18, duration: 20 });
    // sub-bass hit on cut
    cues.push({ frame: f, src: "sfx/sub-drop.wav", volume: 0.14, duration: 24 });
    // micro UI click / paper foley slightly after
    cues.push({ frame: f + 4, src: "sfx/click-soft-1.wav", volume: 0.10, duration: 12 });
  });
  return cues;
};
