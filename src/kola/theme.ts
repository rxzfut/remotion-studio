import { loadFont as loadOswald } from "@remotion/google-fonts/Oswald";
import { loadFont as loadInstrumentSerif } from "@remotion/google-fonts/InstrumentSerif";
import { loadFont as loadJetBrainsMono } from "@remotion/google-fonts/JetBrainsMono";

// ---- Font pairing: heavy display (Oswald), editorial italic accent
// (Instrument Serif), technical data/counters (JetBrains Mono).
const oswald = loadOswald();
const instrumentSerif = loadInstrumentSerif();
const jetBrainsMono = loadJetBrainsMono();

export const oswaldFamily: string = oswald.fontFamily;
export const instrumentSerifFamily: string = instrumentSerif.fontFamily;
export const jetBrainsMonoFamily: string = jetBrainsMono.fontFamily;

// ---- Palette (dark-cinema fused with vox-editorial precision data overlays)
export const C = {
  bg: "#0C0D10",
  slate: "#171A21",
  slate2: "#1F2430",
  bone: "#F1ECE1",
  steel: "#6E7685",
  amber: "#FF5A1F",
  amberSoft: "#FF7A45",
  red: "#D83A2D",
  grid: "rgba(241,236,225,0.06)",
  grid2: "rgba(241,236,225,0.12)",
  line: "rgba(241,236,225,0.14)",
  card: "rgba(23,26,33,0.72)",
};

// ---- Scene timeline (frames, 30 fps).
// Scene i content spans [SCENE_STARTS[i], SCENE_STARTS[i] + SCENE_DURATIONS[i]).
// Transition frames between scenes live in TRANSITION_DURATIONS.
export const SCENE_STARTS: number[] = [0, 193, 408, 640, 789, 1008];
export const SCENE_DURATIONS: number[] = [181, 203, 218, 137, 207, 182];
export const TRANSITION_DURATIONS: number[] = [12, 12, 14, 12, 12];
export const TOTAL_FRAMES: number =
  SCENE_STARTS[SCENE_STARTS.length - 1] + SCENE_DURATIONS[SCENE_DURATIONS.length - 1];

export const FPS = 30;
