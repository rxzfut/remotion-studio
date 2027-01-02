import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { C, SCENE_DURATIONS, SCENE_STARTS, jetBrainsMonoFamily } from "../theme";
import { AmbientGlow, BlueprintGrid, DustMotes, SceneTag } from "../primitives";

const DEPTH_TOTAL = 12262;
const LANDMARKS = [
  { value: 8849, label: "EVEREST — 8,849 m" },
  { value: 10984, label: "MARIANA TRENCH — ~10,984 m" },
  { value: 12262, label: "KOLA SG-3 — 12,262 m" },
];

// easeOutExpo approximation (standard formula: 1 - 2^(-10t))
const easeOutExpo = (t: number) => {
  const x = Math.min(1, Math.max(0, t));
  return x === 1 ? 1 : 1 - Math.pow(2, -10 * x);
};

export const S2Descent: React.FC = () => {
  const frame = useCurrentFrame();
  const start = SCENE_STARTS[1];
  const dur = SCENE_DURATIONS[1];
  const p = Math.min(1, Math.max(0, (frame - start) / dur));
  const depth = interpolate(p, [0, 1], [0, DEPTH_TOTAL], {
    easing: easeOutExpo,
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const depthText = Math.round(depth).toLocaleString("en-US");
  // scroll phase of the strata (continuous)
  const scroll = p * 14;
  const strata = [];
  for (let i = 0; i < 14; i++) {
    const y = 430 + ((i + scroll) % 14) * 52;
    strata.push(y);
  }
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <BlueprintGrid opacity={0.10} />
      <DustMotes tint="rgba(241,236,225,0.3)" />
      <AmbientGlow />
      <div style={{ position: "absolute", left: 120, top: 140 }}>
        <SceneTag text="DEPTH 0 m → 12,262 m" />
      </div>
      <div style={{ position: "absolute", left: 420, top: 300 }}>
        <svg width={420} height={760} viewBox="0 0 420 760">
          <rect x={180} y={120} width={60} height={620} fill={C.slate2} opacity={0.9} />
          {strata.map((y, i) => (
            <line key={i} x1={140} y1={y} x2={440} y2={y} stroke={C.grid2} strokeWidth={1} opacity={0.6} />
          ))}
          <line x1={200} y1={120} x2={200} y2={740} stroke={C.amber} strokeWidth={2} opacity={0.9} />
          <line x1={360} y1={120} x2={360} y2={740} stroke={C.steel} strokeWidth={1.5} strokeDasharray="2 8" opacity={0.7} />
        </svg>
      </div>
      <div style={{ position: "absolute", left: 560, top: 320 }}>
        <div style={{ fontFamily: jetBrainsMonoFamily, fontSize: 30, color: C.amber, letterSpacing: 1 }}>
          DEPTH {depthText} m
        </div>
        <div style={{ fontFamily: jetBrainsMonoFamily, fontSize: 22, color: C.steel, letterSpacing: 1 }}>
          {`0 → 12,262 m`}
        </div>
      </div>
      {LANDMARKS.map((l, i) => {
        const visible = depth >= l.value;
        return visible ? (
          <div key={i} style={{ position: "absolute", left: 560, top: 420 + i * 54, opacity: 1 }}>
            <div style={{ fontFamily: jetBrainsMonoFamily, fontSize: 24, color: C.bone, letterSpacing: 1 }}>{l.label}</div>
            <div style={{ width: 260, height: 2, background: C.amber, marginTop: 4, opacity: 0.8 }} />
          </div>
        ) : null;
      })}
    </AbsoluteFill>
  );
};
