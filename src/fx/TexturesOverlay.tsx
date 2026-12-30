import React from "react";
import { AbsoluteFill, Img, interpolate, random, staticFile, useCurrentFrame } from "remotion";

export type Grade = "warm" | "cool" | "neutral" | "cinema";

export const TexturesOverlay: React.FC<{
  grade?: Grade;
  grain?: number;
  vignette?: number;
  halftone?: boolean;
  lightLeaks?: number[]; // frames where a light leak flashes
}> = ({ grade = "warm", grain = 0.18, vignette = 0.45, halftone = false, lightLeaks = [] }) => {
  const frame = useCurrentFrame();

  const gradeColor: Record<Grade, string> = {
    warm: "rgba(255, 180, 110, 0.10)",
    cool: "rgba(90, 160, 255, 0.08)",
    neutral: "rgba(255,255,255,0)",
    cinema: "rgba(20, 160, 170, 0.10)",
  };
  const gradeShadow: Record<Grade, string> = {
    warm: "rgba(60, 30, 10, 0.10)",
    cool: "rgba(10, 20, 60, 0.12)",
    neutral: "rgba(0,0,0,0.06)",
    cinema: "rgba(0, 10, 20, 0.16)",
  };

  // Light leak flash (screen blend feel via opacity + bright gradient)
  let leakOpacity = 0;
  for (const lf of lightLeaks) {
    const t = frame - lf;
    if (t >= 0 && t < 18) {
      leakOpacity = Math.max(leakOpacity, interpolate(t, [0, 3, 18], [0, 0.55, 0], { extrapolateRight: "clamp" }));
    }
  }
  const leakX = 20 + random("leak-x-" + Math.floor(frame / 20)) * 60;
  const leakY = 10 + random("leak-y-" + Math.floor(frame / 20)) * 60;

  // Grain jitter
  const gx = (random("gx-" + frame) - 0.5) * 40;
  const gy = (random("gy-" + frame) - 0.5) * 40;

  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      {/* Film grain */}
      <AbsoluteFill
        style={{
          opacity: grain,
          transform: `translate(${gx}px, ${gy}px) scale(1.05)`,
          backgroundImage:
            "url(\"data:image/svg+xml;utf8,%3Csvg xmlns='http://www.w3.org/2000/svg' width='180' height='180'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='3' stitchTiles='stitch'/%3E%3CfeColorMatrix type='saturate' values='0'/%3E%3C/filter%3E%3Crect width='180' height='180' filter='url(%23n)' opacity='0.55'/%3E%3C/svg%3E\")",
          mixBlendMode: "overlay",
        }}
      />

      {/* Paper/halftone option */}
      {halftone ? (
        <AbsoluteFill
          style={{
            opacity: 0.08,
            backgroundImage: "radial-gradient(rgba(0,0,0,0.35) 1px, transparent 1px)",
            backgroundSize: "10px 10px",
          }}
        />
      ) : null}

      {/* Vignette */}
      <AbsoluteFill
        style={{
          background: `radial-gradient(ellipse at center, rgba(0,0,0,0) 35%, rgba(0,0,0,${vignette}) 100%)`,
        }}
      />

      {/* Color grade wash */}
      <AbsoluteFill style={{ backgroundColor: gradeColor[grade], mixBlendMode: "screen" }} />
      <AbsoluteFill style={{ backgroundColor: gradeShadow[grade], mixBlendMode: "multiply" }} />

      {/* Light leak */}
      {leakOpacity > 0 ? (
        <AbsoluteFill
          style={{
            opacity: leakOpacity,
            mixBlendMode: "screen",
            background: `radial-gradient(circle at ${leakX}% ${leakY}%, rgba(255,220,140,0.95) 0%, rgba(255,120,60,0.45) 25%, rgba(255,60,120,0.0) 65%)`,
          }}
        />
      ) : null}
    </AbsoluteFill>
  );
};
