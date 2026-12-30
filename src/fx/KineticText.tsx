import React from "react";
import { Easing, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";

export const KineticLine: React.FC<{
  text: string;
  delay?: number;
  fontSize?: number;
  color?: string;
  fontFamily?: string;
  fontWeight?: number;
  italic?: boolean;
  uppercase?: boolean;
  tracking?: number;
  highlight?: string; // word to highlight
  highlightColor?: string;
  style?: React.CSSProperties;
}> = ({
  text,
  delay = 0,
  fontSize = 72,
  color = "#141414",
  fontFamily = "Inter, Arial, sans-serif",
  fontWeight = 800,
  italic = false,
  uppercase = false,
  tracking = -1,
  highlight,
  highlightColor = "#F2C14E",
  style,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = spring({ frame: frame - delay, fps, config: { damping: 14, stiffness: 140, mass: 0.8 } });
  const y = interpolate(p, [0, 1], [110, 0]);
  const rot = interpolate(p, [0, 1], [4, 0]);

  const words = text.split(" ");
  const hlProgress = interpolate(frame - delay - 8, [0, 18], [0, 100], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });

  return (
    <div style={{ overflow: "hidden", paddingBottom: 6, ...style }}>
      <div
        style={{
          transform: `translateY(${y}%) rotate(${rot}deg)`,
          transformOrigin: "left bottom",
          fontSize,
          lineHeight: 0.95,
          fontWeight,
          fontFamily,
          fontStyle: italic ? "italic" : "normal",
          color,
          letterSpacing: tracking,
          textTransform: uppercase ? "uppercase" : "none",
          whiteSpace: "pre-wrap",
        }}
      >
        {words.map((w, i) => {
          const isHl = highlight && w.toLowerCase().includes(highlight.toLowerCase());
          return (
            <span key={i} style={{ position: "relative", display: "inline-block", marginRight: "0.28em" }}>
              {isHl ? (
                <span
                  style={{
                    position: "absolute",
                    left: -4,
                    right: -4,
                    bottom: "0.08em",
                    height: "0.55em",
                    backgroundColor: highlightColor,
                    width: `${hlProgress}%`,
                    zIndex: 0,
                  }}
                />
              ) : null}
              <span style={{ position: "relative", zIndex: 1 }}>{w}</span>
            </span>
          );
        })}
      </div>
    </div>
  );
};

export const TrackedLabel: React.FC<{
  text: string;
  delay?: number;
  color?: string;
  fontFamily?: string;
  fontSize?: number;
}> = ({ text, delay = 0, color = "#666", fontFamily = "JetBrains Mono, monospace", fontSize = 22 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = spring({ frame: frame - delay, fps, config: { damping: 200, stiffness: 120 } });
  return (
    <div style={{ overflow: "hidden" }}>
      <div
        style={{
          transform: `translateY(${interpolate(p, [0, 1], [120, 0])}%)`,
          fontFamily,
          fontSize,
          fontWeight: 600,
          letterSpacing: 4,
          textTransform: "uppercase",
          color,
          opacity: p,
        }}
      >
        {text}
      </div>
    </div>
  );
};
