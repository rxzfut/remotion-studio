import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";

export const ChromaticImpact: React.FC<{ at: number; duration?: number; intensity?: number }> = ({ at, duration = 4, intensity = 10 }) => {
  const frame = useCurrentFrame();
  const t = frame - at;
  if (t < 0 || t > duration) return null;
  const p = interpolate(t, [0, duration], [1, 0], { extrapolateRight: "clamp" });
  const off = intensity * p;
  return (
    <AbsoluteFill style={{ pointerEvents: "none", mixBlendMode: "screen" }}>
      <AbsoluteFill style={{ backgroundColor: "rgba(255,0,60,0.25)", transform: `translate(${off}px, 0)`, opacity: 0.35 * p }} />
      <AbsoluteFill style={{ backgroundColor: "rgba(0,180,255,0.25)", transform: `translate(${-off}px, 0)`, opacity: 0.35 * p }} />
      <AbsoluteFill style={{ backgroundColor: "white", opacity: 0.18 * p }} />
    </AbsoluteFill>
  );
};
