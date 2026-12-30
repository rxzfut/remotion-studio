export type StylePack = {
  name: "vox-editorial" | "dark-cinema" | "creator-punchy";
  palette: { bg: string; paper: string; ink: string; accent: string; accent2: string; muted: string };
  fonts: { display: string; body: string; mono: string; accentItalic?: string };
  textures: { grain: number; vignette: number; halftone: boolean; grade: "warm" | "cool" | "neutral" | "cinema" };
  motion: { drift: number; punch: number; transition: "fade" | "slide" | "whip" };
  audio: { musicBase: number; musicDuck: number; ambient: number };
};

export const VOX_EDITORIAL: StylePack = {
  name: "vox-editorial",
  palette: { bg: "#F4EBDD", paper: "#FBF5EA", ink: "#1C1C1C", accent: "#F2C14E", accent2: "#D83A2D", muted: "#6B6258" },
  fonts: { display: "Space Grotesk, Plus Jakarta Sans, Arial Black, sans-serif", body: "Plus Jakarta Sans, Inter, sans-serif", mono: "JetBrains Mono, monospace", accentItalic: "Instrument Serif, Georgia, serif" },
  textures: { grain: 0.14, vignette: 0.35, halftone: true, grade: "warm" },
  motion: { drift: 0.8, punch: 0.04, transition: "slide" },
  audio: { musicBase: 0.28, musicDuck: 0.14, ambient: 0.03 },
};

export const DARK_CINEMA: StylePack = {
  name: "dark-cinema",
  palette: { bg: "#0E1114", paper: "#171B20", ink: "#F2EEE8", accent: "#7FD6C2", accent2: "#E6A35C", muted: "#9AA3A8" },
  fonts: { display: "Anton, Oswald, Impact, sans-serif", body: "Inter, Arial, sans-serif", mono: "JetBrains Mono, monospace", accentItalic: "Instrument Serif, Georgia, serif" },
  textures: { grain: 0.22, vignette: 0.55, halftone: false, grade: "cinema" },
  motion: { drift: 1.1, punch: 0.06, transition: "fade" },
  audio: { musicBase: 0.32, musicDuck: 0.15, ambient: 0.04 },
};

export const CREATOR_PUNCHY: StylePack = {
  name: "creator-punchy",
  palette: { bg: "#FFFFFF", paper: "#F7F7F5", ink: "#111111", accent: "#FF4D2E", accent2: "#2D7DFF", muted: "#555" },
  fonts: { display: "Space Grotesk, Arial Black, sans-serif", body: "Inter, Arial, sans-serif", mono: "JetBrains Mono, monospace", accentItalic: "Instrument Serif, Georgia, serif" },
  textures: { grain: 0.10, vignette: 0.25, halftone: false, grade: "neutral" },
  motion: { drift: 1.3, punch: 0.07, transition: "whip" },
  audio: { musicBase: 0.30, musicDuck: 0.16, ambient: 0.03 },
};

export const STYLES: Record<string, StylePack> = {
  "vox-editorial": VOX_EDITORIAL,
  "dark-cinema": DARK_CINEMA,
  "creator-punchy": CREATOR_PUNCHY,
};

export function getStyle(name?: string): StylePack {
  return STYLES[name || "vox-editorial"] || VOX_EDITORIAL;
}
