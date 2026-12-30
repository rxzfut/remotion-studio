import React from "react";
import {
  AbsoluteFill,
  Audio,
  Easing,
  Sequence,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";

/*
  Vox-style paper-collage explainer (Remotion implementation)
  Topic: Creating videos on YouTube
  30s = 900 frames @ 30fps, 1080x1920 (9:16)
  Beats:
    1. Hook           0-150   (0-5s)
    2. One idea       150-300 (5-10s)
    3. Strong hook    300-450 (10-15s)
    4. Film & edit    450-600 (15-20s)
    5. Package        600-750 (20-25s)
    6. CTA            750-900 (25-30s)
*/

const F = {
  display: "Impact, Arial Black, 'Arial Black', sans-serif",
  body: "Arial Black, Impact, Arial, sans-serif",
  hand: "Georgia, 'Times New Roman', serif",
};

const P = {
  cream: "#F4EBDD",
  paper: "#FBF5EA",
  ink: "#171717",
  red: "#D83A2D",
  blue: "#2E5AA7",
  yellow: "#F2C14E",
  teal: "#1F8A70",
  olive: "#7A8C5A",
  orange: "#E67E3A",
  black: "#111111",
};

const SAFE_BOTTOM = 480; // keep captions clear of bottom 480px
const SAFE_RIGHT = 150;  // keep clear of right ~150px UI zone

const Halftone: React.FC<{
  color?: string;
  opacity?: number;
  size?: number;
  dot?: number;
  style?: React.CSSProperties;
}> = ({ color = "#000", opacity = 0.12, size = 14, dot = 2.2, style }) => (
  <AbsoluteFill
    style={{
      backgroundImage: `radial-gradient(${color} ${dot}px, transparent ${dot}px)`,
      backgroundSize: `${size}px ${size}px`,
      opacity,
      ...style,
    }}
  />
);

const NoisePaper: React.FC<{ opacity?: number }> = ({ opacity = 0.08 }) => (
  <AbsoluteFill
    style={{
      opacity,
      backgroundImage:
        "repeating-linear-gradient(0deg, rgba(0,0,0,0.03) 0px, rgba(0,0,0,0.03) 1px, transparent 1px, transparent 4px), repeating-linear-gradient(90deg, rgba(0,0,0,0.02) 0px, rgba(0,0,0,0.02) 1px, transparent 1px, transparent 6px)",
    }}
  />
);

const TornPanel: React.FC<{
  color: string;
  x: number;
  y: number;
  w: number;
  h: number;
  rotate?: number;
  shadow?: string;
  border?: string;
  children?: React.ReactNode;
  z?: number;
  clip?: string;
}> = ({
  color,
  x,
  y,
  w,
  h,
  rotate = 0,
  shadow = "8px 10px 0 rgba(0,0,0,0.13)",
  border = "3px solid rgba(0,0,0,0.12)",
  children,
  z = 1,
  clip,
}) => (
  <div
    style={{
      position: "absolute",
      left: x,
      top: y,
      width: w,
      height: h,
      backgroundColor: color,
      transform: `rotate(${rotate}deg)`,
      boxShadow: shadow,
      border,
      zIndex: z,
      clipPath: clip,
      overflow: "hidden",
    }}
  >
    {children}
  </div>
);

const Tape: React.FC<{
  x: number;
  y: number;
  w?: number;
  h?: number;
  rotate?: number;
  color?: string;
  z?: number;
}> = ({ x, y, w = 130, h = 44, rotate = -12, color = "rgba(255,242,170,0.72)", z = 20 }) => (
  <div
    style={{
      position: "absolute",
      left: x,
      top: y,
      width: w,
      height: h,
      backgroundColor: color,
      border: "1px solid rgba(0,0,0,0.08)",
      transform: `rotate(${rotate}deg)`,
      boxShadow: "0 2px 4px rgba(0,0,0,0.08)",
      zIndex: z,
    }}
  />
);

const CutWord: React.FC<{
  text: string;
  x: number;
  y: number;
  fontSize?: number;
  color?: string;
  bg?: string;
  rotate?: number;
  padX?: number;
  padY?: number;
  z?: number;
  border?: string;
  shadow?: string;
  maxWidth?: number;
  lineHeight?: number;
  font?: string;
}> = ({
  text,
  x,
  y,
  fontSize = 72,
  color = P.ink,
  bg = "transparent",
  rotate = 0,
  padX = 0,
  padY = 0,
  z = 10,
  border = "none",
  shadow = "none",
  maxWidth,
  lineHeight = 0.95,
  font = F.display,
}) => (
  <div
    style={{
      position: "absolute",
      left: x,
      top: y,
      fontFamily: font,
      fontSize,
      lineHeight,
      fontWeight: 900,
      color,
      backgroundColor: bg,
      padding: `${padY}px ${padX}px`,
      transform: `rotate(${rotate}deg)`,
      letterSpacing: -1,
      textTransform: "uppercase",
      border,
      boxShadow: shadow,
      zIndex: z,
      maxWidth,
      whiteSpace: "pre-line",
    }}
  >
    {text}
  </div>
);

const Stamp: React.FC<{
  text: string;
  x: number;
  y: number;
  rotate?: number;
  color?: string;
  size?: number;
  z?: number;
}> = ({ text, x, y, rotate = -15, color = P.red, size = 34, z = 30 }) => (
  <div
    style={{
      position: "absolute",
      left: x,
      top: y,
      padding: "14px 20px",
      border: `6px solid ${color}`,
      color,
      fontFamily: F.body,
      fontSize: size,
      fontWeight: 900,
      letterSpacing: 2,
      transform: `rotate(${rotate}deg)`,
      textTransform: "uppercase",
      backgroundColor: "rgba(255,255,255,0.12)",
      zIndex: z,
    }}
  >
    {text}
  </div>
);

const Caption: React.FC<{ text: string; enter?: number }> = ({ text, enter = 6 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = spring({ frame: frame - enter, fps, config: { damping: 200, stiffness: 140 } });
  return (
    <div
      style={{
        position: "absolute",
        left: 70,
        right: 70 + SAFE_RIGHT,
        bottom: SAFE_BOTTOM + 40,
        zIndex: 100,
        transform: `translateY(${interpolate(p, [0, 1], [40, 0])}px) rotate(-1deg)`,
        opacity: interpolate(p, [0, 1], [0, 1]),
      }}
    >
      <div
        style={{
          display: "inline-block",
          backgroundColor: P.paper,
          border: `4px solid ${P.ink}`,
          boxShadow: "8px 8px 0 rgba(0,0,0,0.18)",
          padding: "22px 26px",
          fontFamily: F.body,
          fontSize: 40,
          lineHeight: 1.2,
          fontWeight: 900,
          color: P.ink,
          maxWidth: 760,
        }}
      >
        {text}
      </div>
    </div>
  );
};

const Burst: React.FC<{ x: number; y: number; size?: number; color?: string; rotate?: number; text?: string; z?: number }> = ({
  x, y, size = 220, color = P.yellow, rotate = 0, text, z = 15,
}) => (
  <div
    style={{
      position: "absolute",
      left: x,
      top: y,
      width: size,
      height: size,
      backgroundColor: color,
      clipPath: "polygon(50% 0%, 61% 18%, 80% 10%, 74% 30%, 98% 35%, 78% 50%, 98% 65%, 74% 70%, 80% 90%, 61% 82%, 50% 100%, 39% 82%, 20% 90%, 26% 70%, 2% 65%, 22% 50%, 2% 35%, 26% 30%, 20% 10%, 39% 18%)",
      transform: `rotate(${rotate}deg)`,
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      zIndex: z,
      filter: "drop-shadow(6px 6px 0 rgba(0,0,0,0.18))",
    }}
  >
    {text ? (
      <div style={{ fontFamily: F.display, fontSize: size * 0.18, fontWeight: 900, color: P.ink, textAlign: "center", lineHeight: 0.95, whiteSpace: "pre-line" }}>
        {text}
      </div>
    ) : null}
  </div>
);

const PlayCutout: React.FC<{ x: number; y: number; size?: number; rotate?: number; z?: number }> = ({ x, y, size = 260, rotate = -6, z = 20 }) => (
  <div style={{ position: "absolute", left: x, top: y, width: size * 1.35, height: size, transform: `rotate(${rotate}deg)`, zIndex: z, filter: "drop-shadow(10px 10px 0 rgba(0,0,0,0.2))" }}>
    <div style={{ position: "absolute", inset: 0, backgroundColor: P.red, borderRadius: 52, border: `5px solid ${P.ink}` }} />
    <div style={{ position: "absolute", left: "50%", top: "50%", width: 0, height: 0, borderTop: `${size * 0.2}px solid transparent`, borderBottom: `${size * 0.2}px solid transparent`, borderLeft: `${size * 0.33}px solid ${P.paper}`, transform: "translate(-35%, -50%)" }} />
  </div>
);

/* ---------- scenes ---------- */

const HookScene: React.FC = () => {
  return (
    <>
      <TornPanel color={P.paper} x={0} y={0} w={1080} h={1920} shadow="none" z={0}>
        <CutWord text="CREATE VIDEOS ON YOUTUBE" x={70} y={300} fontSize={84} rotate={0.5} z={5} />
        <PlayCutout x={540} y={560} size={200} z={6} />
        <TornPanel color={P.red} x={120} y={1000} w={240} h={160} rotate={-4} shadow="6px 8px 0 rgba(0,0,0,0.18)" z={2}>
          <CutWord text="PLAY" x={0} y={0} fontSize={44} color="#fff" z={3} />
        </TornPanel>
        <TornPanel color={P.blue} x={700} y={900} w={200} h={120} rotate={3} shadow="6px 8px 0 rgba(0,0,0,0.18)" z={2}>
          <CutWord text="WATCH" x={0} y={0} fontSize={36} color="#fff" z={3} />
        </TornPanel>
      </TornPanel>
      <Caption text="Want to make YouTube videos people actually watch?" enter={6} />
    </>
  );
};

const IdeaScene: React.FC = () => {
  const cards = [
    { t: "One idea", note: "Don't cram five topics into one video.", c: P.blue },
    { t: "One viewer", note: "Speak to a specific person.", c: P.olive },
    { t: "One promise", note: "Make the payoff clear.", c: P.teal },
  ];
  return (
    <>
      <TornPanel color={P.paper} x={0} y={0} w={1080} h={1920} shadow="none" z={0}>
        <CutWord text="START WITH ONE CLEAR IDEA" x={70} y={220} fontSize={58} z={5} />
        {cards.map((c, i) => {
          const y = 420 + (i % 2) * 330;
          return (
            <TornPanel key={c.t} color={c.c} x={90 + (i % 2) * 440} y={y} w={360} h={240} rotate={i % 2 ? -2 : 2} shadow="6px 8px 0 rgba(0,0,0,0.18)" z={i + 1}>
              <CutWord text={c.t} x={16} y={16} fontSize={40} color="#fff" z={3} />
              <div style={{ position: "absolute", left: 16, bottom: 16, right: 16, fontSize: 22, color: "rgba(255,255,255,0.9)", fontFamily: "Arial, sans-serif", fontWeight: 700 }}>{c.note}</div>
            </TornPanel>
          );
        })}
      </TornPanel>
      <Caption text="Start with one clear idea." enter={6} />
    </>
  );
};

const ScriptScene: React.FC = () => {
  const frame = useCurrentFrame();
  const hookLine = "Here's the mistake most creators make...";
  const cursor = Math.floor(interpolate(frame, [25, 85], [0, 28], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }));
  return (
    <>
      <TornPanel color={P.paper} x={0} y={0} w={1080} h={1920} shadow="none" z={0}>
        <CutWord text="WRITE A STRONG HOOK" x={70} y={220} fontSize={58} z={5} />
        <TornPanel color={P.black} x={70} y={480} w={940} h={240} shadow="6px 8px 0 rgba(0,0,0,0.18)" z={4}>
          <div style={{ position: "absolute", left: 24, top: 20, fontFamily: "monospace", fontSize: 26, fontWeight: 700, color: P.red }}>
            SCRIPT
          </div>
          <div style={{ position: "absolute", left: 24, top: 110, fontFamily: "monospace", fontSize: 34, color: "#fff", fontWeight: 400 }}>
            {hookLine.slice(0, cursor)}
            <span style={{ color: P.red }}>{frame % 20 < 10 ? "|" : " "}</span>
          </div>
        </TornPanel>
        <TornPanel color={P.blue} x={700} y={480} w={260} h={120} rotate={-3} shadow="6px 8px 0 rgba(0,0,0,0.18)" z={4}>
          <CutWord text="HOOK" x={0} y={0} fontSize={44} color="#fff" z={5} />
        </TornPanel>
        <TornPanel color={P.teal} x={700} y={620} w={260} h={90} rotate={2} shadow="6px 8px 0 rgba(0,0,0,0.18)" z={4}>
          <CutWord text="10 SEC" x={0} y={0} fontSize={34} color="#fff" z={5} />
        </TornPanel>
      </TornPanel>
      <Caption text="Write a strong hook." enter={6} />
    </>
  );
};

const FilmEditScene: React.FC = () => {
  const blocks = [30, 45, 25, 40, 35, 30];
  return (
    <>
      <TornPanel color={P.paper} x={0} y={0} w={1080} h={1920} shadow="none" z={0}>
        <CutWord text="FILM SIMPLE. EDIT TIGHT." x={70} y={220} fontSize={58} z={5} />
        <TornPanel color={P.paper} x={70} y={480} w={940} h={300} shadow="6px 8px 0 rgba(0,0,0,0.18)" z={4}>
          <div style={{ position: "absolute", left: 24, top: 20, fontFamily: "Arial", fontSize: 26, fontWeight: 900, color: P.ink }}>TIMELINE</div>
          {blocks.map((b, i) => {
            const x = 24 + (i * 940) / blocks.length - 10;
            return (
              <div key={i} style={{ position: "absolute", left: x, top: 90, width: 940 / blocks.length - 20, height: b * 2.4, backgroundColor: i % 2 ? P.cream : P.paper, border: `2px solid ${P.ink}` }}>
                <div style={{ position: "absolute", left: 8, top: 6, fontSize: 20, fontWeight: 900 }}>CUT {i + 1}</div>
              </div>
            );
          })}
          <div style={{ position: "absolute", left: "30%", top: 0, bottom: 0, width: 4, backgroundColor: P.red }} />
        </TornPanel>
      </TornPanel>
      <Caption text="Film simple. Edit tight." enter={6} />
    </>
  );
};

const PackageScene: React.FC = () => {
  return (
    <>
      <TornPanel color={P.paper} x={0} y={0} w={1080} h={1920} shadow="none" z={0}>
        <CutWord text="PACKAGE IT WELL" x={70} y={220} fontSize={58} z={5} />
        <TornPanel color={P.black} x={70} y={480} w={940} h={360} shadow="6px 8px 0 rgba(0,0,0,0.18)" z={4}>
          <div style={{ position: "absolute", inset: 0, background: "linear-gradient(135deg,#1A1A1A,#3A2A28)" }} />
          <CutWord text="HOW TO GET VIEWS" x={24} y={24} fontSize={44} color="#fff" z={5} />
        </TornPanel>
        <TornPanel color={P.red} x={700} y={860} w={260} h={80} rotate={-3} shadow="6px 8px 0 rgba(0,0,0,0.18)" z={4}>
          <CutWord text="PUBLISH" x={0} y={0} fontSize={36} color="#fff" z={5} />
        </TornPanel>
      </TornPanel>
      <Caption text="Package it well." enter={6} />
    </>
  );
};

const CTAScene: React.FC = () => {
  return (
    <>
      <AbsoluteFill style={{ backgroundColor: P.black }} />
      <CutWord text="CREATE." x={70} y={300} fontSize={120} rotate={0} z={5} />
      <CutWord text="UPLOAD." x={70} y={520} fontSize={120} rotate={0} z={5} />
      <CutWord text="GROW." x={70} y={740} fontSize={120} rotate={0} z={5} />
      <Caption text="Start simple. Stay consistent. Improve every upload." enter={6} />
    </>
  );
};

/* ---------- export ---------- */

export const YouTubeShort: React.FC = () => {
  return (
    <AbsoluteFill>
      <Halftone size={26} opacity={0.05} />
      <NoisePaper opacity={0.05} />
      <Sequence from={0} durationInFrames={150}>
        <HookScene />
      </Sequence>
      <Sequence from={150} durationInFrames={150}>
        <IdeaScene />
      </Sequence>
      <Sequence from={300} durationInFrames={150}>
        <ScriptScene />
      </Sequence>
      <Sequence from={450} durationInFrames={150}>
        <FilmEditScene />
      </Sequence>
      <Sequence from={600} durationInFrames={150}>
        <PackageScene />
      </Sequence>
      <Sequence from={750} durationInFrames={150}>
        <CTAScene />
      </Sequence>
      <Audio src={staticFile("voiceover/voiceover.mp3")} volume={1} />
      <Sequence from={0} durationInFrames={30}>
        <Audio src={staticFile("sfx/whoosh-1.wav")} volume={0.14} />
      </Sequence>
      <Sequence from={118} durationInFrames={30}>
        <Audio src={staticFile("sfx/click-soft-1.wav")} volume={0.2} />
      </Sequence>
      <Sequence from={253} durationInFrames={30}>
        <Audio src={staticFile("sfx/pop-1.wav")} volume={0.2} />
      </Sequence>
      <Sequence from={418} durationInFrames={30}>
        <Audio src={staticFile("sfx/whoosh-1.wav")} volume={0.14} />
      </Sequence>
      <Sequence from={598} durationInFrames={30}>
        <Audio src={staticFile("sfx/drop-1.wav")} volume={0.18} />
      </Sequence>
      <Sequence from={763} durationInFrames={45}>
        <Audio src={staticFile("sfx/confirm-1.wav")} volume={0.16} />
      </Sequence>
    </AbsoluteFill>
  );
};
