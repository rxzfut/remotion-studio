import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { DrawPath } from "../../fx/HandDrawn";
import { C, SCENE_DURATIONS, SCENE_STARTS } from "../theme";
import { AmbientGlow, BlueprintGrid, DustMotes } from "../primitives";

export const S5Perspective: React.FC = () => {
  const frame = useCurrentFrame();
  const start = SCENE_STARTS[4];
  const dur = SCENE_DURATIONS[4];
  const t = Math.min(1, Math.max(0, (frame - start) / dur));
  // Dramatic zoom-out: content eases from 1.3x to 1x.
  const scale = interpolate(t, [0, 1], [1.3, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const cx = 540;
  const cy = 760;
  const r = 300;
  // Tiny hair-thin amber tick on the very outer edge (draws over the scene).
  const x1 = cx + r * Math.cos((11 * Math.PI) / 180);
  const y1 = cy + r * Math.sin((11 * Math.PI) / 180);
  const x2 = cx + r * Math.cos((32 * Math.PI) / 180);
  const y2 = cy + r * Math.sin((32 * Math.PI) / 180);
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <BlueprintGrid opacity={0.10} />
      <DustMotes tint="rgba(241,236,225,0.28)" />
      <AmbientGlow />
      <div style={{ transform: `scale(${scale})` }}>
        <svg width={1080} height={1920}>
          <circle
            cx={cx}
            cy={cy}
            r={r}
            fill="none"
            stroke={C.steel}
            strokeWidth={2}
            strokeDasharray="4 14"
            strokeDashoffset={-frame * 0.5}
            opacity={0.8}
          />
          <circle cx={cx} cy={cy} r={240} fill="none" stroke={C.bone} strokeWidth={2} opacity={0.5} />
          <circle cx={cx} cy={cy} r={170} fill="none" stroke={C.amber} strokeWidth={2} opacity={0.7} />
          <circle cx={cx} cy={cy} r={120} fill="none" stroke={C.grid2} strokeWidth={1} opacity={0.4} />
        </svg>
        <DrawPath
          d={`M ${x1} ${y1} L ${x2} ${y2}`}
          color={C.amber}
          strokeWidth={2}
          delay={0}
          duration={dur}
          width={Math.abs(x2 - x1)}
          height={2}
          viewBox={`0 0 ${Math.abs(x2 - x1)} 2`}
        />
      </div>
    </AbsoluteFill>
  );
};
