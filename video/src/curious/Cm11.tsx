import React from "react";
import { AbsoluteFill, Easing, Html5Audio, Img, Sequence, interpolate, staticFile, useCurrentFrame } from "remotion";
import * as THREE from "three";
import { useFonts } from "../StyleFrames";
import { makeTimeline } from "../sn02/engine";
import words from "../../public/cm11/narration.words.json";
import LINES from "../../public/cm11/lines.json";
import CAPS from "../../public/cm11/caps/captures.json";
import { BodyStage, Finger, Heads, ShotB, SkinBlock, Sleeper, SneezeWiring, Torso } from "./Body3D";

// Curious Minutes ep11 "6 Weird Things Your Body Does, Explained" — list format, a verdict after each.
const FPS = 30;
const INK = "#14151B", YEL = "#FFD23F", RED = "#FF3B30", GRN = "#2FBF71", ORG = "#FFB020";
const cl = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const ease = Easing.inOut(Easing.cubic);
const out = Easing.out(Easing.cubic);
const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);

const TL = makeTimeline(words, LINES as string[], [], 75);
export const CM11_FRAMES = TL.duration;
const LS: number[] = (() => {
  const res: number[] = [];
  let after = 0;
  for (const l of LINES as string[]) {
    const t = TL.timeOf(l.split(/\s+/).slice(0, 4).join(" "), after);
    res.push(t);
    after = t + 0.01;
  }
  return res;
})();
const END = TL.duration / FPS;
const S = (i: number) => (i < LS.length ? LS[i] : END);

