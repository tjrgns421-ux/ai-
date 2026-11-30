import React, { createContext, useContext } from "react";
import { AbsoluteFill, Easing, Html5Audio, Img, Sequence, interpolate, staticFile, useCurrentFrame } from "remotion";
import * as THREE from "three";
import { useFonts } from "../StyleFrames";
import { makeTimeline } from "../sn02/engine";
import { ProStage, ShotX as ShotB } from "./Pro3D";
import { Hdri, RealBedroom as Bedroom } from "./ProModels";
import { Presence as Shadow, ProEye as SignalEye } from "./ProSleep";
import w1 from "../../public/cm12s1/narration.words.json";
import l1 from "../../public/cm12s1/lines.json";
import w2 from "../../public/cm12s2/narration.words.json";
import l2 from "../../public/cm12s2/lines.json";

// Curious Minutes ep12 Shorts (9:16, under 30 s), cut from the long-form: 1 sleep paralysis · 2 a message from inside a dream.
const FPS = 30;
const INK = "#14151B", YEL = "#FFD23F", RED = "#FF3B30", GRN = "#2FBF71";
const cl = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const out = Easing.out(Easing.cubic);
const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);

const RAW = [[w1, l1, "cm12s1"], [w2, l2, "cm12s2"]] as const;
const B = RAW.map(([w, l, dir]) => {
  const TL = makeTimeline(w as never, l as unknown as string[], [], 45);
  const LS: number[] = [];
  let after = 0;
  for (const line of l as unknown as string[]) {
    const t = TL.timeOf(line.split(/\s+/).slice(0, 3).join(" "), after);
    LS.push(t);
    after = t + 0.01;
  }
  return { TL, LS, dir, END: TL.duration / FPS };
});
export const CMS12_FRAMES = B.map((b) => b.TL.duration);

const Box: React.FC<{ children: React.ReactNode; bg?: string; size?: number }> = ({ children, bg = "#FFFFFF", size = 64 }) => (
  <div style={{ display: "inline-block", background: bg, border: `6px solid ${INK}`, borderRadius: 26, padding: "16px 34px", boxShadow: "0 12px 0 rgba(0,0,0,0.35)", fontFamily: "Pretendard", fontWeight: 900, fontSize: size, lineHeight: 1.12, color: INK, textAlign: "center" }}>{children}</div>
);
const Top: React.FC<{ children: React.ReactNode; src?: string; y?: number }> = ({ children, src, y = 300 }) => {
  const lf = useCurrentFrame();
  return (
    <div style={{ position: "absolute", left: 50, right: 50, top: y, textAlign: "center", opacity: interpolate(lf, [0, 5], [0, 1], cl), transform: `scale(${interpolate(lf, [0, 9], [0.9, 1], { ...cl, easing: out })})` }}>
      {children}
      {src && <div style={{ marginTop: 18, fontFamily: "Pretendard", fontWeight: 800, fontSize: 28, color: "#FFFFFF", textShadow: "0 2px 10px rgba(0,0,0,0.9)", opacity: interpolate(lf, [0, 6, 105, 115], [0, 0.9, 0.9, 0], cl) }}>Source: {src}</div>}
    </div>
  );
};
const Badge: React.FC<{ text: string; color?: string }> = ({ text, color = YEL }) => (
  <div style={{ position: "absolute", left: 50, top: 150, fontFamily: "Pretendard", fontWeight: 900, fontSize: 32, color: INK, background: color, padding: "6px 18px", borderRadius: 10, border: `4px solid ${INK}` }}>{text}</div>
);
const Stamp: React.FC<{ v: "SOLVED" | "BEST GUESS" | "STILL UNKNOWN" }> = ({ v }) => {
  const lf = useCurrentFrame();
  const k = interpolate(lf, [0, 8], [2.2, 1], { ...cl, easing: Easing.out(Easing.back(1.6)) });
  const c = v === "SOLVED" ? GRN : v === "BEST GUESS" ? "#FFB020" : RED;
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: 640, textAlign: "center" }}>
      <span style={{ display: "inline-block", transform: `scale(${k}) rotate(-8deg)`, opacity: interpolate(lf, [0, 4], [0, 1], cl), border: `12px solid ${c}`, borderRadius: 26, padding: "12px 40px", fontFamily: "Pretendard", fontWeight: 900, fontSize: v === "SOLVED" ? 120 : 96, color: c, background: "rgba(10,10,14,0.75)", letterSpacing: 3 }}>{v}</span>
    </div>
  );
};
const Sprout: React.FC<{ pose: string; x?: number; y?: number; size?: number }> = ({ pose, x = 800, y = 1080, size = 250 }) => {
  const lf = useCurrentFrame();
  const s = lf / FPS;
  return <Img src={staticFile(`sprout/${pose}.png`)} style={{ position: "absolute", left: x - size / 2 + Math.sin(s * 0.7) * 24, top: y - size / 2 + Math.sin(s * 1.4) * 16 + interpolate(lf, [0, 5, 10, 14], [60, -26, 6, 0], cl), width: size, height: size, transform: `rotate(${Math.sin(s * 0.9) * 8}deg)`, filter: "drop-shadow(0 0 24px rgba(127,227,255,0.45))" }} />;
};
type ShotFn = (s: number) => ShotB;
const BakeCtx = createContext(false);
const Land: React.FC<{ shot: ShotFn; children: (s: number) => React.ReactNode; night?: boolean; badge?: string; k?: string }> = ({ shot, children, night, badge = "ILLUSTRATION · 3D models CC0", k = "" }) => {
  const bakeMode = useContext(BakeCtx);
  const lf = useCurrentFrame();
  if (bakeMode) {
    const s = 1.5;
    return night ? <ProStage shot={shot(s)} width={1080} height={1920} dark room={false} sun={0.15} ao><Hdri intensity={0.25} />{children(s)}</ProStage> : <ProStage shot={shot(s)} width={1080} height={1920} bg="#10141E" ao bloom={0}>{children(s)}</ProStage>;
  }
  const z = interpolate(lf, [0, 240], [1.03, 1.15], cl);
  return (
    <AbsoluteFill style={{ background: "#05070D", overflow: "hidden" }}>
      <Img src={staticFile(`cm12s/bake/${k}.png`)} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", transform: `scale(${z})` }} />
      <Badge text={badge} />
    </AbsoluteFill>
  );
};
const keyed = (n: number, scenes: [number, React.ReactNode][]): [number, React.ReactNode][] =>
  scenes.map(([t, el], i) => [t, React.isValidElement(el) && el.type === Land ? React.cloneElement(el as React.ReactElement<{ k?: string }>, { k: `${n}-${i}` }) : el]);
