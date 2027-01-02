import { Composition } from "remotion";
import { YouTubeShort } from "./YouTubeShort";
import { M1Edit } from "./M1Edit";
import { KolaSuperdeep } from "./KolaSuperdeep";
import { TOTAL_FRAMES } from "./kola/theme";
import config from "../video-config.json";

export const Root: React.FC = () => {
  return (
    <>
      <Composition
        id="Main"
        component={YouTubeShort}
        durationInFrames={900}
        fps={30}
        width={1080}
        height={1920}
        defaultProps={{ styleName: (config as any).style || "vox-editorial" }}
      />
      <Composition
        id="M1Edit"
        component={M1Edit}
        durationInFrames={450}
        fps={30}
        width={1080}
        height={1920}
        defaultProps={{ styleName: (config as any).style || "vox-editorial" }}
      />
      <Composition
        id="KolaSuperdeep"
        component={KolaSuperdeep}
        durationInFrames={TOTAL_FRAMES}
        fps={30}
        width={1080}
        height={1920}
        defaultProps={{}}
      />
    </>
  );
};
