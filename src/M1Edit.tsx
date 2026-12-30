import React from "react";
import { AbsoluteFill, Audio, OffthreadVideo, Sequence, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { TransitionSeries, linearTiming } from "@remotion/transitions";
import { fade } from "@remotion/transitions/fade";
import { slide } from "@remotion/transitions/slide";
import { wipe } from "@remotion/transitions/wipe";
import { CameraRig } from "./fx/CameraRig";
import { TexturesOverlay } from "./fx/TexturesOverlay";
import { ChromaticImpact } from "./fx/ChromaticImpact";
import { SfxLayer } from "./fx/AudioMixer";
import { KineticLine, TrackedLabel } from "./fx/KineticText";
import { Underline } from "./fx/HandDrawn";
import { getStyle } from "../styles";
import "../styles/fonts";

export type M1Props = { styleName?: string };

const P = { cream: "#F4EBDD", paper: "#FBF5EA", ink: "#171717", red: "#D83A2D", yellow: "#F2C14E", blue: "#2E5AA7", black: "#111111" };

const PaperFrame: React.FC<{ children: React.ReactNode; rotate?: number }> = ({ children, rotate = -1 }) => (
  <div style={{ position: "absolute", inset: 60, transform: `rotate(${rotate}deg)`, boxShadow: "14px 16px 0 rgba(0,0,0,0.2)", border: `6px solid ${P.paper}`, overflow: "hidden", backgroundColor: "#000" }}>
    {children}
  </div>
);

const CaptionCard: React.FC<{ text: string; sub?: string; enter?: number }> = ({ text, sub, enter = 6 }) => {
  const frame = useCurrentFrame(); const { fps } = useVideoConfig();
  const p = spring({ frame: frame - enter, fps, config: { damping: 200, stiffness: 140 } });
  return (
    <div style={{ position: "absolute", left: 80, right: 80, bottom: 260, zIndex: 50, transform: `translateY(${interpolate(p, [0, 1], [50, 0])}px) rotate(-1deg)`, opacity: p }}>
      <div style={{ display: "inline-block", backgroundColor: P.paper, border: `5px solid ${P.ink}`, boxShadow: "10px 10px 0 rgba(0,0,0,0.18)", padding: "22px 28px", maxWidth: 820 }}>
        <div style={{ fontFamily: "Impact, Arial Black, sans-serif", fontSize: 58, lineHeight: 0.95, color: P.ink, textTransform: "uppercase" }}>{text}</div>
        {sub ? <div style={{ marginTop: 10, fontFamily: "Georgia, serif", fontSize: 30, color: "#444", fontStyle: "italic" }}>{sub}</div> : null}
      </div>
    </div>
  );
};

const Tape: React.FC<{ x:number;y:number;r?:number }> = ({x,y,r=-10}) => (
  <div style={{position:"absolute",left:x,top:y,width:140,height:44,backgroundColor:"rgba(255,242,170,0.72)",border:"1px solid rgba(0,0,0,0.08)",transform:`rotate(${r}deg)`,zIndex:60}} />
);

const Scene1: React.FC = () => {
  const frame = useCurrentFrame(); const { fps } = useVideoConfig();
  const zoom = interpolate(frame, [0, 120], [1.05, 1.0], { extrapolateRight: "clamp" });
  return <AbsoluteFill style={{ backgroundColor: P.cream }}>
    <PaperFrame rotate={-1.2}>
      <OffthreadVideo src={staticFile("m1-source.mp4")} style={{ width: "100%", height: "100%", objectFit: "cover", transform: `scale(${zoom})` }} />
      <AbsoluteFill style={{ background: "linear-gradient(to top, rgba(0,0,0,0.45), rgba(0,0,0,0.0) 45%)" }} />
    </PaperFrame>
    <Tape x={120} y={40} r={-8} /><Tape x={760} y={50} r={10} />
    <div style={{ position: "absolute", left: 90, top: 140, zIndex: 40 }}>
      <TrackedLabel text="A MOMENT OF POWER" delay={5} color="#F4EBDD" />
      <div style={{ marginTop: 16 }}>
        <KineticLine text="ALVINO" delay={8} fontSize={120} color="#F4EBDD" fontFamily="Impact, Arial Black, sans-serif" />
        <KineticLine text="CORLEONE" delay={14} fontSize={96} color={P.yellow} fontFamily="Impact, Arial Black, sans-serif" />
      </div>
    </div>
    <CaptionCard text="GRATITUDE" sub="A moment captured in motion." enter={18} />
  </AbsoluteFill>;
};

const Scene2: React.FC = () => {
  const frame = useCurrentFrame();
  const zoom = interpolate(frame, [0, 120], [1.0, 1.06], { extrapolateRight: "clamp" });
  return <AbsoluteFill style={{ backgroundColor: "#EDE3D4" }}>
    <PaperFrame rotate={1.2}>
      <OffthreadVideo src={staticFile("m1-source.mp4")} startFrom={100} style={{ width: "100%", height: "100%", objectFit: "cover", transform: `scale(${zoom}) translateX(-2%)` }} />
      <AbsoluteFill style={{ background: "linear-gradient(to top, rgba(0,0,0,0.5), rgba(0,0,0,0.0) 50%)" }} />
    </PaperFrame>
    <Tape x={760} y={45} r={8} />
    <div style={{ position: "absolute", left: 100, top: 150, zIndex: 40 }}>
      <KineticLine text="LOVE." delay={4} fontSize={110} color="#F4EBDD" fontFamily="Impact, Arial Black, sans-serif" />
      <KineticLine text="POWER." delay={12} fontSize={110} color={P.yellow} fontFamily="Impact, Arial Black, sans-serif" />
      <KineticLine text="MAGIK." delay={20} fontSize={110} color={P.red} fontFamily="Impact, Arial Black, sans-serif" />
    </div>
    <CaptionCard text="ENERGY IN MOTION" sub="Every frame carries the feeling." enter={16} />
  </AbsoluteFill>;
};

const Scene3: React.FC = () => {
  const frame = useCurrentFrame();
  const zoom = interpolate(frame, [0, 140], [1.08, 1.0], { extrapolateRight: "clamp" });
  return <AbsoluteFill style={{ backgroundColor: P.cream }}>
    <PaperFrame rotate={-0.8}>
      <OffthreadVideo src={staticFile("m1-source.mp4")} startFrom={220} style={{ width: "100%", height: "100%", objectFit: "cover", transform: `scale(${zoom})` }} />
      <AbsoluteFill style={{ background: "linear-gradient(to top, rgba(0,0,0,0.55), rgba(0,0,0,0.05) 55%)" }} />
    </PaperFrame>
    <Tape x={100} y={50} r={-10} />
    <div style={{ position: "absolute", left: 100, top: 160, zIndex: 40 }}>
      <TrackedLabel text="THE VIBE" delay={4} color="#F4EBDD" />
      <div style={{ marginTop: 16 }}>
        <KineticLine text="ENTHUSIASM" delay={8} fontSize={96} color="#F4EBDD" fontFamily="Impact, Arial Black, sans-serif" />
        <KineticLine text="VICTORY" delay={16} fontSize={110} color={P.yellow} fontFamily="Impact, Arial Black, sans-serif" highlight="VICTORY" highlightColor={P.red} />
      </div>
      <div style={{ marginTop: 10 }}><Underline width={420} color={P.yellow} delay={24} /></div>
    </div>
    <CaptionCard text="VICTORY" sub="Gratitude. Love. Power. Magik." enter={18} />
  </AbsoluteFill>;
};

const Outro: React.FC = () => {
  const frame = useCurrentFrame(); const { fps } = useVideoConfig();
  const p = spring({ frame, fps, config: { damping: 14, stiffness: 120 } });
  return <AbsoluteFill style={{ backgroundColor: P.black }}>
    <AbsoluteFill style={{ backgroundImage: `radial-gradient(rgba(255,255,255,0.08) 1.6px, transparent 1.6px)`, backgroundSize: "14px 14px", opacity: 0.5 }} />
    <div style={{ position: "absolute", left: 100, top: 420, transform: `translateY(${interpolate(p,[0,1],[60,0])}px)`, opacity: p }}>
      <div style={{ fontFamily: "Impact, Arial Black, sans-serif", fontSize: 130, lineHeight: 0.9, color: "#F4EBDD" }}>ALVINO</div>
      <div style={{ fontFamily: "Impact, Arial Black, sans-serif", fontSize: 130, lineHeight: 0.9, color: P.yellow }}>CORLEONE</div>
      <div style={{ marginTop: 30, fontFamily: "Georgia, serif", fontSize: 40, color: "#D8D2CD", fontStyle: "italic" }}>Gratitude. Love. Power. Magik. Victory.</div>
    </div>
    <div style={{ position: "absolute", right: 100, bottom: 240, border: `6px solid ${P.yellow}`, color: P.yellow, padding: "16px 24px", fontFamily: "Arial Black, sans-serif", fontSize: 34, transform: "rotate(-8deg)" }}>M1</div>
  </AbsoluteFill>;
};

export const M1Edit: React.FC<M1Props> = ({ styleName = "vox-editorial" }) => {
  const style = getStyle(styleName);
  const cutFrames = [0, 110, 225, 350];
  const sfx = cutFrames.slice(1).flatMap((f) => ([
    { frame: Math.max(0, f - 20), src: "sfx/riser.wav", volume: 0.06, duration: 24 },
    { frame: Math.max(0, f - 6), src: "sfx/whoosh-1.wav", volume: 0.12, duration: 20 },
    { frame: f, src: "sfx/sub-drop.wav", volume: 0.10, duration: 24 },
    { frame: f + 4, src: "sfx/click-soft-1.wav", volume: 0.06, duration: 12 },
  ]));
  sfx.push({ frame: 420, src: "sfx/confirm-1.wav", volume: 0.10, duration: 40 });

  return (
    <AbsoluteFill style={{ backgroundColor: P.cream }}>
      <CameraRig beats={[{ frame: 0, punch: 0.04, shake: 8 }, { frame: 110, punch: 0.03 }, { frame: 225, punch: 0.035, shake: 6 }, { frame: 350, punch: 0.04 }]} drift={0.9}>
        <TransitionSeries>
          <TransitionSeries.Sequence durationInFrames={120}><Scene1 /></TransitionSeries.Sequence>
          <TransitionSeries.Transition presentation={slide({ direction: "from-right" })} timing={linearTiming({ durationInFrames: 10 })} />
          <TransitionSeries.Sequence durationInFrames={125}><Scene2 /></TransitionSeries.Sequence>
          <TransitionSeries.Transition presentation={wipe()} timing={linearTiming({ durationInFrames: 10 })} />
          <TransitionSeries.Sequence durationInFrames={135}><Scene3 /></TransitionSeries.Sequence>
          <TransitionSeries.Transition presentation={fade()} timing={linearTiming({ durationInFrames: 10 })} />
          <TransitionSeries.Sequence durationInFrames={100}><Outro /></TransitionSeries.Sequence>
        </TransitionSeries>
        <TexturesOverlay grade={style.textures.grade} grain={style.textures.grain} vignette={style.textures.vignette} halftone={style.textures.halftone} lightLeaks={[15, 130, 260, 380]} />
        <ChromaticImpact at={0} duration={3} intensity={10} />
        <ChromaticImpact at={225} duration={3} intensity={8} />
        <ChromaticImpact at={350} duration={4} intensity={10} />
      </CameraRig>

      {/* Original video audio (kept, balanced) */}
      <Audio src={staticFile("m1-source.mp4")} volume={0.85} />

      {/* SFX */}
      <SfxLayer cues={sfx} />
    </AbsoluteFill>
  );
};