// ---------- overlay pieces ----------
const useIn = (d = 0) => {
  const lf = useCurrentFrame() - d;
  return { opacity: interpolate(lf, [0, 6], [0, 1], cl), transform: `translateY(${interpolate(lf, [0, 10], [24, 0], { ...cl, easing: out })}px) scale(${interpolate(lf, [0, 10], [0.94, 1], { ...cl, easing: out })})` };
};
const Badge: React.FC<{ text: string; color?: string }> = ({ text, color = YEL }) => (
  <div style={{ position: "absolute", left: 60, top: 50, fontFamily: "Pretendard", fontWeight: 900, fontSize: 28, color: INK, background: color, padding: "6px 16px", borderRadius: 10, border: `4px solid ${INK}` }}>{text}</div>
);
const Card: React.FC<{ y?: number; children: React.ReactNode; w?: number; bg?: string }> = ({ y = 170, children, w = 1300, bg = "#FFFFFF" }) => (
  <div style={{ position: "absolute", left: (1920 - w) / 2, top: y, width: w, display: "flex", justifyContent: "center", ...useIn() }}>
    <div style={{ background: bg, border: `5px solid ${INK}`, borderRadius: 26, padding: "24px 40px", boxShadow: "0 12px 0 rgba(0,0,0,0.35)", fontFamily: "Pretendard", color: INK, textAlign: "center" }}>{children}</div>
  </div>
);
const Line: React.FC<{ text: React.ReactNode; sub?: string; y?: number; size?: number }> = ({ text, sub, y = 170, size = 62 }) => (
  <Card y={y}>
    <div style={{ fontSize: size, fontWeight: 900, lineHeight: 1.15 }}>{text}</div>
    {sub && <div style={{ fontSize: 30, fontWeight: 700, marginTop: 12, opacity: 0.7 }}>{sub}</div>}
  </Card>
);
const Stat: React.FC<{ big: string; small: string; y?: number; color?: string }> = ({ big, small, y = 170, color = INK }) => (
  <Card y={y}>
    <div style={{ fontSize: 110, fontWeight: 900, lineHeight: 1, color, letterSpacing: -2 }}>{big}</div>
    <div style={{ fontSize: 34, fontWeight: 700, marginTop: 12, opacity: 0.75 }}>{small}</div>
  </Card>
);
type CapInfo = { w: number; h: number; source?: string; marks: Record<string, { x: number; y: number; w: number; h: number }[]> };
const CI = CAPS as unknown as Record<string, CapInfo>;
const Src: React.FC<{ name: string; width?: number; y?: number; hold?: number }> = ({ name, width = 1300, y = 150, hold = 105 }) => {
  const lf = useCurrentFrame();
  const c = CI[name];
  const sc = Math.min(width / c.w, 1.15);
  const w = c.w * sc;
  const k = interpolate(lf, [hold, hold + 14], [0, 1], { ...cl, easing: ease });
  const left = (1920 - w - 60) / 2, right = left + w + 70;
  return (
    <div style={{ position: "absolute", left, top: y, ...useIn() }}>
      <div style={{ background: "#FFFFFF", padding: 30, borderRadius: 18, border: `5px solid ${INK}`, boxShadow: "0 14px 0 rgba(0,0,0,0.35)", transformOrigin: "100% 0%", transform: `translate(${(1880 - right) * k}px, ${(36 - y) * k}px) scale(${1 - 0.6 * k})` }}>
        <div style={{ position: "relative", width: w, height: c.h * sc }}>
          {Object.values(c.marks).flat().map((b, i) => (
            <div key={i} style={{ position: "absolute", left: b.x * sc - 4, top: b.y * sc, height: b.h * sc, width: (b.w * sc + 8) * interpolate(lf, [12 + i * 6, 26 + i * 6], [0, 1], cl), background: YEL, opacity: 0.75, borderRadius: 6 }} />
          ))}
          <Img src={staticFile(`cm11/caps/${name}.png`)} style={{ position: "absolute", left: 0, top: 0, width: w, height: c.h * sc, mixBlendMode: "multiply" }} />
        </div>
        <div style={{ fontFamily: "Pretendard", fontWeight: 800, fontSize: 28, color: INK, opacity: 0.65, marginTop: 16 }}>Source: {c.source}</div>
      </div>
    </div>
  );
};
const Sprout: React.FC<{ pose: string; x?: number; y?: number; size?: number }> = ({ pose, x = 1500, y = 640, size = 280 }) => {
  const lf = useCurrentFrame();
  const s = lf / FPS;
  return <Img src={staticFile(`sprout/${pose}.png`)} style={{ position: "absolute", left: x + Math.sin(s * 0.7) * 30, top: y + interpolate(lf, [0, 5, 10, 14], [60, -26, 6, 0], cl) + Math.sin(s * 1.3) * 14, width: size, height: size, opacity: interpolate(lf, [0, 4], [0, 1], cl), transform: `rotate(${Math.sin(s * 0.9) * 8}deg)`, filter: "drop-shadow(0 0 26px rgba(127,227,255,0.45))" }} />;
};
type Verd = "SOLVED" | "BEST GUESS" | "STILL UNKNOWN";
const VCOL: Record<Verd, string> = { SOLVED: GRN, "BEST GUESS": ORG, "STILL UNKNOWN": RED };
const Stamp: React.FC<{ v: Verd; note?: string }> = ({ v, note }) => {
  const lf = useCurrentFrame();
  const k = interpolate(lf, [0, 8], [2.2, 1], { ...cl, easing: Easing.out(Easing.back(1.6)) });
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", background: `rgba(0,0,0,${interpolate(lf, [0, 6], [0, 0.45], cl)})` }}>
      <div style={{ transform: `scale(${k}) rotate(-8deg)`, opacity: interpolate(lf, [0, 4], [0, 1], cl), border: `14px solid ${VCOL[v]}`, borderRadius: 30, padding: "18px 60px", fontFamily: "Pretendard", fontWeight: 900, fontSize: 150, color: VCOL[v], background: "rgba(10,10,14,0.75)", letterSpacing: 4 }}>{v}</div>
      {note && <div style={{ marginTop: 50, fontFamily: "Pretendard", fontWeight: 800, fontSize: 46, color: "#FFFFFF", opacity: interpolate(lf, [10, 18], [0, 1], cl) }}>{note}</div>}
    </AbsoluteFill>
  );
};
const Chapter: React.FC<{ n: number; title: string }> = ({ n, title }) => {
  const lf = useCurrentFrame();
  return (
    <div style={{ position: "absolute", left: 120, top: 330, fontFamily: "Pretendard", color: "#FFFFFF" }}>
      <div style={{ fontSize: 200, fontWeight: 900, lineHeight: 1, color: YEL, opacity: interpolate(lf, [0, 6], [0, 1], cl), transform: `translateX(${interpolate(lf, [0, 12], [-60, 0], { ...cl, easing: out })}px)`, textShadow: "0 6px 24px rgba(0,0,0,0.6)" }}>#{n}</div>
      <div style={{ fontSize: 88, fontWeight: 900, opacity: interpolate(lf, [6, 14], [0, 1], cl), textShadow: "0 6px 24px rgba(0,0,0,0.7)" }}>{title}</div>
    </div>
  );
};