const orbit = (r: number, h: number, ly: number, a0 = 0, sp = 0.08, fov = 55): ShotFn => (s) => ({ pos: V(Math.sin(a0 + s * sp) * r, ly + h, Math.cos(a0 + s * sp) * r), look: V(0, ly, 0), fov });
const EndCard: React.FC = () => {
  const lf = useCurrentFrame();
  const inn = (d: number) => ({ opacity: interpolate(lf - d, [0, 5], [0, 1], cl), transform: `scale(${interpolate(lf - d, [0, 9], [0.9, 1], { ...cl, easing: out })})` });
  return (
    <AbsoluteFill style={{ background: `rgba(8,12,20,${interpolate(lf, [0, 8], [0, 0.55], cl)})` }}>
      <div style={{ position: "absolute", left: 60, right: 60, top: 360, textAlign: "center", ...inn(0) }}><Box size={74}><span style={{ color: RED }}>6</span> weird things your body<br />does while you sleep</Box></div>
      <div style={{ position: "absolute", left: 60, right: 60, top: 1250, textAlign: "center", ...inn(9) }}><Box bg={YEL} size={58}>Full video<br />on the channel</Box></div>
      <Img src={staticFile("sprout/excited.png")} style={{ position: "absolute", left: 660, top: 1500 + interpolate(lf, [0, 6, 12, 16], [80, -30, 8, 0], cl), width: 320, height: 320 }} />
      <div style={{ position: "absolute", left: 60, top: 1640, fontFamily: "Pretendard", fontWeight: 900, fontSize: 46, color: "#FFFFFF", opacity: interpolate(lf, [8, 14], [0, 1], cl) }}>CURIOUS MINUTES</div>
    </AbsoluteFill>
  );
};
const Captions: React.FC<{ b: (typeof B)[number] }> = ({ b }) => {
  const fr = useCurrentFrame();
  if (fr / FPS >= b.LS[b.LS.length - 1]) return null;
  const ch = b.TL.chunks;
  const i = ch.findIndex((c, k) => fr >= c.start && fr < (ch[k + 1]?.start ?? c.start + 45));
  if (i < 0) return null;
  const lf = fr - ch[i].start;
  return (
    <div style={{ position: "absolute", left: 70, right: 70, top: 1320, textAlign: "center" }}>
      <span style={{ display: "inline-block", fontFamily: "Pretendard", fontWeight: 900, fontSize: 66, letterSpacing: -1, lineHeight: 1.15, color: "#FFFFFF", background: "rgba(14,15,20,0.8)", padding: "10px 30px", borderRadius: 18, opacity: interpolate(lf, [0, 2], [0, 1], cl), transform: `translateY(${interpolate(lf, [0, 5], [14, 0], { ...cl, easing: out })}px)` }}>{ch[i].text}</span>
    </div>
  );
};

