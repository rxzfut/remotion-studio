import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";

export const GlassCard: React.FC<{
  children: React.ReactNode;
  delay?: number;
  width?: number;
  style?: React.CSSProperties;
  glow?: string;
}> = ({ children, delay = 0, width = 760, style, glow = "rgba(255,180,120,0.25)" }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = spring({ frame: frame - delay, fps, config: { damping: 16, stiffness: 120, mass: 0.9 } });
  const y = interpolate(p, [0, 1], [60, 0]);
  return (
    <div
      style={{
        width,
        padding: 36,
        borderRadius: 28,
        background: "rgba(255,255,255,0.10)",
        backdropFilter: "blur(18px)",
        WebkitBackdropFilter: "blur(18px)",
        border: "1px solid rgba(255,255,255,0.35)",
        boxShadow: `0 20px 60px rgba(0,0,0,0.25), 0 0 80px ${glow}, inset 0 1px 0 rgba(255,255,255,0.6)`,
        transform: `translateY(${y}px) scale(${interpolate(p, [0, 1], [0.96, 1])})`,
        opacity: interpolate(p, [0, 1], [0, 1]),
        ...style,
      }}
    >
      {children}
    </div>
  );
};
