import { Composition } from "remotion";
import { YouTubeShort } from "./YouTubeShort";

export const Root: React.FC = () => {
  return (
    <Composition
      id="Main"
      component={YouTubeShort}
      durationInFrames={900}
      fps={30}
      width={1080}
      height={1920}
    />
  );
};
