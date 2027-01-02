import React from "react";
import { AbsoluteFill } from "remotion";
import { C, oswaldFamily, jetBrainsMonoFamily } from "../theme";
import { AmbientGlow, BlueprintGrid, DustMotes, SceneTag } from "../primitives";

export const S6EndCard: React.FC = () => {
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <BlueprintGrid opacity={0.12} />
      <DustMotes tint="rgba(241,236,225,0.3)" />
      <AmbientGlow />
      <div style={{ position: "absolute", left: 120, top: 140 }}>
        <SceneTag text="1995 / KOLA" />
      </div>
      {/* Steel cap silhouette */}
      <svg width={420} height={420} viewBox="0 0 420 420" style={{ position: "absolute", left: 330, top: 300 }}>
        <circle cx={210} cy={210} r={180} fill="rgba(23,26,33,0.92)" stroke={C.steel} strokeWidth={3} />
        <circle cx={210} cy={210} r={150} fill="none" stroke={C.amber} strokeWidth={1.5} strokeDasharray="4 10" />
        <rect x={60} y={192} width={300} height={36} fill={C.slate2} stroke={C.steel} strokeWidth={2} />
        {[120, 300].map((x, i) => (
          <circle key={i} cx={x} cy={210} r={9} fill={C.amber} />
        ))}
      </svg>
      <div style={{ position: "absolute", left: 180, top: 700 }}>
        <div style={{ fontFamily: oswaldFamily, fontSize: 104, lineHeight: 1.05, color: C.bone }}>THE 12-KILOMETER</div>
        <div style={{ fontFamily: oswaldFamily, fontSize: 104, lineHeight: 1.05, color: C.bone }}>HOLE THEY BOLTED SHUT</div>
      </div>
      <div style={{ position: "absolute", right: 190, bottom: 560, fontFamily: jetBrainsMonoFamily, fontSize: 24, letterSpacing: 2, color: C.steel }}>
        KOLA SG-3 — 12,262 m
      </div>
    </AbsoluteFill>
  );
};