const Captions: React.FC = () => {
  const fr = useCurrentFrame();
  const ch = TL.chunks;
  const i = ch.findIndex((c, k) => fr >= c.start && fr < (ch[k + 1]?.start ?? c.start + 50));
  if (i < 0 || fr - ch[i].start > 150) return null;
  const lf = fr - ch[i].start;
  return (
    <div style={{ position: "absolute", left: 80, right: 80, bottom: 44, textAlign: "center" }}>
      <span style={{ display: "inline-block", fontFamily: "Pretendard", fontWeight: 900, fontSize: 56, letterSpacing: -1, color: "#FFFFFF", background: "rgba(14,15,20,0.78)", padding: "8px 26px", borderRadius: 14, opacity: interpolate(lf, [0, 2], [0, 1], cl), transform: `translateY(${interpolate(lf, [0, 5], [12, 0], { ...cl, easing: out })}px)` }}>{ch[i].text}</span>
    </div>
  );
};

const Photo: React.FC<{ src: string; credit: string; fit?: "cover" | "contain"; zoom?: [number, number]; origin?: string; badge?: string }> = ({ src, credit, fit = "contain", zoom = [1.02, 1.14], origin = "50% 50%", badge = "REAL IMAGE" }) => {
  const lf = useCurrentFrame();
  const k = Math.floor(lf / (CUT * FPS));
  return (
    <AbsoluteFill style={{ background: "#040407" }}>
      <Img src={staticFile(`cm11/img/${src}`)} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: fit, transform: `scale(${interpolate(lf % (CUT * FPS), [0, CUT * FPS], [zoom[0] + 0.08 * (k % 2), zoom[1] + 0.08 * (k % 2)], cl)})`, transformOrigin: k % 3 === 0 ? origin : ["35% 45%", "65% 55%"][k % 2] }} />
      <div style={{ position: "absolute", left: 60, bottom: 130, fontFamily: "Pretendard", fontWeight: 800, fontSize: 24, color: "#FFFFFF", background: "rgba(0,0,0,0.6)", padding: "6px 14px", borderRadius: 8 }}>{credit}</div>
      <Badge text={badge} color="#9FE3B0" />
    </AbsoluteFill>
  );
};