const plan = (n: number, L: number[], E: number): { scenes: [number, React.ReactNode][]; over: [number, number, React.ReactNode][] } => {
  const end = L[L.length - 1];
  const common: [number, number, React.ReactNode][] = [[end, E, <EndCard />]];
  const head: ShotFn = () => ({ pos: V(0.45, 1.2, 0.15), look: V(0, 0.72, -0.6), fov: 50 });
  if (n === 1)
    return {
      scenes: keyed(1, [
        [0, <Land shot={head} night>{(s) => <Bedroom t={s} awake={1} />}</Land>],
        [L[1], <Land shot={orbit(3.2, 1.0, 0.6, 0.5, 0.05, 55)} night>{(s) => <Bedroom t={s} awake={1}><Shadow t={s} /></Bedroom>}</Land>],
        [L[2], <Land shot={() => ({ pos: V(1.9, 1.4, 1.6), look: V(0.7, 1.1, -0.3), fov: 55 })} night>{(s) => <Bedroom t={s} awake={1}><Shadow t={s} /></Bedroom>}</Land>],
        [L[3], <Land shot={head} night>{(s) => <Bedroom t={s} awake={1} />}</Land>],
        [L[4], <Land shot={orbit(3.2, 1.0, 0.6, 1.0, 0.05, 55)} night>{(s) => <Bedroom t={s} awake={1}><Shadow t={s} o={0.5} /></Bedroom>}</Land>],
      ]),
      over: [
        [0, L[1], <Top><Box size={84}>Awake, but<br />can't move?</Box></Top>],
        [L[1], L[2], <Top src="Wikipedia"><Box size={62}>8–50% of people<br />at least once</Box></Top>],
        [L[2], L[3], <Top src="Wikipedia"><Box size={60}>sleep paralysis<br />"shadow people"</Box></Top>],
        [L[2], L[3], <Sprout pose="shock" />],
        [L[3], L[4], <Top src="Wikipedia"><Box size={56}>REM sleep + waking<br />overlap?</Box></Top>],
        [L[4], end, <Stamp v="BEST GUESS" />],
        ...common,
      ],
    };
  const eye: ShotFn = (s) => ({ pos: V(0.3 * Math.sin(s * 0.3), 0, 6.5), look: V(0, 0, 0), fov: 40 });
  return {
    scenes: keyed(2, [
      [0, <Land shot={eye}>{(s) => <SignalEye t={s} />}</Land>],
      [L[1], <Land shot={orbit(3.2, 1.0, 0.6, 0.5, 0.05, 55)} night>{(s) => <Bedroom t={s} />}</Land>],
      [L[2], <Land shot={eye}>{(s) => <SignalEye t={s} />}</Land>],
      [L[3], <Land shot={head} night>{(s) => <Bedroom t={s} />}</Land>],
      [L[4], <Land shot={eye}>{(s) => <SignalEye t={s * 2} />}</Land>],
    ]),
    over: [
      [0, L[1], <Top><Box size={80}>A message from<br />inside a dream?</Box></Top>],
      [L[1], L[2], <Top src="Wikipedia"><Box size={62}>1975 · Keith Hearne<br />and Alan Worsley</Box></Top>],
      [L[2], L[3], <Top src="Wikipedia"><Box size={58}>body can't move<br />eyes still can</Box></Top>],
      [L[2], L[3], <Sprout pose="think" />],
      [L[3], L[4], <Top src="Wikipedia"><Box size={58}>a pre-agreed<br />eye signal, recorded</Box></Top>],
      [L[4], end, <Stamp v="SOLVED" />],
      ...common,
    ],
  };
};

export const CmShort12: React.FC<{ n: number }> = ({ n }) => {
  useFonts();
  const b = B[n - 1];
  const { scenes, over } = plan(n, b.LS, b.END);
  const f = (s: number) => Math.round(s * FPS);
  return (
    <AbsoluteFill style={{ background: "#0B0D14" }}>
      {scenes.map(([t, el], k) => {
        const e = k + 1 < scenes.length ? scenes[k + 1][0] : b.END;
        return <Sequence key={k} from={f(t)} durationInFrames={Math.max(1, f(e) - f(t))} layout="none"><AbsoluteFill>{el}</AbsoluteFill></Sequence>;
      })}
      {over.map(([a, e, el], k) => (
        <Sequence key={`o${k}`} from={f(a)} durationInFrames={Math.max(1, f(e) - f(a) - 3)} layout="none"><AbsoluteFill>{el}</AbsoluteFill></Sequence>
      ))}
      <Captions b={b} />
      <Html5Audio src={staticFile(`${b.dir}/narration.mp3`)} />
    </AbsoluteFill>
  );
};

const BAKE_LIST: React.ReactNode[] = [1, 2].flatMap((n) => plan(n, [0, 1, 2, 3, 4, 5], 6).scenes.map(([, el]) => el).filter((el) => React.isValidElement(el) && el.type === Land));
export const CMS12_BAKE_COUNT = BAKE_LIST.length;
export const CmShort12Bake: React.FC = () => {
  const f = useCurrentFrame();
  return <BakeCtx.Provider value>{BAKE_LIST[f]}</BakeCtx.Provider>;
};
export const CMS12_BAKE_KEYS = [1, 2].flatMap((n) => plan(n, [0, 1, 2, 3, 4, 5], 6).scenes.filter(([, el]) => React.isValidElement(el) && el.type === Land).map(([, el]) => (el as React.ReactElement<{ k: string }>).props.k));
