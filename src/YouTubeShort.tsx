import React from "react";
import { AbsoluteFill, Audio, Sequence, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { CameraRig } from "./fx/CameraRig";
import { TexturesOverlay } from "./fx/TexturesOverlay";
import { ChromaticImpact } from "./fx/ChromaticImpact";
import { SfxLayer, AmbientBed, defaultCutSfx } from "./fx/AudioMixer";
import { getStyle } from "../styles";
import "../styles/fonts"; // load Google Fonts via @remotion/google-fonts

export type YouTubeShortProps = { styleName?: string };
const defaultStyle = getStyle("vox-editorial");
const P = { ...defaultStyle.palette, yellow: "#F2C14E", red: defaultStyle.palette.accent2, blue: "#2E5AA7", teal: "#1F8A70", olive: "#7A8C5A", cream: defaultStyle.palette.bg, paper: defaultStyle.palette.paper, ink: defaultStyle.palette.ink, black: "#111111" };

const SAFE_BOTTOM = 480;
const SAFE_RIGHT = 150;

const Halftone: React.FC<{ opacity?: number; size?: number }> = ({ opacity = 0.08, size = 12 }) => (
  <AbsoluteFill style={{ backgroundImage: `radial-gradient(rgba(0,0,0,0.35) ${size*0.18}px, transparent ${size*0.18}px)`, backgroundSize: `${size}px ${size}px`, opacity }} />
);
const NoisePaper: React.FC<{ opacity?: number }> = ({ opacity = 0.06 }) => (
  <AbsoluteFill style={{ opacity, backgroundImage: "repeating-linear-gradient(0deg, rgba(0,0,0,0.03) 0px, rgba(0,0,0,0.03) 1px, transparent 1px, transparent 4px), repeating-linear-gradient(90deg, rgba(0,0,0,0.02) 0px, rgba(0,0,0,0.02) 1px, transparent 1px, transparent 6px)" }} />
);
const TornPanel: React.FC<{ color: string; x: number; y: number; w: number; h: number; rotate?: number; shadow?: string; children?: React.ReactNode; z?: number; clip?: string }> = ({ color, x, y, w, h, rotate = 0, shadow = "8px 10px 0 rgba(0,0,0,0.13)", children, z = 1, clip }) => (
  <div style={{ position: "absolute", left: x, top: y, width: w, height: h, backgroundColor: color, transform: `rotate(${rotate}deg)`, boxShadow: shadow, border: "3px solid rgba(0,0,0,0.10)", zIndex: z, clipPath: clip, overflow: "hidden" }}>{children}</div>
);
const Tape: React.FC<{ x: number; y: number; w?: number; h?: number; rotate?: number; z?: number }> = ({ x, y, w = 130, h = 44, rotate = -12, z = 20 }) => (
  <div style={{ position: "absolute", left: x, top: y, width: w, height: h, backgroundColor: "rgba(255,242,170,0.72)", border: "1px solid rgba(0,0,0,0.08)", transform: `rotate(${rotate}deg)`, boxShadow: "0 2px 4px rgba(0,0,0,0.08)", zIndex: z }} />
);
const CutWord: React.FC<{ text: string; x: number; y: number; fontSize?: number; color?: string; bg?: string; rotate?: number; padX?: number; padY?: number; z?: number; maxWidth?: number; lineHeight?: number }> = ({ text, x, y, fontSize = 72, color = P.ink, bg = "transparent", rotate = 0, padX = 0, padY = 0, z = 10, maxWidth, lineHeight = 0.95 }) => (
  <div style={{ position: "absolute", left: x, top: y, fontFamily: "Impact, Arial Black, sans-serif", fontSize, lineHeight, fontWeight: 900, color, backgroundColor: bg, padding: `${padY}px ${padX}px`, transform: `rotate(${rotate}deg)`, letterSpacing: -1, textTransform: "uppercase", zIndex: z, maxWidth, whiteSpace: "pre-line" }}>{text}</div>
);
const Stamp: React.FC<{ text: string; x: number; y: number; rotate?: number; color?: string; size?: number; z?: number }> = ({ text, x, y, rotate = -15, color = P.red, size = 34, z = 30 }) => (
  <div style={{ position: "absolute", left: x, top: y, padding: "14px 20px", border: `6px solid ${color}`, color, fontFamily: "Arial Black, sans-serif", fontSize: size, fontWeight: 900, letterSpacing: 2, transform: `rotate(${rotate}deg)`, textTransform: "uppercase", backgroundColor: "rgba(255,255,255,0.12)", zIndex: z }}>{text}</div>
);
const Caption: React.FC<{ text: string; enter?: number }> = ({ text, enter = 6 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = spring({ frame: frame - enter, fps, config: { damping: 200, stiffness: 140 } });
  return (
    <div style={{ position: "absolute", left: 70, right: 70 + SAFE_RIGHT, bottom: SAFE_BOTTOM + 40, zIndex: 100, transform: `translateY(${interpolate(p, [0, 1], [40, 0])}px) rotate(-1deg)`, opacity: interpolate(p, [0, 1], [0, 1]) }}>
      <div style={{ display: "inline-block", backgroundColor: P.paper, border: `4px solid ${P.ink}`, boxShadow: "8px 8px 0 rgba(0,0,0,0.18)", padding: "22px 26px", fontFamily: "Arial Black, Impact, sans-serif", fontSize: 40, lineHeight: 1.2, fontWeight: 900, color: P.ink, maxWidth: 760 }}>{text}</div>
    </div>
  );
};
const PlayCutout: React.FC<{ x: number; y: number; size?: number; rotate?: number; z?: number }> = ({ x, y, size = 260, rotate = -6, z = 20 }) => (
  <div style={{ position: "absolute", left: x, top: y, width: size * 1.35, height: size, transform: `rotate(${rotate}deg)`, zIndex: z, filter: "drop-shadow(10px 10px 0 rgba(0,0,0,0.2))" }}>
    <div style={{ position: "absolute", inset: 0, backgroundColor: P.red, borderRadius: 52, border: `5px solid ${P.ink}` }} />
    <div style={{ position: "absolute", left: "50%", top: "50%", width: 0, height: 0, borderTop: `${size * 0.2}px solid transparent`, borderBottom: `${size * 0.2}px solid transparent`, borderLeft: `${size * 0.33}px solid ${P.paper}`, transform: "translate(-35%, -50%)" }} />
  </div>
);

const HookScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const slam = spring({ frame, fps, config: { damping: 14, stiffness: 160, mass: 0.8 } });
  const y = interpolate(slam, [0, 1], [120, 0]);
  return (
    <AbsoluteFill style={{ backgroundColor: P.cream }}>
      <TornPanel color={P.paper} x={60} y={120} w={960} h={1320} rotate={-1.5} shadow="14px 16px 0 rgba(0,0,0,0.16)">
        <Halftone opacity={0.09} size={14} />
        <NoisePaper />
      </TornPanel>
      <Tape x={420} y={96} rotate={-8} />
      <CutWord text={"MAKE\nYOUTUBE\nVIDEOS"} x={110} y={220 + y} fontSize={122} rotate={-2} />
      <CutWord text={"PEOPLE\nWATCH"} x={160} y={640 + y} fontSize={96} color={P.red} bg={P.yellow} padX={18} padY={10} rotate={1.5} />
      <PlayCutout x={560} y={860} size={220} rotate={-8} />
      <Stamp text="NO FLOP" x={120} y={1060} rotate={-14} />
      <div style={{ position: "absolute", left: 140, top: 980, width: 300, height: 18, backgroundColor: P.blue, transform: "rotate(-4deg)", opacity: 0.85 }} />
      <Caption text="Want to make YouTube videos people actually watch?" enter={10} />
    </AbsoluteFill>
  );
};

const IdeaScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const cards = [
    { t: "ONE IDEA", note: "Don't cram 5 topics into one video.", c: P.yellow, r: -3 },
    { t: "ONE VIEWER", note: "Talk to a specific person.", c: "#F7D9D6", r: 2.5 },
    { t: "ONE PROMISE", note: "Make the payoff obvious.", c: "#DCEBE6", r: -1.5 },
  ];
  return (
    <AbsoluteFill style={{ backgroundColor: "#EDE3D4" }}>
      <CutWord text={"PICK A\nCLEAR IDEA"} x={100} y={160} fontSize={98} rotate={-1.5} />
      {cards.map((c, i) => {
        const p = spring({ frame: frame - 10 - i * 10, fps, config: { damping: 16, stiffness: 130 } });
        const yy = interpolate(p, [0, 1], [120, 0]);
        return (
          <TornPanel key={c.t} color={c.c} x={100 + i * 30} y={500 + i * 210} w={820} h={170} rotate={c.r} shadow="10px 12px 0 rgba(0,0,0,0.12)" z={10 + i}>
            <div style={{ position: "absolute", inset: 0, transform: `translateY(${yy}px)`, padding: "26px 30px" }}>
              <div style={{ fontFamily: "Arial Black, sans-serif", fontSize: 44, fontWeight: 900, color: P.ink }}>{c.t}</div>
              <div style={{ marginTop: 10, fontFamily: "Georgia, serif", fontSize: 28, color: "#3c3c3c", fontStyle: "italic" }}>{c.note}</div>
            </div>
          </TornPanel>
        );
      })}
      <Tape x={760} y={470} rotate={12} />
      <Stamp text="FOCUS" x={720} y={1120} rotate={10} color={P.blue} />
      <Caption text="Start with one clear idea. One video, one message." enter={12} />
    </AbsoluteFill>
  );
};

const ScriptScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const pop = spring({ frame: frame - 18, fps, config: { damping: 12, stiffness: 140 } });
  return (
    <AbsoluteFill style={{ backgroundColor: P.cream }}>
      <CutWord text={"WRITE A\nSTRONG HOOK"} x={100} y={160} fontSize={96} rotate={-1} />
      <TornPanel color={P.black} x={90} y={520} w={860} h={360} rotate={-1} shadow="12px 14px 0 rgba(0,0,0,0.18)" z={5}>
        <NoisePaper opacity={0.05} />
        <div style={{ padding: "34px 34px", color: "#F5F1EA", fontFamily: "Georgia, serif", fontSize: 44, lineHeight: 1.35 }}>
          <span style={{ color: "#F2C14E", fontFamily: "Arial Black, sans-serif" }}>HOOK:</span> "Here's the mistake most creators make..."
        </div>
        <div style={{ position: "absolute", left: 34, bottom: 30, right: 34, height: 10, backgroundColor: "#333", borderRadius: 99 }}>
          <div style={{ width: `${interpolate(frame, [20, 120], [0, 78], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })}%`, height: "100%", backgroundColor: P.red, borderRadius: 99 }} />
        </div>
      </TornPanel>
      <div style={{ position: "absolute", left: 120, top: 940, transform: `scale(${interpolate(pop, [0, 1], [0.7, 1])}) rotate(-6deg)`, opacity: pop, backgroundColor: P.yellow, padding: "18px 24px", border: `4px solid ${P.ink}`, fontFamily: "Arial Black, sans-serif", fontSize: 42, fontWeight: 900, boxShadow: "8px 8px 0 rgba(0,0,0,0.15)" }}>
        WIN THE FIRST 10 SECONDS
      </div>
      <Tape x={120} y={500} rotate={-10} />
      <Tape x={760} y={830} rotate={8} />
      <Caption text="Write a strong hook. Win the first 10 seconds." enter={12} />
    </AbsoluteFill>
  );
};

const FilmEditScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const cuts = ["CLEAN SHOT", "TIGHT CUT", "GOOD PACING", "KEEP MOVING"];
  return (
    <AbsoluteFill style={{ backgroundColor: "#EFE6D8" }}>
      <CutWord text={"FILM SIMPLE.\nEDIT TIGHT."} x={100} y={150} fontSize={92} rotate={-1.5} />
      <TornPanel color={P.paper} x={90} y={500} w={860} h={520} rotate={1} shadow="12px 14px 0 rgba(0,0,0,0.14)" z={4}>
        <div style={{ padding: 26, display: "grid", gridTemplateColumns: "1fr 1fr", gap: 18 }}>
          {cuts.map((c, i) => {
            const p = spring({ frame: frame - 12 - i * 8, fps, config: { damping: 200, stiffness: 120 } });
            return (
              <div key={c} style={{ height: 210, backgroundColor: i % 2 === 0 ? "#F7F1E8" : "#EFE3D1", border: "3px solid rgba(0,0,0,0.12)", position: "relative", transform: `translateY(${interpolate(p, [0, 1], [30, 0])}px)`, opacity: p, overflow: "hidden" }}>
                <Halftone opacity={0.06} size={10} />
                <div style={{ position: "absolute", left: 16, top: 16, width: 42, height: 42, borderRadius: 99, backgroundColor: P.red }} />
                <div style={{ position: "absolute", left: 72, top: 22, fontFamily: "Arial Black, sans-serif", fontSize: 28, fontWeight: 900, color: P.ink }}>{c}</div>
                <div style={{ position: "absolute", left: 18, right: 18, bottom: 20, height: 12, backgroundColor: "#ddd2c4", borderRadius: 99 }}>
                  <div style={{ width: `${30 + i * 15}%`, height: "100%", backgroundColor: i === 2 ? P.blue : P.red, borderRadius: 99 }} />
                </div>
              </div>
            );
          })}
        </div>
      </TornPanel>
      <Stamp text="KEEP PACE" x={640} y={1030} rotate={-8} />
      <Caption text="Film simple. Edit tight. Keep the pace moving." enter={12} />
    </AbsoluteFill>
  );
};

const PackageScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = spring({ frame: frame - 10, fps, config: { damping: 16, stiffness: 120 } });
  return (
    <AbsoluteFill style={{ backgroundColor: P.cream }}>
      <CutWord text={"PACKAGE IT\nWELL"} x={100} y={150} fontSize={96} rotate={-1.5} />
      <TornPanel color="#1A1A1A" x={100} y={470} w={840} h={430} rotate={-1} shadow="14px 16px 0 rgba(0,0,0,0.2)" z={5}>
        <div style={{ position: "absolute", right: -20, top: -20, width: 220, height: 220, borderRadius: 999, backgroundColor: "rgba(216,58,45,0.22)" }} />
        <div style={{ padding: "34px 30px", color: "white", fontFamily: "Impact, Arial Black, sans-serif", fontSize: 84, lineHeight: 0.92, maxWidth: 620 }}>HOW TO GET VIEWS</div>
        <div style={{ position: "absolute", right: 34, bottom: 28, width: 110, height: 76, borderRadius: 20, backgroundColor: P.red, display: "flex", alignItems: "center", justifyContent: "center" }}>
          <div style={{ width: 0, height: 0, borderTop: "14px solid transparent", borderBottom: "14px solid transparent", borderLeft: "24px solid white", marginLeft: 6 }} />
        </div>
      </TornPanel>
      <div style={{ position: "absolute", left: 120, top: 950, width: 800, fontFamily: "Arial Black, sans-serif", fontSize: 44, lineHeight: 1.2, color: P.ink, transform: `translateY(${interpolate(p, [0, 1], [40, 0])}px)`, opacity: p }}>
        Clear title. Strong thumbnail. Real value.
      </div>
      <div style={{ position: "absolute", left: 120, top: 1100, backgroundColor: P.red, color: "white", fontFamily: "Arial Black, sans-serif", fontSize: 34, padding: "20px 34px", borderRadius: 999, boxShadow: "8px 10px 0 rgba(0,0,0,0.14)", transform: `scale(${interpolate(spring({ frame: frame - 45, fps, config: { damping: 12, stiffness: 120 } }), [0, 1], [0.7, 1])})` }}>
        PUBLISH
      </div>
      <Caption text="Package it well. Thumbnail, title, then publish." enter={12} />
    </AbsoluteFill>
  );
};

const CTAScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const words = ["CREATE.", "UPLOAD.", "GROW."];
  return (
    <AbsoluteFill style={{ backgroundColor: P.black }}>
      <Halftone opacity={0.07} size={16} />
      <NoisePaper opacity={0.04} />
      {words.map((w, i) => {
        const p = spring({ frame: frame - 8 - i * 10, fps, config: { damping: 14, stiffness: 130 } });
        return (
          <div key={w} style={{ position: "absolute", left: 100, top: 280 + i * 210, fontFamily: "Impact, Arial Black, sans-serif", fontSize: 150, lineHeight: 0.9, color: i === 2 ? P.red : "#F4EBDD", transform: `translateX(${interpolate(p, [0, 1], [120, 0])}px) rotate(${i === 1 ? -1 : 1}deg)`, opacity: p }}>{w}</div>
        );
      })}
      <div style={{ position: "absolute", left: 100, top: 980, width: interpolate(frame, [25, 70], [0, 320], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }), height: 10, backgroundColor: P.yellow }} />
      <div style={{ position: "absolute", left: 100, right: 220, top: 1040, fontFamily: "Georgia, serif", fontSize: 40, lineHeight: 1.35, color: "#D8D2CD", fontStyle: "italic" }}>
        Start simple. Stay consistent. Improve every upload.
      </div>
      <Stamp text="YOUR TURN" x={640} y={1220} rotate={-10} color={P.yellow} />
    </AbsoluteFill>
  );
};

export const YouTubeShort: React.FC<YouTubeShortProps> = ({ styleName = "vox-editorial" }) => {
  const style = getStyle(styleName);
  const cutFrames = [0, 150, 300, 450, 600, 750];
  const sfx = defaultCutSfx(cutFrames);
  return (
    <AbsoluteFill style={{ backgroundColor: style.palette.bg }}>
      <CameraRig beats={[{ frame: 0, punch: style.motion.punch, shake: 10 }, { frame: 150, punch: style.motion.punch * 0.8 }, { frame: 300, punch: style.motion.punch * 0.8 }, { frame: 450, punch: style.motion.punch * 0.8 }, { frame: 600, punch: style.motion.punch * 0.8 }, { frame: 750, punch: style.motion.punch * 1.2, shake: 12 }]} drift={style.motion.drift}>
        <Sequence from={0} durationInFrames={150}><HookScene /></Sequence>
        <Sequence from={150} durationInFrames={150}><IdeaScene /></Sequence>
        <Sequence from={300} durationInFrames={150}><ScriptScene /></Sequence>
        <Sequence from={450} durationInFrames={150}><FilmEditScene /></Sequence>
        <Sequence from={600} durationInFrames={150}><PackageScene /></Sequence>
        <Sequence from={750} durationInFrames={150}><CTAScene /></Sequence>
        <TexturesOverlay grade={style.textures.grade} grain={style.textures.grain} vignette={style.textures.vignette} halftone={style.textures.halftone} lightLeaks={[20, 320, 760]} />
        <ChromaticImpact at={0} duration={3} intensity={12} />
        <ChromaticImpact at={750} duration={4} intensity={10} />
      </CameraRig>

      {/* Voiceover (full volume) */}
      <Sequence from={8}>
        <Audio src={staticFile("voiceover/voiceover.mp3")} volume={1} />
      </Sequence>

      {/* SFX + ambience */}
      <SfxLayer cues={sfx} />
      <AmbientBed src="sfx/room-tone.wav" volume={style.audio.ambient} />
    </AbsoluteFill>
  );
};
