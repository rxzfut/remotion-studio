import { loadFont as loadInter } from "@remotion/google-fonts/Inter";
import { loadFont as loadSpaceGrotesk } from "@remotion/google-fonts/SpaceGrotesk";
import { loadFont as loadPlusJakarta } from "@remotion/google-fonts/PlusJakartaSans";
import { loadFont as loadJetBrains } from "@remotion/google-fonts/JetBrainsMono";
import { loadFont as loadInstrumentSerif } from "@remotion/google-fonts/InstrumentSerif";
import { loadFont as loadAnton } from "@remotion/google-fonts/Anton";
import { loadFont as loadOswald } from "@remotion/google-fonts/Oswald";
import { loadFont as loadSyne } from "@remotion/google-fonts/Syne";

export const inter = loadInter();
export const spaceGrotesk = loadSpaceGrotesk();
export const plusJakarta = loadPlusJakarta();
export const jetBrains = loadJetBrains();
export const instrumentSerif = loadInstrumentSerif();
export const anton = loadAnton();
export const oswald = loadOswald();
export const syne = loadSyne();

export const fontFamilies = {
  inter: inter.fontFamily,
  spaceGrotesk: spaceGrotesk.fontFamily,
  plusJakarta: plusJakarta.fontFamily,
  jetBrains: jetBrains.fontFamily,
  instrumentSerif: instrumentSerif.fontFamily,
  anton: anton.fontFamily,
  oswald: oswald.fontFamily,
  syne: syne.fontFamily,
};
