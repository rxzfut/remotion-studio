import React from "react";
import {
  AbsoluteFill,
  Audio,
  Easing,
  Sequence,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";

/*
  30-second vertical (1080x1920, 30fps) promo:
  "Creating videos on YouTube"
  Scene plan (900 frames total):
    1. Hook           0-120   (0.0-4.0s)
    2. Idea           120-255 (4.0-8.5s)
    3. Hook/Script    255-420 (8.5-14.0s)
    4. Film & Edit    420-600 (14.0-20.0s)
    5. Package        600-765 (20.0-25.5s)
    6. CTA            765-900 (25.5-30.0s)
*/

const palette = {
  bg: "#F7F6F3",
  ink: "#141414",
  muted: "#5C5C5C",
  accent: "#E63224",
  softAccent: "#FDEAE8",
  card: "#FFFFFF",
  line: "#E6E2DD",
  dark: "#111111",
};

const font = {
  display: "Inter, Arial Black, Helvetica Neue, sans-serif",
  body: "Inter, Arial, Helvetica Neue, sans-serif",
};

const SafeCaption: React.FC<{
  text: string;
  sub?: string;
  enter: number;
}> = ({ text, sub, enter }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = spring({
    frame: frame - enter,
    fps,
    config: { damping: 200, stiffness: 140, mass: 0.8 },
  });
  const y = interpolate(p, [0, 1], [40, 0]);
  const opacity = interpolate(p, [0, 1], [0, 1]);

  return (
    <div
      style={{
        position: "absolute",
        left: 72,
        right: 72,
        bottom: 520, // safely above bottom 25% (480px) UI area
        transform: `translateY(${y}px)`,
        opacity,
      }}
    >
      <div
        style={{
          fontFamily: font.body,
          fontSize: 44,
          lineHeight: 1.25,
          fontWeight: 700,
          color: palette.ink,
          letterSpacing: -0.5,
        }}
      >
        {text}
      </div>
      {sub ? (
        <div
          style={{
            marginTop: 16,
            fontFamily: font.body,
            fontSize: 28,
            lineHeight: 1.35,
            fontWeight: 500,
            color: palette.muted,
          }}
        >
          {sub}
        </div>
      ) : null}
    </div>
  );
};

const Label: React.FC<{
  text: string;
  color?: string;
}> = ({ text, color = palette.accent }) => {
  return (
    <div
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: 12,
        fontFamily: font.body,
        fontSize: 24,
        fontWeight: 700,
        letterSpacing: 3,
        textTransform: "uppercase",
        color,
      }}
    >
      <div
        style={{
          width: 28,
          height: 3,
          backgroundColor: color,
          borderRadius: 2,
        }}
      />
      {text}
    </div>
  );
};

const ProgressDots: React.FC<{ active: number; total: number }> = ({
  active,
  total,
}) => {
  return (
    <div style={{ display: "flex", gap: 12 }}>
      {Array.from({ length: total }).map((_, i) => (
        <div
          key={i}
          style={{
            width: i === active ? 34 : 10,
            height: 10,
            borderRadius: 999,
            backgroundColor: i === active ? palette.accent : "#D8D3CE",
          }}
        />
      ))}
    </div>
  );
};

const SceneShell: React.FC<{
  children: React.ReactNode;
  accent?: string;
}> = ({ children, accent = palette.softAccent }) => {
  const frame = useCurrentFrame();
  const drift = interpolate(frame, [0, 300], [0, -18], {
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill style={{ backgroundColor: palette.bg, overflow: "hidden" }}>
      <div
        style={{
          position: "absolute",
          top: -120,
          right: -100,
          width: 520,
          height: 520,
          borderRadius: 999,
          backgroundColor: accent,
          transform: `translateY(${drift}px)`,
        }}
      />
      <div
        style={{
          position: "absolute",
          bottom: 420,
          left: -120,
          width: 320,
          height: 320,
          borderRadius: 999,
          border: `2px solid ${palette.line}`,
          transform: `translateY(${-drift * 0.6}px)`,
        }}
      />
      {children}
    </AbsoluteFill>
  );
};

const StepBadge: React.FC<{ n: string; title: string; active: number }> = ({
  n,
  title,
  active,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const enter = spring({
    frame,
    fps,
    config: { damping: 200, stiffness: 130 },
  });
  return (
    <div
      style={{
        position: "absolute",
        top: 150,
        left: 72,
        right: 72,
        opacity: interpolate(enter, [0, 1], [0, 1]),
        transform: `translateY(${interpolate(enter, [0, 1], [30, 0])}px)`,
      }}
    >
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
        }}
      >
        <Label text={`Step ${n}`} />
        <ProgressDots active={active} total={4} />
      </div>
      <div
        style={{
          marginTop: 34,
          fontFamily: font.display,
          fontSize: 84,
          lineHeight: 1.0,
          fontWeight: 800,
          letterSpacing: -3,
          color: palette.ink,
        }}
      >
        {title}
      </div>
    </div>
  );
};

const HookScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const titleIn = spring({
    frame,
    fps,
    config: { damping: 200, stiffness: 120, mass: 0.9 },
  });
  const lineW = interpolate(frame, [18, 45], [0, 220], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.bezier(0.16, 1, 0.3, 1),
  });
  const cardIn = spring({
    frame: frame - 20,
    fps,
    config: { damping: 200, stiffness: 110 },
  });
  const cardY = interpolate(cardIn, [0, 1], [70, 0]);
  const playScale = spring({
    frame: frame - 35,
    fps,
    config: { damping: 12, stiffness: 120, mass: 0.8 },
  });

  return (
    <SceneShell>
      <div style={{ position: "absolute", top: 170, left: 72, right: 72 }}>
        <Label text="YouTube Creator Guide" />
        <div
          style={{
            marginTop: 44,
            fontFamily: font.display,
            fontSize: 98,
            lineHeight: 0.98,
            fontWeight: 800,
            letterSpacing: -4,
            color: palette.ink,
            transform: `translateY(${interpolate(titleIn, [0, 1], [60, 0])}px)`,
            opacity: interpolate(titleIn, [0, 1], [0, 1]),
          }}
        >
          Make videos
          <br />
          people <span style={{ color: palette.accent }}>watch.</span>
        </div>
        <div
          style={{
            marginTop: 34,
            width: lineW,
            height: 6,
            borderRadius: 999,
            backgroundColor: palette.accent,
          }}
        />
      </div>

      <div
        style={{
          position: "absolute",
          left: 72,
          right: 72,
          top: 700,
          height: 560,
          borderRadius: 42,
          backgroundColor: palette.card,
          border: `1px solid ${palette.line}`,
          boxShadow: "0 20px 70px rgba(0,0,0,0.06)",
          transform: `translateY(${cardY}px)`,
          opacity: interpolate(cardIn, [0, 1], [0, 1]),
          overflow: "hidden",
        }}
      >
        <div
          style={{
            height: 64,
            borderBottom: `1px solid ${palette.line}`,
            display: "flex",
            alignItems: "center",
            padding: "0 26px",
            gap: 10,
          }}
        >
          {["#F06A5D", "#F3C14F", "#67C46D"].map((c) => (
            <div
              key={c}
              style={{ width: 14, height: 14, borderRadius: 999, backgroundColor: c }}
            />
          ))}
        </div>
        <div
          style={{
            position: "absolute",
            inset: 0,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <div
            style={{
              width: 180,
              height: 128,
              borderRadius: 36,
              backgroundColor: palette.accent,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              transform: `scale(${playScale})`,
              boxShadow: "0 16px 40px rgba(230,50,36,0.30)",
            }}
          >
            <div
              style={{
                width: 0,
                height: 0,
                borderTop: "24px solid transparent",
                borderBottom: "24px solid transparent",
                borderLeft: "40px solid white",
                marginLeft: 8,
              }}
            />
          </div>
        </div>
        <div
          style={{
            position: "absolute",
            left: 36,
            right: 36,
            bottom: 34,
            height: 14,
            backgroundColor: "#EFEAE6",
            borderRadius: 999,
            overflow: "hidden",
          }}
        >
          <div
            style={{
              width: `${interpolate(frame, [35, 110], [12, 58], {
                extrapolateLeft: "clamp",
                extrapolateRight: "clamp",
                easing: Easing.bezier(0.16, 1, 0.3, 1),
              })}%`,
              height: "100%",
              backgroundColor: palette.accent,
              borderRadius: 999,
            }}
          />
        </div>
      </div>

      <SafeCaption
        enter={10}
        text="Want to make YouTube videos people actually watch?"
        sub="Start with a simple, repeatable process."
      />
    </SceneShell>
  );
};

const IdeaScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const cards = [
    { title: "One idea", note: "Don't cram five topics into one video." },
    { title: "One viewer", note: "Speak to a specific person." },
    { title: "One promise", note: "Make the payoff clear." },
  ];

  return (
    <SceneShell accent="#F3ECE8">
      <StepBadge n="01" title={"Pick a\nclear idea."} active={0} />
      <div
        style={{
          position: "absolute",
          top: 520,
          left: 72,
          right: 72,
          display: "flex",
          flexDirection: "column",
          gap: 22,
        }}
      >
        {cards.map((c, i) => {
          const enter = spring({
            frame: frame - 12 - i * 10,
            fps,
            config: { damping: 200, stiffness: 120 },
          });
          return (
            <div
              key={c.title}
              style={{
                backgroundColor: palette.card,
                border: `1px solid ${palette.line}`,
                borderRadius: 28,
                padding: "28px 30px",
                display: "flex",
                alignItems: "center",
                gap: 24,
                transform: `translateY(${interpolate(enter, [0, 1], [50, 0])}px)`,
                opacity: interpolate(enter, [0, 1], [0, 1]),
                boxShadow: "0 10px 30px rgba(0,0,0,0.04)",
              }}
            >
              <div
                style={{
                  width: 58,
                  height: 58,
                  borderRadius: 16,
                  backgroundColor: i === 1 ? palette.accent : palette.softAccent,
                  color: i === 1 ? "white" : palette.accent,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontFamily: font.body,
                  fontSize: 26,
                  fontWeight: 800,
                  flexShrink: 0,
                }}
              >
                {i + 1}
              </div>
              <div>
                <div
                  style={{
                    fontFamily: font.body,
                    fontSize: 36,
                    fontWeight: 700,
                    color: palette.ink,
                    letterSpacing: -0.8,
                  }}
                >
                  {c.title}
                </div>
                <div
                  style={{
                    marginTop: 6,
                    fontFamily: font.body,
                    fontSize: 24,
                    color: palette.muted,
                    lineHeight: 1.3,
                  }}
                >
                  {c.note}
                </div>
              </div>
            </div>
          );
        })}
      </div>
      <SafeCaption
        enter={18}
        text="Start with one clear idea."
        sub="One video. One message. One promise."
      />
    </SceneShell>
  );
};

const ScriptScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const reveal = spring({
    frame: frame - 10,
    fps,
    config: { damping: 200, stiffness: 110 },
  });
  const cursor = Math.floor(interpolate(frame, [25, 85], [0, 28], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  }));
  const hookLine = "Here's the mistake most creators make...";
  const typed = hookLine.slice(0, cursor);
  const pulse = spring({
    frame: frame - 70,
    fps,
    config: { damping: 14, stiffness: 120, mass: 0.7 },
  });

  return (
    <SceneShell accent="#FBECEA">
      <StepBadge n="02" title={"Write a\nstrong hook."} active={1} />
      <div
        style={{
          position: "absolute",
          left: 72,
          right: 72,
          top: 540,
          transform: `translateY(${interpolate(reveal, [0, 1], [50, 0])}px)`,
          opacity: interpolate(reveal, [0, 1], [0, 1]),
        }}
      >
        <div
          style={{
            backgroundColor: palette.dark,
            color: "white",
            borderRadius: 36,
            padding: "38px 34px",
            boxShadow: "0 20px 60px rgba(0,0,0,0.16)",
          }}
        >
          <div
            style={{
              fontFamily: font.body,
              fontSize: 22,
              color: "#A8A8A8",
              letterSpacing: 2,
              textTransform: "uppercase",
              fontWeight: 700,
            }}
          >
            Script
          </div>
          <div
            style={{
              marginTop: 24,
              fontFamily: font.body,
              fontSize: 44,
              lineHeight: 1.35,
              fontWeight: 600,
              minHeight: 120,
            }}
          >
            {typed}
            <span style={{ color: palette.accent }}>{frame % 20 < 10 ? "|" : " "}</span>
          </div>
        </div>

        <div style={{ display: "flex", gap: 18, marginTop: 26 }}>
          {[
            { label: "Hook", value: "0–10 sec", hot: true },
            { label: "Payoff", value: "Clear", hot: false },
          ].map((b, i) => (
            <div
              key={b.label}
              style={{
                flex: 1,
                backgroundColor: b.hot ? palette.accent : palette.card,
                color: b.hot ? "white" : palette.ink,
                border: `1px solid ${b.hot ? palette.accent : palette.line}`,
                borderRadius: 24,
                padding: "24px 22px",
                transform:
                  b.hot ? `scale(${interpolate(pulse, [0, 1], [0.96, 1])})` : undefined,
              }}
            >
              <div
                style={{
                  fontFamily: font.body,
                  fontSize: 22,
                  fontWeight: 700,
                  letterSpacing: 1,
                  textTransform: "uppercase",
                  opacity: 0.85,
                }}
              >
                {b.label}
              </div>
              <div
                style={{
                  marginTop: 8,
                  fontFamily: font.display,
                  fontSize: 42,
                  fontWeight: 800,
                  letterSpacing: -1,
                }}
              >
                {b.value}
              </div>
            </div>
          ))}
        </div>
      </div>

      <SafeCaption
        enter={14}
        text="Write a strong hook."
        sub="Win the first 10 seconds."
      />
    </SceneShell>
  );
};

const FilmEditScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const enter = spring({
    frame,
    fps,
    config: { damping: 200, stiffness: 120 },
  });
  const cuts = [0, 28, 55, 82, 110, 138].map((start, i) => {
    const active = frame >= start && frame < start + 28;
    return { i, active };
  });
  const playhead = interpolate(frame, [10, 170], [8, 92], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <SceneShell accent="#EFEAE7">
      <StepBadge n="03" title={"Film simple.\nEdit tight."} active={2} />
      <div
        style={{
          position: "absolute",
          left: 72,
          right: 72,
          top: 540,
          opacity: interpolate(enter, [0, 1], [0, 1]),
          transform: `translateY(${interpolate(enter, [0, 1], [40, 0])}px)`,
        }}
      >
        <div
          style={{
            backgroundColor: palette.card,
            border: `1px solid ${palette.line}`,
            borderRadius: 34,
            padding: 28,
            boxShadow: "0 18px 50px rgba(0,0,0,0.05)",
          }}
        >
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "1fr 1fr 1fr",
              gap: 14,
              marginBottom: 28,
            }}
          >
            {cuts.map((c) => (
              <div
                key={c.i}
                style={{
                  height: 120,
                  borderRadius: 18,
                  backgroundColor: c.active ? palette.softAccent : "#F3EFEB",
                  border: `2px solid ${c.active ? palette.accent : "transparent"}`,
                  position: "relative",
                  overflow: "hidden",
                }}
              >
                <div
                  style={{
                    position: "absolute",
                    left: "50%",
                    top: "50%",
                    width: 0,
                    height: 0,
                    borderTop: "10px solid transparent",
                    borderBottom: "10px solid transparent",
                    borderLeft: `16px solid ${c.active ? palette.accent : "#B8B2AC"}`,
                    transform: "translate(-35%, -50%)",
                  }}
                />
              </div>
            ))}
          </div>

          <div
            style={{
              height: 84,
              backgroundColor: "#F5F1EE",
              borderRadius: 18,
              position: "relative",
              overflow: "hidden",
            }}
          >
            <div style={{ display: "flex", height: "100%", gap: 6, padding: 8 }}>
              {[18, 10, 22, 12, 16, 14, 8].map((w, i) => (
                <div
                  key={i}
                  style={{
                    width: `${w}%`,
                    backgroundColor: i % 2 === 0 ? "#E7DDD8" : "#F0D9D5",
                    borderRadius: 10,
                  }}
                />
              ))}
            </div>
            <div
              style={{
                position: "absolute",
                top: 0,
                bottom: 0,
                left: `${playhead}%`,
                width: 4,
                backgroundColor: palette.accent,
              }}
            >
              <div
                style={{
                  position: "absolute",
                  top: -8,
                  left: -10,
                  width: 24,
                  height: 24,
                  borderRadius: 999,
                  backgroundColor: palette.accent,
                }}
              />
            </div>
          </div>
        </div>

        <div
          style={{
            marginTop: 24,
            display: "flex",
            gap: 14,
          }}
        >
          {["Clean shots", "Tight cuts", "Good pacing"].map((t, i) => {
            const p = spring({
              frame: frame - 20 - i * 8,
              fps,
              config: { damping: 200, stiffness: 130 },
            });
            return (
              <div
                key={t}
                style={{
                  padding: "16px 20px",
                  borderRadius: 999,
                  backgroundColor: i === 2 ? palette.ink : palette.card,
                  color: i === 2 ? "white" : palette.ink,
                  border: `1px solid ${i === 2 ? palette.ink : palette.line}`,
                  fontFamily: font.body,
                  fontSize: 22,
                  fontWeight: 700,
                  opacity: interpolate(p, [0, 1], [0, 1]),
                  transform: `translateY(${interpolate(p, [0, 1], [20, 0])}px)`,
                }}
              >
                {t}
              </div>
            );
          })}
        </div>
      </div>

      <SafeCaption
        enter={12}
        text="Film simple. Edit tight."
        sub="Keep the pace moving so viewers stay."
      />
    </SceneShell>
  );
};

const PackageScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const thumbIn = spring({
    frame: frame - 8,
    fps,
    config: { damping: 200, stiffness: 110 },
  });
  const titleIn = spring({
    frame: frame - 28,
    fps,
    config: { damping: 200, stiffness: 120 },
  });
  const publishIn = spring({
    frame: frame - 56,
    fps,
    config: { damping: 16, stiffness: 120, mass: 0.8 },
  });

  return (
    <SceneShell accent="#F9EAE8">
      <StepBadge n="04" title={"Package &\npublish."} active={3} />
      <div
        style={{
          position: "absolute",
          top: 540,
          left: 72,
          right: 72,
        }}
      >
        <div
          style={{
            backgroundColor: palette.card,
            border: `1px solid ${palette.line}`,
            borderRadius: 34,
            padding: 24,
            boxShadow: "0 20px 60px rgba(0,0,0,0.06)",
            transform: `translateY(${interpolate(thumbIn, [0, 1], [60, 0])}px)`,
            opacity: interpolate(thumbIn, [0, 1], [0, 1]),
          }}
        >
          <div
            style={{
              height: 360,
              borderRadius: 24,
              background: "linear-gradient(135deg, #1A1A1A 0%, #3A2A28 100%)",
              position: "relative",
              overflow: "hidden",
            }}
          >
            <div
              style={{
                position: "absolute",
                right: -30,
                top: -20,
                width: 220,
                height: 220,
                borderRadius: 999,
                backgroundColor: "rgba(230,50,36,0.22)",
              }}
            />
            <div
              style={{
                position: "absolute",
                left: 28,
                top: 34,
                right: 120,
                fontFamily: font.display,
                fontSize: 62,
                lineHeight: 0.95,
                fontWeight: 800,
                color: "white",
                letterSpacing: -2,
              }}
            >
              HOW TO
              <br />
              GET VIEWS
            </div>
            <div
              style={{
                position: "absolute",
                right: 28,
                bottom: 28,
                width: 86,
                height: 62,
                borderRadius: 18,
                backgroundColor: palette.accent,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <div
                style={{
                  width: 0,
                  height: 0,
                  borderTop: "11px solid transparent",
                  borderBottom: "11px solid transparent",
                  borderLeft: "18px solid white",
                  marginLeft: 4,
                }}
              />
            </div>
          </div>

          <div
            style={{
              marginTop: 24,
              opacity: interpolate(titleIn, [0, 1], [0, 1]),
              transform: `translateY(${interpolate(titleIn, [0, 1], [20, 0])}px)`,
            }}
          >
            <div
              style={{
                fontFamily: font.body,
                fontSize: 40,
                lineHeight: 1.2,
                fontWeight: 700,
                color: palette.ink,
                letterSpacing: -1,
              }}
            >
              How to Make YouTube Videos People Actually Watch
            </div>
            <div
              style={{
                marginTop: 12,
                fontFamily: font.body,
                fontSize: 24,
                color: palette.muted,
              }}
            >
              Clear title • strong thumbnail • real value
            </div>
          </div>
        </div>

        <div
          style={{
            marginTop: 26,
            display: "flex",
            justifyContent: "center",
            transform: `scale(${publishIn})`,
          }}
        >
          <div
            style={{
              padding: "22px 42px",
              borderRadius: 999,
              backgroundColor: palette.accent,
              color: "white",
              fontFamily: font.body,
              fontSize: 30,
              fontWeight: 800,
              letterSpacing: -0.3,
              boxShadow: "0 14px 34px rgba(230,50,36,0.28)",
            }}
          >
            Publish
          </div>
        </div>
      </div>

      <SafeCaption
        enter={14}
        text="Package it well."
        sub="Thumbnail, title, then publish."
      />
    </SceneShell>
  );
};

const CTAScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const inP = spring({
    frame,
    fps,
    config: { damping: 200, stiffness: 110 },
  });
  const words = ["Create.", "Upload.", "Grow."];
  return (
    <AbsoluteFill
      style={{
        backgroundColor: palette.dark,
        overflow: "hidden",
      }}
    >
      <div
        style={{
          position: "absolute",
          top: 220,
          right: -80,
          width: 420,
          height: 420,
          borderRadius: 999,
          backgroundColor: "rgba(230,50,36,0.16)",
        }}
      />
      <div
        style={{
          position: "absolute",
          left: 72,
          right: 72,
          top: 320,
          opacity: interpolate(inP, [0, 1], [0, 1]),
          transform: `translateY(${interpolate(inP, [0, 1], [50, 0])}px)`,
        }}
      >
        <Label text="Your next video" color="#F07A72" />
        <div style={{ marginTop: 42 }}>
          {words.map((w, i) => {
            const wp = spring({
              frame: frame - 10 - i * 10,
              fps,
              config: { damping: 200, stiffness: 120 },
            });
            return (
              <div
                key={w}
                style={{
                  fontFamily: font.display,
                  fontSize: 118,
                  lineHeight: 0.98,
                  fontWeight: 800,
                  letterSpacing: -5,
                  color: i === 2 ? palette.accent : "white",
                  opacity: interpolate(wp, [0, 1], [0, 1]),
                  transform: `translateY(${interpolate(wp, [0, 1], [45, 0])}px)`,
                }}
              >
                {w}
              </div>
            );
          })}
        </div>
        <div
          style={{
            marginTop: 50,
            width: interpolate(frame, [25, 70], [0, 260], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
              easing: Easing.bezier(0.16, 1, 0.3, 1),
            }),
            height: 6,
            borderRadius: 999,
            backgroundColor: palette.accent,
          }}
        />
        <div
          style={{
            marginTop: 44,
            fontFamily: font.body,
            fontSize: 34,
            lineHeight: 1.4,
            color: "#D8D2CD",
            maxWidth: 760,
          }}
        >
          Start simple. Stay consistent. Improve every upload.
        </div>
      </div>
      <div
        style={{
          position: "absolute",
          left: 72,
          right: 72,
          bottom: 560, // above the 25% safe area
          fontFamily: font.body,
          fontSize: 24,
          color: "#9A9490",
          letterSpacing: 1,
        }}
      >
        A simple process beats random posting.
      </div>
    </AbsoluteFill>
  );
};

