import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";

type Beat = { frame: number; punch?: number; shake?: number };

export const CameraRig: React.FC<{
  children: React.ReactNode;
  beats?: Beat[];
  drift?: number;
}> = ({ children, beats = [], drift = 1 }) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();

  // Continuous handheld micro-drift (dual-sine)
  const dx = (Math.sin(frame * 0.045) * 4 + Math.sin(frame * 0.019 + 0.7) * 3) * drift;
  const dy = (Math.cos(frame * 0.038) * 3.5 + Math.sin(frame * 0.023 + 1.2) * 2.5) * drift;
  const rot = (Math.sin(frame * 0.02) * 0.18 + Math.cos(frame * 0.013 + 0.5) * 0.12) * drift;

  // Beat-triggered punch-in zoom
  let zoom = 1;
  for (const b of beats) {
    const p = b.punch ?? 0.045;
    const t = frame - b.frame;
    if (t >= 0 && t < 40) {
      // quick in, smooth settle
      const z = t < 4 ? interpolate(t, [0, 4], [1, 1 + p]) : interpolate(t, [4, 40], [1 + p, 1], { extrapolateRight: "clamp" });
      zoom = Math.max(zoom, z);
    }
  }

  // Whip-pan/shake impulse on impacts
  let sx = 0;
  let sy = 0;
  for (const b of beats) {
    const mag = b.shake ?? 0;
    if (!mag) continue;
    const t = frame - b.frame;
    if (t >= 0 && t < 18) {
      const decay = Math.exp(-t * 0.28);
      sx += Math.sin(t * 2.2) * mag * decay;
      sy += Math.cos(t * 1.9) * mag * 0.6 * decay;
    }
  }

  // Subtle slow breathing zoom across the whole piece
  const breathe = 1 + Math.sin((frame / Math.max(1, durationInFrames)) * Math.PI) * 0.01;

  const scale = zoom * breathe;
  return (
    <AbsoluteFill
      style={{
        transform: `translate(${dx + sx}px, ${dy + sy}px) scale(${scale}) rotate(${rot}deg)`,
        transformOrigin: "center center",
      }}
    >
      {children}
    </AbsoluteFill>
  );
};