// ---------- 3D scenes ----------
const CUT = 4.5;
const vary = (shot: (s: number) => ShotB, s: number): ShotB => {
  const b = shot(s);
  const k = Math.floor(s / CUT) % 3;
  if (k === 0) return b;
  const off = b.pos.clone().sub(b.look);
  if (k === 1) off.applyAxisAngle(V(0, 1, 0), 0.5);
  else off.multiplyScalar(0.8);
  return { ...b, pos: b.look.clone().add(off) };
};
type ShotFn = (s: number) => ShotB;
const Body: React.FC<{ shot: ShotFn; children: (s: number) => React.ReactNode; badge?: string; still?: boolean; dark?: boolean }> = ({ shot, children, badge = "ILLUSTRATION · simplified", still, dark }) => {
  const s = useCurrentFrame() / FPS;
  return (
    <AbsoluteFill>
      <BodyStage shot={still ? shot(s) : vary(shot, s)} dark={dark}>{children(s)}</BodyStage>
      <Badge text={badge} />
    </AbsoluteFill>
  );
};
const orbit = (r: number, h: number, look: [number, number, number] = [0, 0, 0], a0 = 0, sp = 0.12, fov = 45): ShotFn => (s) => ({ pos: V(look[0] + Math.sin(a0 + s * sp) * r, look[1] + h, look[2] + Math.cos(a0 + s * sp) * r), look: V(...look), fov });
const Cards: React.FC<{ title: string; items: string[] }> = ({ title, items }) => {
  const lf = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: "#0B0D14" }}>
      <svg width={1920} height={1080}>
        <text x={960} y={190} textAnchor="middle" fontFamily="Pretendard" fontWeight={900} fontSize={52} fill={YEL}>{title}</text>
        {items.map((t, i) => { const on = interpolate(lf, [i * 20, i * 20 + 10], [0, 1], cl); return <g key={i} opacity={on}><rect x={360} y={260 + i * 170} width={1200} height={130} rx={24} fill="#FFFFFF" /><text x={960} y={343 + i * 170} textAnchor="middle" fontFamily="Pretendard" fontWeight={900} fontSize={50} fill={INK}>{t}</text></g>; })}
      </svg>
    </AbsoluteFill>
  );
};
const Percent: React.FC<{ lo: number; hi: number; label: string }> = ({ lo, hi, label }) => {
  const lf = useCurrentFrame();
  const n = 100, k = interpolate(lf, [0, 30], [0, 1], cl);
  return (
    <AbsoluteFill style={{ background: "#0B0D14" }}>
      <svg width={1920} height={1080}>
        {Array.from({ length: n }, (_, i) => { const x = 560 + (i % 20) * 40, y = 260 + Math.floor(i / 20) * 90; const on = i < hi * k; const c = i < lo ? YEL : i < hi ? ORG : "#2A3040"; return <g key={i}><circle cx={x} cy={y} r={13} fill={on ? c : "#2A3040"} /><rect x={x - 11} y={y + 16} width={22} height={34} rx={8} fill={on ? c : "#2A3040"} /></g>; })}
        <text x={960} y={800} textAnchor="middle" fontFamily="Pretendard" fontWeight={900} fontSize={56} fill="#FFFFFF">{label}</text>
      </svg>
      <Badge text="DIAGRAM" color="#9FE3B0" />
    </AbsoluteFill>
  );
};

// ---------- scoreboard ----------
const Scoreboard: React.FC = () => {
  const lf = useCurrentFrame();
  const rows: [number, string, Verd][] = [[71, "Hiccups", "BEST GUESS"], [72, "Wrinkly fingers", "SOLVED"], [73, "Catching a yawn", "STILL UNKNOWN"], [74, "Goosebumps", "BEST GUESS"], [75, "Sneezing at the sun", "STILL UNKNOWN"], [76, "The jolt as you fall asleep", "STILL UNKNOWN"]];
  const t0 = S(70);
  return (
    <div style={{ position: "absolute", left: 100, top: 130, width: 1500 }}>
      {rows.map(([i, name, v]) => {
        const d = (S(i) - t0) * FPS;
        return (
          <div key={i} style={{ display: "flex", alignItems: "center", gap: 28, marginBottom: 20, opacity: interpolate(lf, [d, d + 8], [0, 1], cl), transform: `translateX(${interpolate(lf, [d, d + 10], [-30, 0], { ...cl, easing: out })}px)` }}>
            <div style={{ width: 700, fontFamily: "Pretendard", fontWeight: 900, fontSize: 52, color: "#FFFFFF", textShadow: "0 4px 14px rgba(0,0,0,0.85)" }}>{name}</div>
            <div style={{ border: `6px solid ${VCOL[v]}`, color: VCOL[v], borderRadius: 14, padding: "4px 22px", fontFamily: "Pretendard", fontWeight: 900, fontSize: 42, background: "rgba(10,10,14,0.75)", rotate: "-3deg" }}>{v}</div>
          </div>
        );
      })}
    </div>
  );
};

