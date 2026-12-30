import { Composition } from "remotion";
import { YouTubeShort } from "./YouTubeShort";
import config from "../video-config.json";

export const Root: React.FC = () => {
  return (
    <Composition
      id="Main"
      component={YouTubeShort}
      durationInFrames={1800}
      fps={30}
      width={1920}
      height={1080}
      defaultProps={{ styleName: (config as any).style || "vox-editorial" }}
    />
  );
};
