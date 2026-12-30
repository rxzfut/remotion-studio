import React from "react";
import { AbsoluteFill, Audio, Sequence, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { TransitionSeries, linearTiming } from "@remotion/transitions";
import { fade } from "@remotion/transitions/fade";
import { slide } from "@remotion/transitions/slide";
import { wipe } from "@remotion/transitions/wipe";
import { CameraRig } from "./fx/CameraRig";
import { TexturesOverlay } from "./fx/TexturesOverlay";
import { ChromaticImpact } from "./fx/ChromaticImpact";
import { SfxLayer, AmbientBed } from "./fx/AudioMixer";
import { getStyle } from "../styles";
import "../styles/fonts";

export type YouTubeShortProps = { styleName?: string };

const defaultStyle = getStyle("vox-editorial");
const P = { ...defaultStyle.palette, yellow: "#F2C14E", red: defaultStyle.palette.accent2, blue: "#2E5AA7", teal: "#1F8A70", olive: "#7A8C5A", cream: defaultStyle.palette.bg, paper: defaultStyle.palette.paper, ink: defaultStyle.palette.ink, black: "#111111" };
const SAFE_BOTTOM = 140; // 16:9 safe margin bottom
const SAFE_RIGHT = 180;

const Halftone: React.FC<{ opacity?: number; size?: number }> = ({ opacity = 0.08, size = 12 }) => (
  <AbsoluteFill style={{ backgroundImage: `radial-gradient(rgba(0,0,0,0.35) ${size*0.18}px, transparent ${size*0.18}px)`, backgroundSize: `${size}px ${size}px`, opacity }} />
);
const Noise: React.FC<{ opacity?: number }> = ({ opacity = 0.05 }) => (
  <AbsoluteFill style={{ opacity, backgroundImage: "repeating-linear-gradient(0deg, rgba(0,0,0,0.03) 0px, rgba(0,0,0,0.03) 1px, transparent 1px, transparent 4px)" }} />
);
const Panel: React.FC<{ color: string; x: number; y: number; w: number; h: number; rotate?: number; z?: number; children?: React.ReactNode; clip?: string; shadow?: string }> = ({ color,x,y,w,h,rotate=0,z=1,children,clip,shadow="10px 12px 0 rgba(0,0,0,0.14)" }) => (
  <div style={{ position:"absolute", left:x, top:y, width:w, height:h, backgroundColor:color, transform:`rotate(${rotate}deg)`, boxShadow:shadow, border:"3px solid rgba(0,0,0,0.10)", zIndex:z, clipPath:clip, overflow:"hidden" }}>{children}</div>
);
const Tape: React.FC<{ x:number;y:number;w?:number;h?:number;r?:number;z?:number }> = ({x,y,w=140,h=42,r=-10,z=30}) => (
  <div style={{position:"absolute",left:x,top:y,width:w,height:h,backgroundColor:"rgba(255,242,170,0.72)",border:"1px solid rgba(0,0,0,0.08)",transform:`rotate(${r}deg)`,boxShadow:"0 2px 4px rgba(0,0,0,0.08)",zIndex:z}} />
);
const Word: React.FC<{text:string;x:number;y:number;size?:number;color?:string;bg?:string;rotate?:number;px?:number;py?:number;z?:number;maxW?:number;font?:string;italic?:boolean}> = ({text,x,y,size=72,color=P.ink,bg="transparent",rotate=0,px=0,py=0,z=10,maxW,font="Impact, Arial Black, sans-serif",italic=false}) => (
  <div style={{position:"absolute",left:x,top:y,fontFamily:font,fontSize:size,lineHeight:0.95,fontWeight:900,color,backgroundColor:bg,padding:`${py}px ${px}px`,transform:`rotate(${rotate}deg)`,letterSpacing:-1,textTransform:"uppercase",zIndex:z,maxWidth:maxW,whiteSpace:"pre-line",fontStyle:italic?"italic":"normal"}}>{text}</div>
);
const Caption: React.FC<{text:string;enter?:number}> = ({text,enter=8}) => {
  const frame = useCurrentFrame(); const {fps}=useVideoConfig();
  const p = spring({frame:frame-enter,fps,config:{damping:200,stiffness:140}});
  return (
    <div style={{position:"absolute",left:120,right:120+SAFE_RIGHT,bottom:SAFE_BOTTOM,zIndex:100,transform:`translateY(${interpolate(p,[0,1],[40,0])}px)`,opacity:interpolate(p,[0,1],[0,1])}}>
      <div style={{display:"inline-block",backgroundColor:P.paper,border:`4px solid ${P.ink}`,boxShadow:"8px 8px 0 rgba(0,0,0,0.18)",padding:"18px 26px",fontFamily:"Arial Black, sans-serif",fontSize:34,lineHeight:1.2,fontWeight:900,color:P.ink,maxWidth:1200}}>{text}</div>
    </div>
  );
};

const Dome: React.FC<{x:number;y:number;scale?:number;z?:number}> = ({x,y,scale=1,z=5}) => (
  <div style={{position:"absolute",left:x,top:y,transform:`scale(${scale})`,zIndex:z}}>
    <div style={{position:"absolute",left:120,top:0,width:260,height:160,backgroundColor:P.paper,border:`5px solid ${P.ink}`,borderRadius:"260px 260px 0 0"}} />
    <div style={{position:"absolute",left:235,top:-28,width:30,height:40,backgroundColor:P.yellow,border:`4px solid ${P.ink}`,borderRadius:20}} />
    <div style={{position:"absolute",left:70,top:160,width:360,height:220,backgroundColor:"#F7F1E8",border:`5px solid ${P.ink}`}} />
    <div style={{position:"absolute",left:220,top:240,width:70,height:140,backgroundColor:"#2B2B2B",border:`4px solid ${P.ink}`,borderRadius:"40px 40px 0 0"}} />
    <div style={{position:"absolute",left:20,top:70,width:50,height:310,backgroundColor:P.paper,border:`4px solid ${P.ink}`}} />
    <div style={{position:"absolute",left:430,top:70,width:50,height:310,backgroundColor:P.paper,border:`4px solid ${P.ink}`}} />
  </div>
);

const S1Hook: React.FC = () => {
  const frame = useCurrentFrame(); const {fps}=useVideoConfig();
  const s = spring({frame,fps,config:{damping:14,stiffness:120}});
  return <AbsoluteFill style={{backgroundColor:P.cream}}>
    <Panel color={P.paper} x={80} y={70} w={1760} h={940} rotate={-0.5}><Halftone opacity={0.09}/><Noise/></Panel>
    <Tape x={860} y={50} r={-6}/>
    <Word text={"A LOVE STORY\nCARVED IN STONE"} x={160} y={160+interpolate(s,[0,1],[80,0])} size={118} rotate={-1.5}/>
    <Word text="TAJ MAHAL" x={1180} y={520} size={86} color={P.red} bg={P.yellow} px={18} py={10} rotate={2}/>
    <Dome x={180} y={430} scale={0.95}/>
    <div style={{position:"absolute",left:1180,top:700,width:520,height:18,backgroundColor:P.blue,transform:"rotate(-2deg)"}}/>
    <Caption text="On the banks of the Yamuna River, a monument rose that would change how the world sees love." />
  </AbsoluteFill>;
};

const S2Loss: React.FC = () => {
  const frame=useCurrentFrame(); const {fps}=useVideoConfig();
  const p=spring({frame:frame-10,fps,config:{damping:200,stiffness:120}});
  return <AbsoluteFill style={{backgroundColor:"#E8DDD0"}}>
    <Word text={"1631"} x={140} y={120} size={170} color={P.red} rotate={-2}/>
    <Word text={"SHAH JAHAN\nLOST MUMTAZ"} x={520} y={170} size={92} rotate={-1} maxW={1200}/>
    <Panel color={P.paper} x={140} y={430} w={760} h={360} rotate={-1.5}><Noise opacity={0.06}/>
      <div style={{padding:34,fontFamily:"Georgia,serif",fontSize:44,lineHeight:1.35,color:P.ink,fontStyle:"italic"}}>“The love of his life was gone.”</div>
      <div style={{position:"absolute",left:34,bottom:28,width:200,height:8,backgroundColor:P.red}}/>
    </Panel>
    <Panel color="#1A1A1A" x={980} y={420} w={760} h={420} rotate={1.5} z={4}>
      <div style={{position:"absolute",inset:0,background:"radial-gradient(circle at 40% 30%, #5a3a3a, #1a1a1a)"}}/>
      <div style={{position:"absolute",left:40,top:40,fontFamily:"Arial Black,sans-serif",fontSize:52,color:"#F4EBDD"}}>GRIEF</div>
      <div style={{position:"absolute",left:40,top:120,fontFamily:"Georgia,serif",fontSize:34,color:"#d8d2cd",lineHeight:1.4,maxWidth:600}}>A personal loss that would become a world wonder.</div>
    </Panel>
    <Caption text="In 1631, Shah Jahan lost Mumtaz Mahal. Grief became a vision." />
  </AbsoluteFill>;
};

const S3Vision: React.FC = () => {
  const frame=useCurrentFrame(); const {fps}=useVideoConfig();
  const p=spring({frame:frame-15,fps,config:{damping:14,stiffness:120}});
  return <AbsoluteFill style={{backgroundColor:P.cream}}>
    <Panel color={P.yellow} x={80} y={90} w={1760} h={220} rotate={-0.8} z={2}><Halftone opacity={0.06}/></Panel>
    <Word text={"A TOMB TO OUTLAST EMPIRES"} x={140} y={150} size={88} rotate={-1}/>
    <Panel color={P.paper} x={140} y={380} w={980} h={420} rotate={-1} z={3}><Noise/>
      <div style={{padding:40,fontFamily:"Georgia,serif",fontSize:42,lineHeight:1.45,color:P.ink}}>He ordered a monument so perfect it would hold memory in marble — <span style={{fontFamily:"Arial Black,sans-serif",color:P.red}}>forever.</span></div>
    </Panel>
    <Dome x={1180} y={420} scale={0.75}/>
    <Tape x={160} y={360} r={-8}/><Tape x={980} y={760} r={10}/>
    <div style={{position:"absolute",left:140,top:860,transform:`scale(${interpolate(p,[0,1],[0.8,1])}) rotate(-4deg)`,backgroundColor:P.red,color:"white",padding:"18px 28px",fontFamily:"Arial Black,sans-serif",fontSize:40,border:`4px solid ${P.ink}`,boxShadow:"8px 8px 0 rgba(0,0,0,0.15)"}}>A VISION IN MARBLE</div>
    <Caption text="He ordered a tomb so perfect it would outlast empires." />
  </AbsoluteFill>;
};

const S4Build: React.FC = () => {
  const frame=useCurrentFrame(); const {fps}=useVideoConfig();
  const items=["20+ YEARS","20,000 ARTISANS","WHITE MARBLE","JASPER • JADE • TURQUOISE"];
  return <AbsoluteFill style={{backgroundColor:"#EFE6D8"}}>
    <Word text={"BUILT BY\nTHOUSANDS"} x={140} y={120} size={110} rotate={-1.5}/>
    {items.map((t,i)=>{const p=spring({frame:frame-12-i*10,fps,config:{damping:16,stiffness:130}});
      return <Panel key={t} color={i%2===0?P.paper:P.yellow} x={900} y={120+i*190} w={860} h={150} rotate={i%2===0?1:-1} z={10+i}>
        <div style={{padding:"28px 34px",transform:`translateX(${interpolate(p,[0,1],[120,0])}px)`,opacity:p,fontFamily:"Arial Black,sans-serif",fontSize:44,color:P.ink}}>{t}</div>
      </Panel>;})}
    <Tape x={860} y={100} r={-12}/>
    <Caption text="For more than twenty years, over twenty thousand artisans carved marble and inlaid it with precious stone." />
  </AbsoluteFill>;
};

const S5Arch: React.FC = () => {
  const frame=useCurrentFrame();
  const drift = Math.sin(frame*0.03)*4;
  return <AbsoluteFill style={{backgroundColor:P.cream}}>
    <Word text={"PERFECT\nSYMMETRY"} x={1180} y={120} size={96} rotate={1}/>
    <Dome x={120} y={260} scale={1.05}/>
    <Panel color={P.paper} x={1180} y={420} w={600} h={130} rotate={-1} z={10}><div style={{padding:"24px 28px",fontFamily:"Arial Black,sans-serif",fontSize:34}}>DOME LIKE A CROWN</div></Panel>
    <Panel color="#DCEBE6" x={1220} y={580} w={560} h={130} rotate={1.5} z={10}><div style={{padding:"24px 28px",fontFamily:"Arial Black,sans-serif",fontSize:34}}>GARDENS OF PARADISE</div></Panel>
    <Panel color="#F7D9D6" x={1180} y={740} w={600} h={130} rotate={-1} z={10}><div style={{padding:"24px 28px",fontFamily:"Arial Black,sans-serif",fontSize:34}}>MINARETS LEAN OUTWARD</div></Panel>
    <div style={{position:"absolute",left:150+drift,top:330,width:50,height:310,border:`3px dashed ${P.red}`,opacity:0.5,zIndex:20}}/>
    <div style={{position:"absolute",left:610-drift,top:330,width:50,height:310,border:`3px dashed ${P.red}`,opacity:0.5,zIndex:20}}/>
    <Caption text="The great dome rises like a crown. Four gardens echo paradise. Minarets lean outward to protect it." />
  </AbsoluteFill>;
};

const S6Detail: React.FC = () => {
  const frame=useCurrentFrame(); const {fps}=useVideoConfig();
  const p=spring({frame:frame-10,fps,config:{damping:200,stiffness:120}});
  return <AbsoluteFill style={{backgroundColor:"#F3EADF"}}>
    <Word text={"DETAIL\nEVERYWHERE"} x={140} y={120} size={110} rotate={-1.5}/>
    <Panel color={P.paper} x={140} y={420} w={520} h={420} rotate={-2} z={5}><Halftone opacity={0.07}/>
      <div style={{padding:30}}><div style={{fontFamily:"Arial Black,sans-serif",fontSize:40,color:P.ink}}>CALLIGRAPHY</div><div style={{marginTop:16,fontFamily:"Georgia,serif",fontSize:30,lineHeight:1.4,color:"#444",fontStyle:"italic"}}>Sacred verses carved into marble.</div></div>
    </Panel>
    <Panel color={P.yellow} x={700} y={380} w={520} h={420} rotate={2} z={6}><Noise opacity={0.05}/>
      <div style={{padding:30}}><div style={{fontFamily:"Arial Black,sans-serif",fontSize:40,color:P.ink}}>STONE FLOWERS</div><div style={{marginTop:16,fontFamily:"Georgia,serif",fontSize:30,lineHeight:1.4,color:"#444",fontStyle:"italic"}}>Jasper and jade inlaid petal by petal.</div></div>
    </Panel>
    <Panel color="#DCEBE6" x={1260} y={440} w={520} h={420} rotate={-1} z={7}>
      <div style={{padding:30}}><div style={{fontFamily:"Arial Black,sans-serif",fontSize:40,color:P.ink}}>SYMMETRY</div><div style={{marginTop:16,fontFamily:"Georgia,serif",fontSize:30,lineHeight:1.4,color:"#444",fontStyle:"italic"}}>Every line answers another.</div></div>
    </Panel>
    <Tape x={640} y={400} r={-8}/>
    <Caption text="Every surface holds detail, from carved calligraphy to flowers made of stone." />
  </AbsoluteFill>;
};

const S7Meaning: React.FC = () => {
  const frame=useCurrentFrame(); const {fps}=useVideoConfig();
  const words=["POWER","FAITH","LOSS","MEMORY"];
  return <AbsoluteFill style={{backgroundColor:P.black}}>
    <Halftone opacity={0.06} size={16}/><Noise opacity={0.04}/>
    <Word text={"MORE THAN\nBEAUTY"} x={140} y={130} size={110} color="#F4EBDD" rotate={-1}/>
    {words.map((w,i)=>{const p=spring({frame:frame-10-i*8,fps,config:{damping:16,stiffness:130}});
      return <div key={w} style={{position:"absolute",left:160+i*380,top:520,fontFamily:"Arial Black,sans-serif",fontSize:64,color:i===2?P.red:P.yellow,transform:`translateY(${interpolate(p,[0,1],[60,0])}px) rotate(${i%2===0?-4:4}deg)`,opacity:p,border:`4px solid ${i===2?P.red:P.yellow}`,padding:"16px 18px"}}>{w}</div>;})}
    <div style={{position:"absolute",left:140,right:260,top:760,fontFamily:"Georgia,serif",fontSize:42,lineHeight:1.4,color:"#D8D2CD",fontStyle:"italic"}}>Built into architecture, felt across centuries.</div>
    <Caption text="But the Taj Mahal is more than beauty. It is power, faith, loss, and memory built into architecture." />
  </AbsoluteFill>;
};

const S8Legacy: React.FC = () => {
  const frame=useCurrentFrame(); const {fps}=useVideoConfig();
  const p=spring({frame,fps,config:{damping:14,stiffness:120}});
  return <AbsoluteFill style={{backgroundColor:P.cream}}>
    <Panel color={P.paper} x={80} y={80} w={1760} h={920} rotate={-0.4}><Halftone opacity={0.08}/><Noise/></Panel>
    <Word text={"A LOVE STORY\nIN STONE"} x={160} y={170} size={120} rotate={-1.5}/>
    <Word text={"STILL STANDING"} x={980} y={560} size={72} color={P.red} bg={P.yellow} px={18} py={10} rotate={2}/>
    <div style={{position:"absolute",left:160,top:560,fontFamily:"Georgia,serif",fontSize:42,color:"#444",lineHeight:1.4,maxWidth:700,fontStyle:"italic",opacity:interpolate(p,[0,1],[0,1])}}>Nearly four centuries later, millions still come to feel it.</div>
    <Dome x={1200} y={520} scale={0.7}/>
    <Tape x={120} y={140} r={-10}/>
    <Caption text="Nearly four centuries later, millions still cross its gates to stand before a love story carved in stone." />
  </AbsoluteFill>;
};

export const YouTubeShort: React.FC<YouTubeShortProps> = ({ styleName = "vox-editorial" }) => {
  const style = getStyle(styleName);
  const cutFrames = [0, 225, 450, 675, 900, 1110, 1320, 1530];
  const sfx = [
    { frame: 0, src: "sfx/whoosh-1.wav", volume: 0.18, duration: 20 },
    { frame: 0, src: "sfx/sub-drop.wav", volume: 0.16, duration: 30 },
    ...cutFrames.slice(1).flatMap((f) => ([
      { frame: Math.max(0, f - 24), src: "sfx/riser.wav", volume: 0.08, duration: 28 },
      { frame: Math.max(0, f - 6), src: "sfx/whoosh-1.wav", volume: 0.16, duration: 20 },
      { frame: f, src: "sfx/sub-drop.wav", volume: 0.12, duration: 24 },
      { frame: f + 4, src: "sfx/click-soft-1.wav", volume: 0.08, duration: 12 },
    ])),
    { frame: 1760, src: "sfx/confirm-1.wav", volume: 0.14, duration: 40 },
  ];

  return (
    <AbsoluteFill style={{ backgroundColor: style.palette.bg }}>
      <CameraRig
        beats={cutFrames.map((f, i) => ({ frame: f, punch: i === 0 ? 0.05 : 0.035, shake: i === 0 ? 10 : 0 }))}
        drift={style.motion.drift}
      >
        <TransitionSeries>
          <TransitionSeries.Sequence durationInFrames={240}>
            <S1Hook />
          </TransitionSeries.Sequence>
          <TransitionSeries.Transition presentation={fade()} timing={linearTiming({ durationInFrames: 15 })} />

          <TransitionSeries.Sequence durationInFrames={240}>
            <S2Loss />
          </TransitionSeries.Sequence>
          <TransitionSeries.Transition presentation={slide({ direction: "from-right" })} timing={linearTiming({ durationInFrames: 15 })} />

          <TransitionSeries.Sequence durationInFrames={240}>
            <S3Vision />
          </TransitionSeries.Sequence>
          <TransitionSeries.Transition presentation={wipe()} timing={linearTiming({ durationInFrames: 15 })} />

          <TransitionSeries.Sequence durationInFrames={240}>
            <S4Build />
          </TransitionSeries.Sequence>
          <TransitionSeries.Transition presentation={slide({ direction: "from-left" })} timing={linearTiming({ durationInFrames: 15 })} />

          <TransitionSeries.Sequence durationInFrames={240}>
            <S5Arch />
          </TransitionSeries.Sequence>
          <TransitionSeries.Transition presentation={fade()} timing={linearTiming({ durationInFrames: 15 })} />

          <TransitionSeries.Sequence durationInFrames={225}>
            <S6Detail />
          </TransitionSeries.Sequence>
          <TransitionSeries.Transition presentation={slide({ direction: "from-bottom" })} timing={linearTiming({ durationInFrames: 15 })} />

          <TransitionSeries.Sequence durationInFrames={225}>
            <S7Meaning />
          </TransitionSeries.Sequence>
          <TransitionSeries.Transition presentation={fade()} timing={linearTiming({ durationInFrames: 15 })} />

          <TransitionSeries.Sequence durationInFrames={255}>
            <S8Legacy />
          </TransitionSeries.Sequence>
        </TransitionSeries>

        <TexturesOverlay grade={style.textures.grade} grain={style.textures.grain} vignette={style.textures.vignette} halftone={style.textures.halftone} lightLeaks={[20, 340, 760, 1120, 1540]} />
        <ChromaticImpact at={0} duration={3} intensity={12} />
        <ChromaticImpact at={900} duration={3} intensity={8} />
        <ChromaticImpact at={1530} duration={4} intensity={10} />
      </CameraRig>

      {/* Voiceover */}
      <Sequence from={10}>
        <Audio src={staticFile("voiceover/voiceover.mp3")} volume={1} />
      </Sequence>

      {/* Music bed (auto-ducked feel via lower base volume) */}
      <Audio src={staticFile("music/ambient-bed.mp3")} volume={(f) => {
        // duck under VO (starts ~10s in, ends ~1750) then swell at end
        const duck = f > 20 && f < 1700 ? 0.16 : 0.30;
        const fadeIn = interpolate(f, [0, 45], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
        const fadeOut = interpolate(f, [1720, 1800], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
        return duck * fadeIn * fadeOut;
      }} />

      <SfxLayer cues={sfx} />
      <AmbientBed src="sfx/room-tone.wav" volume={style.audio.ambient} />
    </AbsoluteFill>
  );
};
