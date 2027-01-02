import React from "react";
import { AbsoluteFill, Sequence } from "remotion";
import { TransitionSeries, linearTiming } from "@remotion/transitions";
import { slide } from "@remotion/transitions/slide";
import { iris } from "@remotion/transitions/iris";
import { CameraRig } from "./fx/CameraRig";
import { TexturesOverlay } from "./fx/TexturesOverlay";
import { ChromaticImpact } from "./fx/ChromaticImpact";
import { SfxLayer, Voiceover, defaultCutSfx } from "./fx/AudioMixer";
import { CaptionTrack } from "./kola/primitives";
import { SCENE_STARTS, SCENE_DURATIONS, TRANSITION_DURATIONS } from "./kola/theme";
import { S1Hook } from "./kola/scenes/S1Hook";
import { S2Descent } from "./kola/scenes/S2Descent";
import { S3Heat } from "./kola/scenes/S3Heat";
import { S4Walls } from "./kola/scenes/S4Walls";
import { S5Perspective } from "./kola/scenes/S5Perspective";
import { S6EndCard } from "./kola/scenes/S6EndCard";

// CameraRig beats: punch-in impulses on scene changes,
// micro-shake on the 180°C heat spike.
const BEATS = [
  { frame: 0, punch: 0.05 },
  { frame: SCENE_STARTS[1], punch: 0.06 },
  { frame: SCENE_STARTS[2], punch: 0.06 },
  { frame: SCENE_STARTS[2] + 100, shake: 12 },
  { frame: SCENE_STARTS[3], punch: 0.05 },
  { frame: SCENE_STARTS[4], punch: 0.05 },
  { frame: SCENE_STARTS[5], punch: 0.05 },
];

export const KolaSuperdeep: React.FC = () => {
  return (
    <AbsoluteFill style={{ background: "#0C0D10" }}>
      <CameraRig beats={BEATS} drift={1}>
        <TransitionSeries>
          <TransitionSeries.Sequence durationInFrames={SCENE_DURATIONS[0]}>
            <S1Hook />
          </TransitionSeries.Sequence>
          <TransitionSeries.Transition
            presentation={slide({ direction: "from-bottom" })}
            timing={linearTiming({ durationInFrames: TRANSITION_DURATIONS[0] })}
          />
          <TransitionSeries.Sequence durationInFrames={SCENE_DURATIONS[1]}>
            <S2Descent />
          </TransitionSeries.Sequence>
          <TransitionSeries.Transition
            presentation={slide({ direction: "from-top" })}
            timing={linearTiming({ durationInFrames: TRANSITION_DURATIONS[1] })}
          />
          <TransitionSeries.Sequence durationInFrames={SCENE_DURATIONS[2]}>
            <S3Heat />
          </TransitionSeries.Sequence>
          <TransitionSeries.Transition
            presentation={iris({ width: 1080, height: 1920 })}
            timing={linearTiming({ durationInFrames: TRANSITION_DURATIONS[2] })}
          />
          <TransitionSeries.Sequence durationInFrames={SCENE_DURATIONS[3]}>
            <S4Walls />
          </TransitionSeries.Sequence>
          <TransitionSeries.Transition
            presentation={slide({ direction: "from-left" })}
            timing={linearTiming({ durationInFrames: TRANSITION_DURATIONS[3] })}
          />
          <TransitionSeries.Sequence durationInFrames={SCENE_DURATIONS[4]}>
            <S5Perspective />
          </TransitionSeries.Sequence>
          <TransitionSeries.Transition
            presentation={slide({ direction: "from-left" })}
            timing={linearTiming({ durationInFrames: TRANSITION_DURATIONS[4] })}
          />
          <TransitionSeries.Sequence durationInFrames={SCENE_DURATIONS[5]}>
            <S6EndCard />
          </TransitionSeries.Sequence>
        </TransitionSeries>
      </CameraRig>

      {/* Global textures overlay across the entire video. */}
      <TexturesOverlay grade="cool" grain={0.16} vignette={0.5} halftone={false} />

      {/* Chromatic impact flashes on scene changes. */}
      <ChromaticImpact at={0} duration={3} intensity={10} />
      {SCENE_STARTS.slice(1).map((f, i) => (
        <ChromaticImpact key={i} at={f} duration={3} intensity={8} />
      ))}

      {/* Phrase captions (safe zone compliant). */}
      <CaptionTrack />

      {/* Voiceover: one edge-tts MP3 per scene. */}
      {SCENE_STARTS.map((s, i) => (
        <Sequence key={i} from={s} durationInFrames={SCENE_DURATIONS[i]}>
          <Voiceover src={`voiceover/kola/scene-0${i + 1}.mp3`} />
        </Sequence>
      ))}

      {/* SFX one-shots. */}
      <SfxLayer cues={defaultCutSfx(SCENE_STARTS.slice(1))} />
    </AbsoluteFill>
  );
};
