import { Composition } from "remotion";

const Main: React.FC = () => {
  return (
    <div
      style={{
        flex: 1,
        backgroundColor: "#111111",
        color: "#ffffff",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        fontSize: 60,
        fontFamily: "sans-serif",
      }}
    >
      Ready
    </div>
  );
};

export const Root: React.FC = () => {
  return (
    <Composition
      id="Main"
      component={Main}
      durationInFrames={150}
      fps={30}
      width={1920}
      height={1080}
    />
  );
};
