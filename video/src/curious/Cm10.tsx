import React from "react";
import { AbsoluteFill, Easing, Html5Audio, Img, Sequence, interpolate, staticFile, useCurrentFrame } from "remotion";
import * as THREE from "three";
import { useFonts } from "../StyleFrames";
import { makeTimeline } from "../sn02/engine";
import words from "../../public/cm10/narration.words.json";
import LINES from "../../public/cm10/lines.json";
import CAPS from "../../public/cm10/caps/captures.json";
import { LandStage, ShotP } from "./Places3D";
import { BallLightning, BigEar, BoomLake, Steve, Storm, Taiga } from "./Sky3D";

// Curious Minutes ep10 "6 Strange Things in the Sky, Explained" — list format, a verdict after each.
const FPS = 30;
const INK = "#14151B", YEL = "#FFD23F", RED = "#FF3B30", GRN = "#2FBF71", ORG = "#FFB020";
const cl = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const ease = Easing.inOut(Easing.cubic);
const out = Easing.out(Easing.cubic);
const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);

const TL = makeTimeline(words, LINES as string[], [], 75);
export const CM10_FRAMES = TL.duration;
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
          <Img src={staticFile(`cm10/caps/${name}.png`)} style={{ position: "absolute", left: 0, top: 0, width: w, height: c.h * sc, mixBlendMode: "multiply" }} />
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
      <Img src={staticFile(`cm10/img/${src}`)} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: fit, transform: `scale(${interpolate(lf % (CUT * FPS), [0, CUT * FPS], [zoom[0] + 0.08 * (k % 2), zoom[1] + 0.08 * (k % 2)], cl)})`, transformOrigin: k % 3 === 0 ? origin : ["35% 45%", "65% 55%"][k % 2] }} />
      <div style={{ position: "absolute", left: 60, bottom: 130, fontFamily: "Pretendard", fontWeight: 800, fontSize: 24, color: "#FFFFFF", background: "rgba(0,0,0,0.6)", padding: "6px 14px", borderRadius: 8 }}>{credit}</div>
      <Badge text={badge} color="#9FE3B0" />
    </AbsoluteFill>
  );
};

