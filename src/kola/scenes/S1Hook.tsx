import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { KineticLine } from "../../fx/KineticText";
import { Arrow, CircleMark } from "../../fx/HandDrawn";
import { C, oswaldFamily, jetBrainsMonoFamily } from "../theme";
import { AmbientGlow, BlueprintGrid, DustMotes, SceneTag } from "../primitives";

const BoreholeRing: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = spring({ frame: frame - 10, fps, config: { damping: 24, stiffness: 70, mass: 1.2 } });
  const scale = interpolate(p, [0, 1], [1.5, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const op = interpolate(frame - 10, [0, 22], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <div
      style={{
        position: "absolute",
        left: "50%",
        top: "46%",
        transform: `translate(-50%,-50%) scale(${scale})`,
        opacity: op,
      }}
    >
      <svg width={700} height={700} viewBox="0 0 700 700">
        <defs>
          <radialGradient id="boreGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="rgba(255,90,31,0.55)" />
            <stop offset="55%" stopColor="rgba(255,90,31,0.12)" />
            <stop offset="100%" stopColor="rgba(255,90,31,0)" />
          </radialGradient>
        </defs>
        <circle cx={350} cy={350} r={255} fill="none" stroke={C.slate2} strokeWidth={30} opacity={0.85} />
        <circle cx={350} cy={350} r={232} fill="url(#boreGlow)" opacity={0.95} />
        <circle cx={350} cy={350} r={232} fill="none" stroke={C.amber} strokeWidth={2.5} opacity={0.85} />
        <circle cx={350} cy={350} r={205} fill="none" stroke={C.line} strokeWidth={1.5} strokeDasharray="3 10" opacity={0.5} />
      </svg>
    </div>
  );
};

export const S1Hook: React.FC = () => {
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <BlueprintGrid opacity={0.10} />
      <DustMotes tint="rgba(241,236,225,0.3)" />
      <AmbientGlow />
      <div style={{ position: "absolute", left: 140, top: 120 }}>
        <SceneTag text="SG-3 / KOLA" />
      </div>
      <div style={{ position: "absolute", left: 150, top: 210 }}>
        <KineticLine text="1970" delay={40} fontSize={64} fontFamily={jetBrainsMonoFamily} color={C.amber} tracking={2} />
      </div>
      <div style={{ position: "absolute", right: 170, bottom: 720 }}>
        <KineticLine text="STRAIGHT DOWN" delay={80} fontSize={96} fontFamily={oswaldFamily} color={C.bone} />
      </div>
      <div style={{ position: "absolute", left: "50%", top: "46%", transform: "translate(-50%,-50%)" }}>
        <CircleMark size={430} color={C.amber} delay={120} />
        <Arrow width={190} height={130} color={C.amber} delay={140} />
        <div
          style={{
            position: "absolute",
            left: -40,
            top: -50,
            fontFamily: jetBrainsMonoFamily,
            fontSize: 20,
            letterSpacing: 3,
            color: C.amber,
          }}
        >
          9 INCHES
        </div>
      </div>
      <BoreholeRing />
    </AbsoluteFill>
  );
};
