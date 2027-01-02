import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { GlassCard } from "../../fx/GlassCard";
import { C, SCENE_DURATIONS, SCENE_STARTS, instrumentSerifFamily, jetBrainsMonoFamily } from "../theme";
import { AmbientGlow, BlueprintGrid, DustMotes } from "../primitives";

export const S3Heat: React.FC = () => {
  const frame = useCurrentFrame();
  const start = SCENE_STARTS[2];
  const dur = SCENE_DURATIONS[2];
  const t = Math.min(1, Math.max(0, (frame - start) / dur));
  const temp = interpolate(t, [0, 1], [100, 180], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const barHeight = interpolate(temp, [100, 180], [46, 250], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const barColor = temp < 140 ? C.steel : temp < 170 ? C.amber : "#FF3B1F";
  const blastT = interpolate(temp, [160, 180], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const blast = interpolate(blastT, [0, 1], [0.72, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  // heat distortion rings (animated SVG)
  const rings = [0, 1, 2].map((i) => {
    const r = 70 + Math.sin(frame * 0.22 + i * 2) * 18;
    const o = 0.08 + (Math.sin(frame * 0.3 + i) + 1) * 0.12;
    return { r, o, key: i };
  });
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <BlueprintGrid opacity={0.16} />
      <DustMotes tint="rgba(241,236,225,0.28)" />
      <AmbientGlow />
      {/* Dashed EXPECTED line */}
      <div style={{ position: "absolute", left: 380, top: 500, width: 420 }}>
        <svg width={420} height={2}>
          <line x1={0} y1={0} x2={420} y2={0} stroke={C.amber} strokeWidth={2} strokeDasharray="10 8" opacity={0.9} />
        </svg>
        <div style={{ fontFamily: jetBrainsMonoFamily, fontSize: 24, color: C.amber, letterSpacing: 1 }}>EXPECTED: 100°C</div>
      </div>
      {/* Heat distortion rings */}
      <svg width={1080} height={1080} style={{ position: "absolute", left: -40, top: -40 }}>
        {rings.map((r) => (
          <circle key={r.key} cx={540} cy={540} r={r.r} fill="none" stroke="#FF5A1F" strokeWidth={2} opacity={r.o} />
        ))}
      </svg>
      <GlassCard width={760} delay={20} glow="rgba(255,90,31,0.25)" style={{ position: "absolute", left: 160, top: 760, textAlign: "center" }}>
        <div style={{ fontFamily: jetBrainsMonoFamily, fontSize: 22, color: C.steel, letterSpacing: 2 }}>THERMAL BAR</div>
        <div
          style={{
            width: 140,
            height: barHeight,
            margin: "18px auto 0",
            borderRadius: 10,
            background: barColor,
            boxShadow: `0 0 24px ${barColor}66`,
            transition: "height 0.1s linear",
          }}
        />
        <div
          style={{
            fontFamily: jetBrainsMonoFamily,
            fontSize: 26,
            color: C.bone,
            marginTop: 12,
            transform: `scale(${blast})`,
          }}
        >
          {`ACTUAL: ${Math.round(temp)}°C / 356°F`}
        </div>
        <div style={{ fontFamily: instrumentSerifFamily, fontStyle: "italic", fontSize: 34, color: C.amber, marginTop: 6 }}>
          like plastic.
        </div>
      </GlassCard>
    </AbsoluteFill>
  );
};