export const YouTubeShort: React.FC = () => {
  return (
    <AbsoluteFill style={{ backgroundColor: palette.bg }}>
      {/* TTS voiceover narration (bundled/generated as public/voiceover/voiceover.mp3). */}
      <Sequence from={8}>
        <Audio src={staticFile("voiceover/voiceover.mp3")} volume={1} />
      </Sequence>

      {/* Light sound effects (kept subtle). Files are bundled in public/sfx. */}
      <Sequence from={0} durationInFrames={30}>
        <Audio src={staticFile("sfx/whoosh-1.wav")} volume={0.18} />
      </Sequence>
      <Sequence from={118} durationInFrames={30}>
        <Audio src={staticFile("sfx/click-soft-1.wav")} volume={0.2} />
      </Sequence>
      <Sequence from={253} durationInFrames={30}>
        <Audio src={staticFile("sfx/pop-1.wav")} volume={0.2} />
      </Sequence>
      <Sequence from={418} durationInFrames={30}>
        <Audio src={staticFile("sfx/whoosh-1.wav")} volume={0.14} />
      </Sequence>
      <Sequence from={598} durationInFrames={30}>
        <Audio src={staticFile("sfx/drop-1.wav")} volume={0.18} />
      </Sequence>
      <Sequence from={763} durationInFrames={45}>
        <Audio src={staticFile("sfx/confirm-1.wav")} volume={0.16} />
      </Sequence>

      <Sequence from={0} durationInFrames={120}>
        <HookScene />
      </Sequence>
      <Sequence from={120} durationInFrames={135}>
        <IdeaScene />
      </Sequence>
      <Sequence from={255} durationInFrames={165}>
        <ScriptScene />
      </Sequence>
      <Sequence from={420} durationInFrames={180}>
        <FilmEditScene />
      </Sequence>
      <Sequence from={600} durationInFrames={165}>
        <PackageScene />
      </Sequence>
      <Sequence from={765} durationInFrames={135}>
        <CTAScene />
      </Sequence>
    </AbsoluteFill>
  );
};