// ---------- 3D scenes ----------
const CUT = 4.5;
const vary = (shot: (s: number) => ShotP, s: number): ShotP => {
  const b = shot(s);
  const k = Math.floor(s / CUT) % 3;
  if (k === 0) return b;
  const off = b.pos.clone().sub(b.look);
  if (k === 1) off.applyAxisAngle(V(0, 1, 0), 0.7);
  else off.multiplyScalar(1.35).add(V(0, off.length() * 0.15, 0));
  return { ...b, pos: b.look.clone().add(off) };
};
type ShotFn = (s: number) => ShotP;
const Land: React.FC<{ shot: ShotFn; children: (s: number) => React.ReactNode; badge?: string; still?: boolean; night?: boolean; sky?: string; fogFar?: number }> = ({ shot, children, badge = "ILLUSTRATION · not to scale", still, night, sky, fogFar }) => {
  const s = useCurrentFrame() / FPS;
  return (
    <AbsoluteFill>
      <LandStage shot={still ? shot(s) : vary(shot, s)} night={night} sky={sky} fogFar={fogFar ?? 3000}>{children(s)}</LandStage>
      <Badge text={badge} />
    </AbsoluteFill>
  );
};
const orbit = (r: number, h: number, look: [number, number, number] = [0, 0, 0], a0 = 0, sp = 0.05, fov = 45): ShotFn => (s) => ({ pos: V(look[0] + Math.sin(a0 + s * sp) * r, look[1] + h, look[2] + Math.cos(a0 + s * sp) * r), look: V(...look), fov });
const top = (h: number, fov = 45): ShotFn => (s) => ({ pos: V(0.01, h - s * h * 0.02, 0.01), look: V(0, 0, 0), up: V(0, 0, -1), fov });
const Window72: React.FC = () => {
  const lf = useCurrentFrame();
  const x = interpolate(lf, [0, 150], [260, 1660], cl);
  const curve = Array.from({ length: 121 }, (_, i) => { const u = i / 120; const v = Math.exp(-Math.pow((u - 0.5) / 0.2, 2)); return `${360 + u * 1200},${760 - v * 460}`; }).join(" ");
  return (
    <AbsoluteFill style={{ background: "#0B0D14" }}>
      <svg width={1920} height={1080}>
        <line x1={300} x2={1620} y1={760} y2={760} stroke="#FFFFFF" strokeWidth={4} opacity={0.5} />
        <polyline points={curve} fill="none" stroke="#7FE3FF" strokeWidth={8} opacity={0.9} />
        <line x1={x} x2={x} y1={260} y2={790} stroke={YEL} strokeWidth={4} />
        <text x={960} y={860} textAnchor="middle" fontFamily="Pretendard" fontWeight={900} fontSize={52} fill="#FFFFFF">~72 seconds: rises, peaks, fades</text>
        <text x={960} y={200} textAnchor="middle" fontFamily="Pretendard" fontWeight={900} fontSize={44} fill={YEL}>as Earth turns, the beam sweeps past one patch of sky</text>
      </svg>
      <Badge text="DIAGRAM" color="#9FE3B0" />
    </AbsoluteFill>
  );
};
const Causes: React.FC = () => {
  const lf = useCurrentFrame();
  const items = ["meteors breaking the sound barrier", "shallow earthquakes", "gas escaping from the ground", "distant thunder carried by the air", "waves on rocky shores"];
  return (
    <AbsoluteFill style={{ background: "#0B0D14" }}>
      <svg width={1920} height={1080}>
        <text x={960} y={150} textAnchor="middle" fontFamily="Pretendard" fontWeight={900} fontSize={52} fill={YEL}>proposed causes, none confirmed (Wikipedia)</text>
        {items.map((t, i) => { const on = interpolate(lf, [i * 18, i * 18 + 10], [0, 1], cl); return <g key={i} opacity={on}><rect x={410} y={210 + i * 160} width={1100} height={120} rx={24} fill="#FFFFFF" /><text x={960} y={288 + i * 160} textAnchor="middle" fontFamily="Pretendard" fontWeight={900} fontSize={50} fill={INK}>{t}</text></g>; })}
      </svg>
    </AbsoluteFill>
  );
};
const SpectrumBars: React.FC = () => {
  const lf = useCurrentFrame();
  const els: [string, string][] = [["silicon", "#7FE3FF"], ["iron", "#FFB020"], ["calcium", "#B07AFF"], ["nitrogen", "#9FE3B0"], ["oxygen", "#FF6A6A"]];
  return (
    <AbsoluteFill style={{ background: "#05070F" }}>
      <svg width={1920} height={1080}>
        <text x={960} y={160} textAnchor="middle" fontFamily="Pretendard" fontWeight={900} fontSize={52} fill={YEL}>light from the 2012 ball (Wikipedia)</text>
        {els.map(([n, c], i) => { const on = interpolate(lf, [i * 14, i * 14 + 10], [0, 1], cl); return <g key={n} opacity={on}><rect x={260 + i * 290} y={300} width={60} height={420} rx={10} fill={c} /><text x={290 + i * 290} y={800} textAnchor="middle" fontFamily="Pretendard" fontWeight={900} fontSize={42} fill="#FFFFFF">{n}</text></g>; })}
        <text x={960} y={920} textAnchor="middle" fontFamily="Pretendard" fontWeight={800} fontSize={38} fill="#FFFFFF" opacity={0.8}>silicon, iron and calcium are found in soil</text>
      </svg>
      <Badge text="DIAGRAM · simplified" color="#9FE3B0" />
    </AbsoluteFill>
  );
};

