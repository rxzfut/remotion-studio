import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { CAPTIONS, CaptionItem } from "./captions";
import { C, oswaldFamily, jetBrainsMonoFamily } from "./theme";

/**
 * Phrase captions: calm, crisp, 2-5 word sentence-case chunks.
 * Translucent dark soft pill, strictly above the bottom 480px and clear of
 * the right ~150px UI zone (right margin 170px).
 */
export const CaptionTrack: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{ pointerEvents: "none", zIndex: 60 }}>
      {CAPTIONS.map((c: CaptionItem) => {
        if (frame < c.start || frame > c.end) return null;
        const pIn = interpolate(frame, [c.start, c.start + 8], [0, 1], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        });
        const pOut = interpolate(frame, [c.end - 8, c.end], [1, 0], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        });
        const p = Math.min(pIn, pOut);
        return (
          <div
            key={c.id}
            style={{
              position: "absolute",
              left: 90,
              right: 170,
              bottom: 545,
              display: "flex",
              justifyContent: "center",
              opacity: p,
            }}
          >
            <div
              style={{
                fontFamily: oswaldFamily,
                fontSize: 44,
                lineHeight: 1.15,
                letterSpacing: 0.5,
                color: C.bone,
                textAlign: "center",
                padding: "14px 26px",
                maxWidth: 760,
                background: "rgba(12,13,16,0.62)",
                border: "1px solid rgba(241,236,225,0.10)",
                borderRadius: 14,
                boxShadow: "0 8px 28px rgba(0,0,0,0.35)",
                backdropFilter: "blur(6px)",
                WebkitBackdropFilter: "blur(6px)",
                whiteSpace: "nowrap",
                overflow: "hidden",
                textOverflow: "ellipsis",
              }}
            >
              {c.text}
            </div>
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

/** Mono tag label (scene kicker). */
export const SceneTag: React.FC<{ text: string; delay?: number; color?: string }> = ({
  text,
  delay = 0,
  color = C.steel,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = spring({ frame: frame - delay, fps, config: { damping: 200 } });
  return (
    <div style={{ overflow: "hidden" }}>
      <div
        style={{
          fontFamily: jetBrainsMonoFamily,
          fontSize: 24,
          letterSpacing: 6,
          color,
          textTransform: "uppercase",
          transform: `translateY(${interpolate(p, [0, 1], [110, 0])}%)`,
          opacity: p,
        }}
      >
        {text}
      </div>
    </div>
  );
};

// Deterministic pseudo-random for drifting dust specks.
const mulberry32 = (seed: number) => () => {
  seed |= 0;
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};

type Mote = { x: number; y: number; r: number; speed: number; phase: number };

const MOTES: Mote[] = (() => {
  const rnd = mulberry32(20250917);
  const out: Mote[] = [];
  for (let i = 0; i < 26; i++) {
    out.push({
      x: rnd() * 1080,
      y: rnd() * 1920,
      r: 1 + rnd() * 2.2,
      speed: 0.5 + rnd() * 0.9,
      phase: rnd() * Math.PI * 2,
    });
  }
  return out;
})();

/** Drifting micro-dust specs (very faint). */
export const DustMotes: React.FC<{ count?: number; tint?: string }> = ({ count, tint = "rgba(241,236,225,0.32)" }) => {
  const frame = useCurrentFrame();
  const motes = count ? MOTES.slice(0, count) : MOTES;
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      {motes.map((m, i) => {
        const y = m.y + Math.sin(frame * m.speed * 0.01 + m.phase) * 16;
        const x = m.x + Math.cos(frame * m.speed * 0.008 + m.phase) * 12;
        const o = 0.12 + (Math.sin(frame * 0.02 + m.phase) + 1) * 0.14;
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: x,
              top: y,
              width: m.r,
              height: m.r,
              borderRadius: 99,
              background: tint,
              opacity: o,
            }}
          />
        );
      })}
    </AbsoluteFill>
  );
};

/** Faint technical blueprint grid (data-overlay feel). */
export const BlueprintGrid: React.FC<{ opacity?: number }> = ({ opacity = 0.12 }) => (
  <AbsoluteFill style={{ pointerEvents: "none", opacity }}>
    <AbsoluteFill
      style={{
        backgroundImage: `linear-gradient(${C.grid2} 1px, transparent 1px), linear-gradient(90deg, ${C.grid2} 1px, transparent 1px)`,
        backgroundSize: "72px 72px",
      }}
    />
    <AbsoluteFill
      style={{
        backgroundImage: `linear-gradient(${C.grid} 1px, transparent 1px), linear-gradient(90deg, ${C.grid} 1px, transparent 1px)`,
        backgroundSize: "18px 18px",
      }}
    />
  </AbsoluteFill>
);

/** Very faint warm/cool ambient glow, slowly breathing. */
export const AmbientGlow: React.FC = () => {
  const frame = useCurrentFrame();
  const o = 0.5 + Math.sin(frame * 0.05) * 0.12;
  return (
    <AbsoluteFill
      style={{
        pointerEvents: "none",
        opacity: o,
        background:
          "radial-gradient(ellipse at 50% 42%, rgba(255,90,31,0.10) 0%, rgba(23,26,33,0.0) 45%), radial-gradient(ellipse at 50% 55%, rgba(110,118,133,0.10) 0%, rgba(12,13,16,0.0) 55%)",
      }}
    />
  );
};
