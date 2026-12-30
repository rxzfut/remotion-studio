import React from "react";
import { Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";

export const CutoutFrame: React.FC<{
  src: string;
  delay?: number;
  width?: number;
  height?: number;
  rotate?: number;
  borderRadius?: number;
  torn?: boolean;
  style?: React.CSSProperties;
}> = ({ src, delay = 0, width = 700, height = 900, rotate = -2, borderRadius = 18, torn = false, style }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = spring({ frame: frame - delay, fps, config: { damping: 200, stiffness: 120 } });
  const scale = interpolate(frame, [0, 300], [1.08, 1.0], { extrapolateRight: "clamp" }); // Ken Burns
  const panX = interpolate(frame, [0, 300], [10, -10], { extrapolateRight: "clamp" });
  return (
    <div
      style={{
        width,
        height,
        overflow: "hidden",
        borderRadius: torn ? 0 : borderRadius,
        clipPath: torn
          ? "polygon(2% 0%, 98% 1%, 100% 4%, 99% 96%, 97% 100%, 3% 99%, 0% 96%, 1% 3%)"
          : undefined,
        boxShadow: "10px 14px 0 rgba(0,0,0,0.18)",
        transform: `rotate(${rotate}deg) translateY(${interpolate(p, [0, 1], [50, 0])}px)`,
        opacity: interpolate(p, [0, 1], [0, 1]),
        backgroundColor: "#ddd",
        ...style,
      }}
    >
      <Img
        src={src.startsWith("http") ? src : staticFile(src)}
        style={{ width: "100%", height: "100%", objectFit: "cover", transform: `scale(${scale}) translateX(${panX}px)` }}
      />
    </div>
  );
};