// ---------------- the edit ----------------
export const CRED: Record<string, string> = {
  fingers: "Water-immersion wrinkling on a sole · Lincanary, public domain (Wikimedia Commons)",
  porcupine: "Porcupine quills · Gaurav Dhwaj Khadka, CC BY-SA 4.0 (Wikimedia Commons)",
  dogyawn: "Dog yawning · Picography, CC0 (Wikimedia Commons)",
  baby: "Yawning infant · Martin Falbisoner, CC BY-SA 4.0 (Wikimedia Commons)",
  cat: "Arched cats · Panini!, CC BY-SA 4.0 (Wikimedia Commons)",
  sun: "Sunlight · Harshil A, CC BY-SA 4.0 (Wikimedia Commons)",
};
const P = (k: string, zoom?: [number, number], origin?: string) => <Photo src={`${k}.jpg`} credit={CRED[k] ?? k} fit="cover" zoom={zoom} origin={origin} />;
const TORSO = (s: number) => <Torso t={s} />;
const FING = (w: number, cut = false) => (s: number) => <Finger wrinkle={Math.min(1, w + s * 0.08)} cut={cut} />;
const HEADS = (s: number) => <Heads t={s} />;
const SKIN = (lift: number) => (s: number) => <SkinBlock lift={Math.min(1, lift + s * 0.25)} />;
const SNEEZE = (s: number) => <SneezeWiring t={s} />;
const SLEEP = (s: number) => <Sleeper t={s} />;
const torsoShot = orbit(7, 0.4, [0, 0.2, 0], 0, 0.1);
const fingShot = orbit(4.6, 1.2, [0, 0, 0], 0.3, 0.1);
const headShot = (s: number): ShotB => ({ pos: V(-2 + s * 0.3, 0.6, 9), look: V(0, 0, 0), fov: 45 });
const skinShot = orbit(7, 3.2, [0, -0.3, 0], 0.6, 0.08);
const sneezeShot = (s: number): ShotB => ({ pos: V(0.6 + s * 0.05, 0.8, 8.5), look: V(0.8, 0.6, 0), fov: 50 });
const sleepShot = orbit(6.5, 3.5, [0, 0, 0], 0.7, 0.06);
const SCENES: [number, React.ReactNode][] = [
  [0, <Body shot={torsoShot}>{TORSO}</Body>],
  [S(1), <Cards title="Charles Osborne (Wikipedia)" items={["hiccups from 1922 to 1990", "68 years", "~430 million hiccups"]} />],
  [S(2), <Body shot={fingShot}>{FING(0.6)}</Body>],
  [S(3), <Body shot={headShot}>{HEADS}</Body>],
  [S(4), <Body shot={torsoShot}>{TORSO}</Body>],
  [S(6), <Body shot={(s) => ({ pos: V(0.8, 2.2, 2.2), look: V(0, 1.9, 0), fov: 45 })} still>{TORSO}</Body>],
  [S(7), <Body shot={orbit(6, 0.2, [0, 0, 0], 1.2, 0.1)}>{TORSO}</Body>],
  [S(8), <Cards title="Charles Osborne (Wikipedia)" items={["hiccups from 1922 to 1990", "68 years", "~430 million hiccups"]} />],
  [S(10), P("baby", [1.2, 1.35])],
  [S(11), <Percent lo={0} hi={2.5} label="premature babies: ~2.5% of their time hiccuping (Wikipedia)" />],
  [S(12), <Body shot={(s) => ({ pos: V(2.5, -0.4, 4.5), look: V(0.2, -0.6, 0), fov: 45 })} still>{TORSO}</Body>],
  [S(14), <Cards title="hiccups described in (Wikipedia)" items={["humans", "cats, rats, rabbits", "dogs, horses"]} />],
  [S(15), <Body shot={torsoShot}>{TORSO}</Body>],
  [S(17), <Body shot={orbit(7, 0.4, [0, 0.2, 0], 2.5, 0.1)}>{TORSO}</Body>],
  [S(19), P("fingers")],
  [S(20), <Body shot={fingShot}>{FING(0.3)}</Body>],
  [S(22), <Body shot={orbit(5, 1.2, [0, 0, 0], 1.0, 0.1)}>{FING(1, true)}</Body>],
  [S(24), P("fingers", [1.2, 1.35])],
  [S(25), <Body shot={(s) => ({ pos: V(1.2, 0.6, 3.4), look: V(0, 0.2, 0), fov: 45 })} still>{FING(0.4, true)}</Body>],
  [S(27), <Body shot={fingShot}>{FING(1)}</Body>],
  [S(28), <Cards title="does it help grip? (Wikipedia)" items={["2014: no benefit found", "2021: ~20% less force on wet objects"]} />],
  [S(29), P("fingers", [1.05, 1.15])],
  [S(30), P("baby")],
  [S(31), <Body shot={headShot}>{HEADS}</Body>],
  [S(32), <Body shot={(s) => ({ pos: V(3, 1, 7), look: V(0, 0, 0), fov: 45 })} still>{HEADS}</Body>],
  [S(33), P("dogyawn")],
  [S(35), <Body shot={headShot}>{HEADS}</Body>],
  [S(36), <Cards title="why is it contagious? (Wikipedia)" items={["empathy?", "cooling the brain?", "researchers still disagree"]} />],
  [S(38), <Body shot={(s) => ({ pos: V(-3, 1, 7), look: V(0, 0, 0), fov: 45 })} still>{HEADS}</Body>],
  [S(39), P("dogyawn", [1.2, 1.35])],
  [S(40), <Body shot={skinShot}>{SKIN(0.2)}</Body>],
  [S(42), <Body shot={skinShot}>{SKIN(0)}</Body>],
  [S(44), P("cat")],
  [S(45), P("porcupine")],
  [S(46), <Body shot={orbit(6, 2.5, [0, -0.3, 0], 1.6, 0.08)}>{SKIN(0.3)}</Body>],
  [S(48), <Body shot={orbit(5, 2.0, [0, -0.3, 0], 2.4, 0.08)}>{SKIN(1)}</Body>],
  [S(50), P("sun")],
  [S(51), <Body shot={sneezeShot} dark>{SNEEZE}</Body>],
  [S(53), <Percent lo={18} hi={35} label="18–35% of people (Wikipedia)" />],
  [S(55), P("sun", [1.2, 1.4])],
  [S(56), <Body shot={sneezeShot} dark>{SNEEZE}</Body>],
  [S(57), <Body shot={(s) => ({ pos: V(1.5, 0.5, 6), look: V(1, 0.5, 0), fov: 45 })} dark still>{SNEEZE}</Body>],
  [S(58), <Body shot={sneezeShot} dark>{SNEEZE}</Body>],
  [S(60), <Body shot={sleepShot} dark>{SLEEP}</Body>],
  [S(62), <Percent lo={10} hi={70} label="~70% at least once · ~10% every day (Wikipedia)" />],
  [S(63), <Body shot={orbit(5, 2.5, [0, 0, 0], 1.6, 0.06)} dark>{SLEEP}</Body>],
  [S(65), <Body shot={(s) => ({ pos: V(1.5, 1.2, -4.5), look: V(0, 0.3, -1.5), fov: 45 })} dark still>{SLEEP}</Body>],
  [S(67), <Body shot={sleepShot} dark>{SLEEP}</Body>],
  [S(70), <Body shot={orbit(8, 0.4, [0, 0.2, 0], 0, 0.06)}>{TORSO}</Body>],
  [S(77), <Body shot={headShot}>{HEADS}</Body>],
];
const OVER: [number, number, React.ReactNode][] = [
  [S(0), S(1), <Line text="68 years of hiccups?" size={76} y={120} />],
  [S(3), S(4), <Line text="Solved · Best guess · Still unknown" size={56} y={120} />],
  [S(4), S(5), <Chapter n={1} title="Hiccups" />],
  [S(5), S(6), <Line text="The diaphragm squeezes" sub="Wikipedia" size={66} y={120} />],
  [S(6), S(7), <Stat big="~35 ms" small="then the vocal cords close: hic (Wikipedia)" y={120} />],
  [S(7), S(8), <Line text="Usually over in under 30 minutes" sub="Wikipedia" size={62} y={120} />],
  [S(8), S(9), <Src name="hic-osborne" y={110} width={1500} />],
  [S(8), S(9), <Sprout pose="shock" x={1650} y={700} />],
  [S(9), S(10), <Line text="Over 48 hours = persistent" sub="see a doctor if it lasts · Wikipedia" size={62} y={120} />],
  [S(10), S(11), <Line text="Babies hiccup in the womb" sub="Wikipedia" size={66} y={120} />],
  [S(12), S(13), <Src name="hic-burp" y={110} width={1500} />],
  [S(15), S(16), <Line text="A leftover from gill breathing?" sub="tadpoles gulp with a similar reflex (Wikipedia)" size={60} y={120} />],
  [S(17), S(18), <Sprout pose="think" x={1650} y={700} />],
  [S(18), S(19), <Stamp v="BEST GUESS" note="Maybe a built-in burp for babies." />],
  [S(19), S(20), <Chapter n={2} title="Wrinkly fingers" />],
  [S(21), S(22), <Line text="Skin soaks up water?" sub="the old explanation" size={66} y={120} />],
  [S(22), S(24), <Src name="wrinkle-1935" y={110} width={1300} />],
  [S(25), S(26), <Line text="Nerves → blood vessels tighten" sub="Wikipedia" size={62} y={120} />],
  [S(27), S(28), <Line text="A bedside test for nerve damage" sub="Wikipedia" size={62} y={120} />],
  [S(29), S(30), <Stamp v="SOLVED" note="How: your nerves. Why: still debated." />],
  [S(30), S(31), <Chapter n={3} title="Catching a yawn" />],
  [S(31), S(32), <Sprout pose="think" x={1650} y={700} />],
  [S(32), S(33), <Line text={"\u201cOne man's yawning makes another yawn\u201d"} sub="Erasmus, 1508 (Wikipedia)" size={56} y={120} />],
  [S(33), S(34), <Stat big="21 of 29" small="dogs yawned after a stranger yawned (Wikipedia)" y={120} />],
  [S(34), S(35), <Line text="Puppies under ~7 months: immune" sub="Wikipedia" size={62} y={120} />],
  [S(35), S(36), <Line text="Wolves and budgerigars too" sub="Wikipedia" size={66} y={120} />],
  [S(37), S(38), <Line text="2007: cold packs → fewer yawns" sub="Wikipedia" size={62} y={120} />],
  [S(39), S(40), <Stamp v="STILL UNKNOWN" note="We catch yawns. Nobody knows exactly why." />],
  [S(40), S(41), <Chapter n={4} title="Goosebumps" />],
  [S(42), S(43), <Line text="A tiny muscle at each hair" sub="arrector pili (Wikipedia)" size={64} y={120} />],
  [S(43), S(44), <Line text="Fight-or-flight nerves" sub="Wikipedia" size={66} y={120} />],
  [S(45), S(46), <Line text="Cats, porcupines, sea otters" sub="Wikipedia" size={66} y={120} />],
  [S(46), S(47), <Src name="goose-vestigial" y={110} width={1200} />],
  [S(48), S(49), <Line text="Emotional goosebumps: not well understood" sub="Wikipedia" size={56} y={120} />],
  [S(49), S(50), <Stamp v="BEST GUESS" note="A leftover from our furry past." />],
  [S(50), S(51), <Chapter n={5} title="Sneezing at the sun" />],
  [S(52), S(53), <Line text={"Photic sneeze reflex · \u201cpepper on the sun\u201d"} sub="Wikipedia" size={56} y={120} />],
  [S(54), S(55), <Src name="sneeze-aristotle" y={110} width={1500} />],
  [S(55), S(56), <Line text="Triggered by a change in light" sub="not heat (Wikipedia)" size={64} y={120} />],
  [S(56), S(57), <Line text="Crossed nerve signals?" sub="Henry Everett, 1964 (Wikipedia)" size={64} y={120} />],
  [S(57), S(58), <Line text="A real risk for pilots" sub="Wikipedia" size={66} y={120} />],
  [S(59), S(60), <Stamp v="STILL UNKNOWN" note="Real and inherited. Mechanism unclear." />],
  [S(60), S(61), <Chapter n={6} title="The jolt as you fall asleep" />],
  [S(61), S(62), <Sprout pose="shock" x={1650} y={700} />],
  [S(63), S(64), <Line text="Stress · caffeine · late exercise · little sleep" sub="American Academy of Sleep Medicine (Wikipedia)" size={50} y={120} />],
  [S(66), S(67), <Line text="The brain thinks you're falling?" sub="one theory (Wikipedia)" size={62} y={120} />],
  [S(67), S(68), <Line text="Falling out of trees?" sub="a primate reflex, one researcher's idea (Wikipedia)" size={64} y={120} />],
  [S(68), S(69), <Src name="jerk-theories" y={110} width={1300} />],
  [S(69), S(70), <Stamp v="STILL UNKNOWN" note="A common jolt with no proven cause." />],
  [S(70), S(77), <Scoreboard />],
  [S(78), S(79), <Line text="Images credited on screen · 3D scenes are illustrations" size={44} y={140} />],
  [S(79), END, <Line text="Which one do you do?" size={76} sub="tell me in the comments" y={140} />],
  [S(79), END, <Sprout pose="excited" x={1500} y={620} />],
];

