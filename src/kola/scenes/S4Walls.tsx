import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { C, SCENE_DURATIONS, SCENE_STARTS, jetBrainsMonoFamily } from "../theme";
import { AmbientGlow, BlueprintGrid, DustMotes } from "../primitives";

export const S4Walls: React.FC = () => {
  const frame = useCurrentFrame();
  const start = SCENE_STARTS[3];
  const dur = SCENE_DURATIONS[3];
  const t = Math.min(1, Math.max(0, (frame - start) / dur));
  // Cylindrical shaft cross-section, slowly squeezing inward from left/right
  // in staggered pulses.
  const s1 = Math.sin(t * Math.PI * 2) * 16;
  const s2 = Math.sin(t * Math.PI * 2 + Math.PI / 2) * 16;
  const leftX = 350 + s1;
  const rightX = 730 - s1;
  const leftInner = 350 + s2;
  const rightInner = 730 - s2;
  // Drill-bit silhouette rising upward.
  const bitY = 940 - t * 520;
  const bitPulse = 0.7 + Math.sin(t * Math.PI * 2) * 0.3;
  // Red mono warning badge, flashing subtly.
  const badgeO = 0.5 + Math.sin(frame * 0.35) * 0.4;
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <BlueprintGrid opacity={0.14} />
      <DustMotes tint="rgba(241,236,225,0.28)" />
      <AmbientGlow />
      <svg width={1080} height={1920}>
        {/* Shaft cross-section: outer walls + inner walls */}
        <line x1={leftX} y1={180} x2={leftX} y2={1100} stroke={C.steel} strokeWidth={3} opacity={0.9} />
        <line x1={rightX} y1={180} x2={rightX} y2={1100} stroke={C.steel} strokeWidth={3} opacity={0.9} />
        <line x1={leftInner} y1={260} x2={leftInner} y2={1020} stroke={C.amber} strokeWidth={1.5} opacity={0.8} />
        <line x1={rightInner} y1={260} x2={rightInner} y2={1020} stroke={C.amber} strokeWidth={1.5} opacity={0.8} />
        {/* Strata lines inside the shaft */}
        {[300, 420, 540, 660, 780].map((y, i) => (
          <line key={i} x1={leftInner} y1={y} x2={rightInner} y2={y} stroke={C.grid2} strokeWidth={1} opacity={0.6} />
        ))}
        {/* Drill-bit silhouette rising */}
        <g transform={`translate(540, ${bitY})`} opacity={bitPulse}>
          <rect x={-14} y={-70} width={28} height={140} rx={6} fill={C.slate2} stroke={C.steel} strokeWidth={1.5} />
          <path d="M -14 -70 L 14 -70 L 14 0 L -14 0 Z" fill={C.steel} opacity={0.5} />
        </g>
      </svg>
      <div
        style={{
          position: "absolute",
          left: 420,
          top: 1220,
          fontFamily: jetBrainsMonoFamily,
          fontSize: 24,
          letterSpacing: 3,
          color: C.red,
          opacity: badgeO,
          border: "1px solid rgba(216,58,45,0.5)",
          borderRadius: 8,
          padding: "8px 14px",
        }}
      >
        WALL DEFORMATION
      </div>
    </AbsoluteFill>
  );
};
