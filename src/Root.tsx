import { Composition } from "remotion";
import { YouTubeShort } from "./YouTubeShort";
import config from "../video-config.json";

export const Root: React.FC = () => {
  return (
    <Composition
      id="Main"
      component={YouTubeShort}
      durationInFrames={900}
      fps={30}
      width={1080}
      height={1920}
      defaultProps={{ styleName: (config as any).style || "vox-editorial" }}
    />
  );
};