export const Cm11Full: React.FC = () => {
  useFonts();
  const f = (s: number) => Math.round(s * FPS);
  const sc = [...SCENES].sort((a, b) => a[0] - b[0]);
  return (
    <AbsoluteFill style={{ background: "#1B2433" }}>
      {sc.map(([t, el], k) => {
        const end = k + 1 < sc.length ? sc[k + 1][0] : END;
        return (
          <Sequence key={k} from={f(t)} durationInFrames={Math.max(1, f(end) - f(t))} layout="none">
            <AbsoluteFill>{el}</AbsoluteFill>
          </Sequence>
        );
      })}
      {OVER.map(([a, b, el], k) => (
        <Sequence key={`o${k}`} from={f(a)} durationInFrames={Math.max(1, f(b) - f(a) - 4)} layout="none">
          <AbsoluteFill>{el}</AbsoluteFill>
        </Sequence>
      ))}
      <Html5Audio src={staticFile("cm11/narration.mp3")} />
      <Captions />
      <div style={{ position: "absolute", right: 40, bottom: 130, fontFamily: "Pretendard", fontWeight: 900, fontSize: 22, color: INK, background: "rgba(255,255,255,0.85)", padding: "5px 12px", borderRadius: 8 }}>CURIOUS MINUTES</div>
    </AbsoluteFill>
  );
};
