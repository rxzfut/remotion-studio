import { Composition } from "remotion";
import { YouTubeShort } from "./YouTubeShort";
import { M1Edit } from "./M1Edit";
import config from "../video-config.json";

export const Root: React.FC = () => {
  return (
    <>
      <Composition
        id="Main"
        component={YouTubeShort}
        durationInFrames={1800}
        fps={30}
        width={1920}
        height={1080}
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
    </>
  );
};
