import React from "react";
import { evolvePath } from "@remotion/paths";
import { interpolate, useCurrentFrame } from "remotion";

type DrawProps = { d: string; color?: string; strokeWidth?: number; delay?: number; duration?: number; style?: React.CSSProperties; width?: number; height?: number; viewBox?: string };

export const DrawPath: React.FC<DrawProps> = ({ d, color = "#141414", strokeWidth = 6, delay = 0, duration = 30, style, width = 400, height = 200, viewBox = "0 0 400 200" }) => {
  const frame = useCurrentFrame();
  const progress = interpolate(frame - delay, [0, duration], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const e = evolvePath(progress, d);
  return (
    <svg width={width} height={height} viewBox={viewBox} style={style}>
      <path d={d} fill="none" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" strokeDasharray={e.strokeDasharray} strokeDashoffset={e.strokeDashoffset} />
    </svg>
  );
};

export const Underline: React.FC<{ width?: number; color?: string; delay?: number; style?: React.CSSProperties }> = ({ width = 300, color = "#D83A2D", delay = 0, style }) => (
  <DrawPath d={`M 5 20 C ${width * 0.25} 8, ${width * 0.75} 32, ${width - 5} 18`} width={width} height={40} viewBox={`0 0 ${width} 40`} color={color} strokeWidth={7} delay={delay} duration={22} style={style} />
);

export const CircleMark: React.FC<{ size?: number; color?: string; delay?: number; style?: React.CSSProperties }> = ({ size = 220, color = "#D83A2D", delay = 0, style }) => (
  <DrawPath d={`M ${size * 0.5} 10 C ${size * 0.9} 10, ${size - 10} ${size * 0.4}, ${size - 10} ${size * 0.5} C ${size - 10} ${size * 0.85}, ${size * 0.7} ${size - 10}, ${size * 0.45} ${size - 10} C ${size * 0.15} ${size - 10}, 10 ${size * 0.75}, 12 ${size * 0.45} C 14 ${size * 0.2}, ${size * 0.25} 12, ${size * 0.52} 12`} width={size} height={size} viewBox={`0 0 ${size} ${size}`} color={color} strokeWidth={5} delay={delay} duration={28} style={style} />
);

export const Arrow: React.FC<{ width?: number; height?: number; color?: string; delay?: number; style?: React.CSSProperties }> = ({ width = 260, height = 140, color = "#141414", delay = 0, style }) => (
  <DrawPath d={`M 10 ${height * 0.7} C ${width * 0.3} ${height * 0.8}, ${width * 0.55} ${height * 0.2}, ${width - 30} ${height * 0.45} M ${width - 55} ${height * 0.25} L ${width - 30} ${height * 0.45} L ${width - 60} ${height * 0.6}`} width={width} height={height} viewBox={`0 0 ${width} ${height}`} color={color} strokeWidth={6} delay={delay} duration={26} style={style} />
);