// ---------- scoreboard ----------
const Scoreboard: React.FC = () => {
  const lf = useCurrentFrame();
  const rows: [number, string, Verd][] = [[73, "The Wow! signal", "STILL UNKNOWN"], [74, "Red jellyfish sprites", "SOLVED"], [75, "The Tunguska explosion", "BEST GUESS"], [76, "Steve, the purple ribbon", "SOLVED"], [77, "Booms from the sky", "STILL UNKNOWN"], [78, "Ball lightning", "STILL UNKNOWN"]];
  const t0 = S(72);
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
  wow: "The Wow! signal printout, 1977 · Big Ear Radio Observatory and NAAPO, public domain (Wikimedia Commons)",
  sprite: "Red sprites above South Africa, seen from the ISS · NASA/JSC/Matthew Dominick, public domain",
  sprite2: "Red sprites over Paranal Observatory, Chile · P. Horálek/ESO, CC BY 4.0 (Wikimedia Commons)",
  tunguska: "Flattened trees at Tunguska · Leonid Kulik expedition, public domain (Wikimedia Commons)",
  steve: "Aurora with STEVE · The Modern Polymath, CC BY 4.0 (Wikimedia Commons)",
};
const P = (k: string, zoom?: [number, number], origin?: string) => <Photo src={`${k}.jpg`} credit={CRED[k]} fit="cover" zoom={zoom} origin={origin} />;
const EAR = (pulse = 0) => (s: number) => <BigEar t={s} pulse={pulse} />;
const STORM = (s: number) => <Storm t={s} />;
const TAIGA = (s: number) => <Taiga t={s} />;
const STEVE = (s: number) => <Steve t={s} />;
const BOOM = (s: number) => <BoomLake t={s} />;
const BALL = (s: number) => <BallLightning t={s} />;
const earShot = orbit(110, 30, [0, 15, 0], 0.4, 0.05, 50);
const stormShot = (s: number): ShotP => ({ pos: V(-60 + s * 4, 60, 520), look: V(0, 120, 0), fov: 50 });
const steveShot = (s: number): ShotP => ({ pos: V(-80 + s * 5, 10, 220), look: V(0, 200, -400), fov: 60 });
const SCENES: [number, React.ReactNode][] = [
  [0, <Land shot={(s) => ({ pos: V(-40 + s * 2, 25, 100), look: V(0, 25, 0), fov: 50 })} night>{EAR(1)}</Land>],
  [S(1), P("wow")],
  [S(2), <Land shot={stormShot} night>{STORM}</Land>],
  [S(3), <Land shot={steveShot} night>{STEVE}</Land>],
  [S(4), <Land shot={earShot} night>{EAR(0)}</Land>],
  [S(6), <Land shot={(s) => ({ pos: V(-20, 10, 70 - s), look: V(10, 40, -20), fov: 55 })} night>{EAR(1)}</Land>],
  [S(7), P("wow", [1.1, 1.3])],
  [S(8), P("wow", [1.5, 1.7], "40% 45%")],
  [S(10), P("wow", [1.3, 1.5])],
  [S(11), <Window72 />],
  [S(12), <Land shot={earShot} night>{EAR(0)}</Land>],
  [S(14), <Land shot={(s) => ({ pos: V(0.01, 200 - s * 3, 160), look: V(0, 0, 0), fov: 50 })} night>{EAR(1)}</Land>],
  [S(16), P("wow", [1.05, 1.15])],
  [S(18), P("sprite", [1.8, 2.0], "72% 55%")],
  [S(19), <Land shot={stormShot} night>{STORM}</Land>],
  [S(21), <Land shot={(s) => ({ pos: V(200 - s * 4, 80, 400), look: V(0, 160, 0), fov: 50 })} night>{STORM}</Land>],
  [S(22), P("sprite2", [1.0, 1.15])],
  [S(24), <Land shot={(s) => ({ pos: V(-150 + s * 4, 140, 360), look: V(0, 180, 0), fov: 50 })} night>{STORM}</Land>],
  [S(25), P("sprite2", [1.8, 2.0], "82% 45%")],
  [S(26), <Land shot={stormShot} night>{STORM}</Land>],
  [S(28), P("sprite", [1.1, 1.25], "70% 55%")],
  [S(30), P("tunguska")],
  [S(31), <Land shot={orbit(380, 220, [0, 100, 0], 0.4, 0.03, 50)}>{(s) => <Taiga t={s} blast={0} fireball={Math.min(1, s / 4)} />}</Land>],
  [S(32), <Land shot={orbit(300, 160, [0, 0, 0], 1.0, 0.04, 50)}>{(s) => <Taiga t={s} blast={Math.min(1, s / 3)} />}</Land>],
  [S(33), P("tunguska", [1.2, 1.35])],
  [S(34), <Land shot={(s) => ({ pos: V(20, 12, 30 - s), look: V(0, 8, 0), fov: 55 })} still>{TAIGA}</Land>],
  [S(36), <Land shot={(s) => ({ pos: V(0.01, 700 - s * 10, 0.01), look: V(0, 0, 0), up: V(0, 0, -1), fov: 60 })} still>{TAIGA}</Land>],
  [S(37), <Land shot={(s) => ({ pos: V(30, 14, 30), look: V(0, 8, 0), fov: 55 })} still>{TAIGA}</Land>],
  [S(38), <Land shot={orbit(380, 220, [0, 100, 0], 2.2, 0.03, 50)}>{(s) => <Taiga t={s} blast={0} fireball={Math.min(1, 0.2 + s / 6)} />}</Land>],
  [S(40), P("tunguska", [1.05, 1.15])],
  [S(42), P("steve")],
  [S(43), <Land shot={steveShot} night>{STEVE}</Land>],
  [S(45), P("steve", [1.2, 1.35])],
  [S(46), <Land shot={(s) => ({ pos: V(-300 + s * 8, 60, 300), look: V(0, 220, -400), fov: 55 })} night>{STEVE}</Land>],
  [S(48), <Land shot={(s) => ({ pos: V(0, 180, 0), look: V(s * 10 - 100, 260, -400), fov: 50 })} night>{STEVE}</Land>],
  [S(49), P("steve", [1.05, 1.2])],
  [S(50), <Land shot={steveShot} night>{(s) => <Steve t={s} aurora={false} />}</Land>],
  [S(52), <Land shot={(s) => ({ pos: V(-40 + s * 2, 30, 200), look: V(20, 30, -80), fov: 50 })} sky="#B8C6D4">{BOOM}</Land>],
  [S(54), <Land shot={(s) => ({ pos: V(150 - s * 3, 15, 200), look: V(0, 30, -100), fov: 50 })} sky="#B8C6D4">{BOOM}</Land>],
  [S(55), <Land shot={orbit(260, 80, [0, 20, -60], 0.6, 0.04, 50)} sky="#B8C6D4">{BOOM}</Land>],
  [S(57), <Causes />],
  [S(58), <Land shot={(s) => ({ pos: V(100 - s * 3, 20, 160), look: V(0, 40, -100), fov: 50 })} sky="#B8C6D4">{BOOM}</Land>],
  [S(61), <Land shot={orbit(60, 18, [0, 6, 0], 1.5, 0.06, 50)} night>{BALL}</Land>],
  [S(62), <Land shot={(s) => ({ pos: V(-40 + s, 10, 40), look: V(-25 + s * 2, 6, 0), fov: 50 })} night still>{BALL}</Land>],
  [S(64), <Land shot={orbit(60, 18, [0, 6, 0], 0.5, 0.06, 50)} night>{BALL}</Land>],
  [S(67), <Land shot={(s) => ({ pos: V(-40 + s, 10, 40), look: V(-25 + s * 2, 6, 0), fov: 50 })} night still>{BALL}</Land>],
  [S(68), <SpectrumBars />],
  [S(69), <Land shot={orbit(60, 18, [0, 6, 0], 2.5, 0.06, 50)} night>{BALL}</Land>],
  [S(72), <Land shot={stormShot} night>{STORM}</Land>],
  [S(79), <Land shot={steveShot} night>{STEVE}</Land>],
];
const OVER: [number, number, React.ReactNode][] = [
  [S(0), S(1), <Line text="A signal from space. 72 seconds." size={70} y={120} />],
  [S(3), S(4), <Line text="Solved · Best guess · Still unknown" size={56} y={120} />],
  [S(4), S(5), <Chapter n={1} title="The Wow! signal" />],
  [S(5), S(6), <Line text="Big Ear radio telescope · Ohio State" sub="Wikipedia" size={60} y={120} />],
  [S(6), S(7), <Stat big="1420 MHz" small="the frequency hydrogen gives off (Wikipedia)" y={120} />],
  [S(7), S(8), <Line text="August 15, 1977" sub="found days later in the printouts (Wikipedia)" size={76} y={120} />],
  [S(9), S(10), <Sprout pose="think" x={1650} y={620} />],
  [S(12), S(13), <Src name="wow-never" y={110} width={1500} />],
  [S(13), S(14), <Line text="Comet hydrogen clouds? Rejected." sub="comets were in the wrong place (Wikipedia)" size={62} y={120} />],
  [S(14), S(15), <Src name="wow-2024" y={110} width={1500} />],
  [S(15), S(16), <Line text="2024 idea = preprint, not confirmed" size={62} y={120} />],
  [S(16), S(17), <Line text={"\u201cvast conclusions from half-vast data\u201d"} sub="Jerry Ehman, 1997 (Wikipedia)" size={60} y={120} />],
  [S(17), S(18), <Stamp v="STILL UNKNOWN" note="One strong signal, never seen again." />],
  [S(18), S(19), <Chapter n={2} title="The red jellyfish" />],
  [S(20), S(21), <Stat big="50–90 km" small="above the ground (Wikipedia)" y={120} />],
  [S(22), S(23), <Src name="sprite-1989" y={110} width={1500} />],
  [S(22), S(23), <Sprout pose="shock" x={1650} y={620} />],
  [S(24), S(25), <Line text="Spritacular: NASA citizen science, since 2022" sub="Wikipedia" size={54} y={120} />],
  [S(25), S(26), <Stat big="~50 km" small="wide · jellyfish sprite (Wikipedia)" y={120} />],
  [S(26), S(27), <Line text="Triggered by positive lightning" sub="Wikipedia" size={66} y={120} />],
  [S(27), S(28), <Line text="Cold plasma, like a fluorescent tube" sub="Wikipedia" size={62} y={120} />],
  [S(29), S(30), <Stamp v="SOLVED" note="Discharges high above storms, set off by lightning." />],
  [S(30), S(31), <Chapter n={3} title="The explosion with no crater" />],
  [S(31), S(32), <Line text="June 30, 1908 · Siberia" sub="Wikipedia" size={76} y={120} />],
  [S(32), S(33), <Stat big="200 km" small="windows shattered up to this far (Wikipedia)" y={120} />],
  [S(34), S(35), <Src name="tunguska-nocrater" y={110} width={1500} />],
  [S(35), S(36), <Line text="Drained bog → an old tree stump" sub="Wikipedia" size={66} y={120} />],
  [S(36), S(37), <Stat big="2,150 km²" small="of forest flattened (Wikipedia)" y={120} />],
  [S(38), S(39), <Stat big="50–60 m" small="space rock · exploded 5–10 km up (Wikipedia)" y={120} />],
  [S(39), S(40), <Stat big="10–15 Mt" small="of TNT, often estimated (Wikipedia)" y={120} />],
  [S(40), S(41), <Line text="Asteroid or comet? Still debated." sub="Wikipedia" size={66} y={120} />],
  [S(40), S(41), <Sprout pose="think" x={1650} y={620} />],
  [S(41), S(42), <Stamp v="BEST GUESS" note="An airburst. What exploded is still debated." />],
  [S(42), S(43), <Chapter n={4} title="The purple ribbon called Steve" />],
  [S(44), S(45), <Line text={"\u201cproton arc\u201d?"} sub="Alberta Aurora Chasers (Wikipedia)" size={76} y={120} />],
  [S(45), S(46), <Line text="Proton auroras can't be seen by eye" sub="Wikipedia" size={62} y={120} />],
  [S(46), S(47), <Src name="steve-swarm" y={110} width={1300} />],
  [S(47), S(48), <Line text="Strong Thermal Emission Velocity Enhancement" sub="Wikipedia" size={52} y={120} />],
  [S(48), S(49), <Stat big="~3,000 °C" small="25 km wide · 450 km up · 6 km/s (Wikipedia)" y={120} />],
  [S(50), S(51), <Line text="Not caused by particles raining down" sub="2018 studies (Wikipedia)" size={60} y={120} />],
  [S(51), S(52), <Stamp v="SOLVED" note="Not an aurora: a river of hot gas." />],
  [S(52), S(53), <Chapter n={5} title="The booms from the sky" />],
  [S(54), S(55), <Line text="Guns of the Seneca · uminari" sub="local names (Wikipedia)" size={64} y={120} />],
  [S(55), S(56), <Line text={"\u201cthe Cause we Can\u2019t account\u201d"} sub="William Clark, 1804 (Wikipedia)" size={62} y={120} />],
  [S(58), S(59), <Line text="Heard before supersonic flight" sub="Wikipedia" size={64} y={120} />],
  [S(59), S(60), <Line text="Probably more than one cause" sub="Wikipedia" size={64} y={120} />],
  [S(60), S(61), <Stamp v="STILL UNKNOWN" note="Several causes, none proven." />],
  [S(61), S(62), <Chapter n={6} title="Ball lightning" />],
  [S(62), S(63), <Line text="From pea-sized to several meters" sub="Wikipedia" size={66} y={120} />],
  [S(65), S(66), <Line text="2014 · Loganair flight, Scotland" sub="Wikipedia" size={62} y={120} />],
  [S(67), S(68), <Src name="ball-2012" y={110} width={1100} />],
  [S(67), S(68), <Sprout pose="shock" x={1650} y={620} />],
  [S(68), S(69), <Stat big="~5 m wide" small="about 1.6 s on video (Wikipedia)" y={120} />],
  [S(70), S(71), <Line text="Lab fireballs: same thing? Unclear." sub="Wikipedia" size={62} y={120} />],
  [S(71), S(72), <Stamp v="STILL UNKNOWN" note="One great clue, no full answer." />],
  [S(72), S(79), <Scoreboard />],
  [S(80), S(81), <Line text="Photos credited on screen · 3D scenes are illustrations" size={44} y={140} />],
  [S(81), END, <Line text="Which one surprised you most?" size={70} sub="tell me in the comments" y={140} />],
  [S(81), END, <Sprout pose="excited" x={1500} y={620} />],
];

export const Cm10Full: React.FC = () => {
  useFonts();
  const f = (s: number) => Math.round(s * FPS);
  const sc = [...SCENES].sort((a, b) => a[0] - b[0]);
  return (
    <AbsoluteFill style={{ background: "#05070F" }}>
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
      <Html5Audio src={staticFile("cm10/narration.mp3")} />
      <Captions />
      <div style={{ position: "absolute", right: 40, bottom: 130, fontFamily: "Pretendard", fontWeight: 900, fontSize: 22, color: INK, background: "rgba(255,255,255,0.85)", padding: "5px 12px", borderRadius: 8 }}>CURIOUS MINUTES</div>
    </AbsoluteFill>
  );
};
