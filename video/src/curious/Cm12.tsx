import React, { createContext, useContext } from "react";
import { AbsoluteFill, Easing, Html5Audio, Img, Sequence, interpolate, staticFile, useCurrentFrame } from "remotion";
import * as THREE from "three";
import { useFonts } from "../StyleFrames";
import { makeTimeline } from "../sn02/engine";
import words from "../../public/cm12/narration.words.json";
import LINES from "../../public/cm12/lines.json";
import CAPS from "../../public/cm12/caps/captures.json";
import { ProStage, ShotX as ShotB } from "./Pro3D";
import { Hdri, RealBedroom } from "./ProModels";
import { Burst, Dreams, Mannequin, Presence, ProEye } from "./ProSleep";

// Curious Minutes ep12 "6 Weird Things Your Body Does While You Sleep" — list format, a verdict after each.
const FPS = 30;
const INK = "#14151B", YEL = "#FFD23F", RED = "#FF3B30", GRN = "#2FBF71", ORG = "#FFB020";
const cl = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const ease = Easing.inOut(Easing.cubic);
const out = Easing.out(Easing.cubic);
const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);

const TL = makeTimeline(words, LINES as string[], [], 75);
export const CM12_FRAMES = TL.duration;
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
          <Img src={staticFile(`cm12/caps/${name}.png`)} style={{ position: "absolute", left: 0, top: 0, width: w, height: c.h * sc, mixBlendMode: "multiply" }} />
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
      <Img src={staticFile(`cm12/img/${src}`)} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: fit, transform: `scale(${interpolate(lf % (CUT * FPS), [0, CUT * FPS], [zoom[0] + 0.08 * (k % 2), zoom[1] + 0.08 * (k % 2)], cl)})`, transformOrigin: k % 3 === 0 ? origin : ["35% 45%", "65% 55%"][k % 2] }} />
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
const BakeCtx = createContext(false);
const BAKED: React.ReactNode[] = [];
/** Baked 3D shot: rendered once as a high-quality still (Cm12Bake), shown with a slow documentary-style zoom and pan. */
const Baked: React.FC<{ i: number }> = ({ i }) => {
  const lf = useCurrentFrame();
  const dir = i % 4;
  const z = interpolate(lf, [0, 240], [1.02, 1.12], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const dx = interpolate(lf, [0, 240], [0, dir === 0 ? -30 : dir === 1 ? 30 : 0], cl);
  const dy = interpolate(lf, [0, 240], [0, dir === 2 ? -18 : dir === 3 ? 18 : 0], cl);
  return (
    <AbsoluteFill style={{ background: "#05070D", overflow: "hidden" }}>
      <Img src={staticFile(`cm12/bake/${i}.png`)} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", transform: `translate(${dx}px, ${dy}px) scale(${z})` }} />
      <Badge text="ILLUSTRATION · 3D models: Poly Haven (CC0)" />
    </AbsoluteFill>
  );
};
const bake = (el: React.ReactNode) => { BAKED.push(el); return <Baked i={BAKED.length - 1} />; };
const Body: React.FC<{ shot: ShotFn; children: (s: number) => React.ReactNode; badge?: string; still?: boolean; dark?: boolean }> = ({ shot, children, badge = "ILLUSTRATION · 3D models: Poly Haven (CC0)", still, dark = true }) => {
  const bakeMode = useContext(BakeCtx);
  const fr = useCurrentFrame();
  const s = bakeMode ? 1.5 : fr / FPS;
  const sh = still || bakeMode ? shot(s) : vary(shot, s);
  return (
    <AbsoluteFill>
      {dark
        ? <ProStage shot={sh} dark room={false} sun={0.15} ao={bakeMode}><Hdri intensity={0.25} />{children(s)}</ProStage>
        : <ProStage shot={sh} bg="#10141E" ao={bakeMode} bloom={0}>{children(s)}</ProStage>}
      {!bakeMode && <Badge text={badge} />}
    </AbsoluteFill>
  );
};
const orbit = (r: number, h: number, look: [number, number, number] = [0, 0, 0], a0 = 0, sp = 0.12, fov = 45): ShotFn => (s) => ({ pos: V(look[0] + Math.sin(a0 + s * sp) * r, look[1] + h, look[2] + Math.cos(a0 + s * sp) * r), look: V(...look), fov });
const Cards: React.FC<{ title: string; items: string[] }> = ({ title, items }) => {
  const lf = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: "#0B0D14" }}>
      <svg width={1920} height={1080}>
        <text x={960} y={360} textAnchor="middle" fontFamily="Pretendard" fontWeight={900} fontSize={52} fill={YEL}>{title}</text>
        {items.map((t, i) => { const on = interpolate(lf, [i * 20, i * 20 + 10], [0, 1], cl); return <g key={i} opacity={on}><rect x={360} y={410 + i * 150} width={1200} height={120} rx={24} fill="#FFFFFF" /><text x={960} y={488 + i * 150} textAnchor="middle" fontFamily="Pretendard" fontWeight={900} fontSize={50} fill={INK}>{t}</text></g>; })}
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
  const rows: [number, string, Verd][] = [[71, "Sleep paralysis", "BEST GUESS"], [72, "Why we dream", "STILL UNKNOWN"], [73, "The explosion in your head", "STILL UNKNOWN"], [74, "Sleepwalking", "SOLVED"], [75, "Messages from a dream", "SOLVED"], [76, "Forgetting dreams", "BEST GUESS"]];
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

// 2D: a simplified night of sleep cycles (illustration of the pattern, not real data).
const Hypnogram: React.FC<{ mark?: "rem" | "deep" }> = ({ mark }) => {
  const lf = useCurrentFrame();
  const lvl = [0, 1, 2, 3, 3, 2, 1, -1, 1, 2, 3, 2, 1, -1, -1, 1, 2, 2, 1, -1, -1, -1, 1, 1, -1, -1, -1, 0];
  const y = (v: number) => (v < 0 ? 280 : 360 + v * 110);
  const k = interpolate(lf, [0, 45], [0, 1], cl);
  const n = Math.max(2, Math.round(lvl.length * k));
  const pts = lvl.slice(0, n).map((v, i) => `${260 + i * 52},${y(v)}`).join(" ");
  return (
    <AbsoluteFill style={{ background: "#0B0D14" }}>
      <svg width={1920} height={1080}>
        {["awake", "light", "", "deep"].map((t, i) => t && <text key={t} x={230} y={y(i) + 12} textAnchor="end" fontFamily="Pretendard" fontWeight={800} fontSize={32} fill="#9AA4B8">{t}</text>)}
        <text x={230} y={y(-1) + 12} textAnchor="end" fontFamily="Pretendard" fontWeight={900} fontSize={34} fill="#FF7AA8">REM</text>
        {mark === "deep" && <rect x={290} y={y(3) - 30} width={500} height={60} rx={12} fill="#7FE3FF" opacity={0.25} />}
        {mark === "rem" && lvl.map((v, i) => v < 0 && i < n ? <rect key={i} x={260 + i * 52 - 6} y={y(-1) - 24} width={64} height={48} rx={10} fill="#FF7AA8" opacity={0.3} /> : null)}
        <polyline points={pts} fill="none" stroke="#FFFFFF" strokeWidth={8} strokeLinejoin="round" />
        <text x={960} y={860} textAnchor="middle" fontFamily="Pretendard" fontWeight={900} fontSize={44} fill={YEL}>{mark === "deep" ? "sleepwalking: deep sleep, early in the night" : "vivid dreams: mostly REM, more toward morning"}</text>
        <text x={960} y={920} textAnchor="middle" fontFamily="Pretendard" fontWeight={800} fontSize={30} fill="#9AA4B8">one night of sleep, simplified</text>
      </svg>
      <Badge text="DIAGRAM · simplified pattern" color="#9FE3B0" />
    </AbsoluteFill>
  );
};
const EyeTrace: React.FC = () => {
  const lf = useCurrentFrame();
  const n = Math.round(interpolate(lf, [0, 90], [2, 120], cl));
  const pts = Array.from({ length: n }, (_, i) => { const u = i / 120; const sig = u > 0.4 && u < 0.75 ? (Math.floor((u - 0.4) * 20) % 2 ? 1 : -1) * 120 : Math.sin(i * 0.9) * 12; return `${260 + i * 12},${520 + sig}`; }).join(" ");
  return (
    <AbsoluteFill style={{ background: "#0B0D14" }}>
      <svg width={1920} height={1080}>
        <polyline points={pts} fill="none" stroke="#7FE3FF" strokeWidth={6} />
        <rect x={260 + 0.4 * 1440} y={360} width={0.35 * 1440} height={320} rx={16} fill="none" stroke={YEL} strokeWidth={4} strokeDasharray="12 10" opacity={n > 60 ? 1 : 0} />
        <text x={260 + 0.575 * 1440} y={340} textAnchor="middle" fontFamily="Pretendard" fontWeight={900} fontSize={40} fill={YEL} opacity={n > 60 ? 1 : 0}>left-right-left-right: "I'm dreaming"</text>
        <text x={960} y={860} textAnchor="middle" fontFamily="Pretendard" fontWeight={800} fontSize={34} fill="#9AA4B8">eye-movement recording during REM sleep (illustration)</text>
      </svg>
      <Badge text="DIAGRAM · illustration" color="#9FE3B0" />
    </AbsoluteFill>
  );
};

// ---------------- the edit ----------------
export const CRED: Record<string, string> = {
  nightmare: "The Nightmare, Henry Fuseli, 1781 · photo: Tulip Hysteria, CC BY 2.5 (Wikimedia Commons)",
  descartes: "René Descartes, after Frans Hals · public domain (Wikimedia Commons)",
  sleeper: "Sleeping Woman, Francisco Goya · public domain (Wikimedia Commons)",
};
const P = (k: string, zoom?: [number, number], origin?: string) => <Photo src={`${k}.jpg`} credit={CRED[k] ?? k} fit="cover" zoom={zoom} origin={origin} />;
const ROOM = (kids: (s: number) => React.ReactNode, awake = 0) => (s: number) => <RealBedroom t={s} awake={awake}>{kids(s)}</RealBedroom>;
const roomOrbit = (a0: number, r = 3.4, h = 1.1): ShotFn => orbit(r, h, [0, 0.6, -0.2], 0.25 + (a0 % 1.0), 0.04, 45);
const EMPTY = () => null;
const roomShot = roomOrbit(0.7);
const headShot: ShotFn = (s) => ({ pos: V(0.7 - s * 0.01, 1.15, 0.2), look: V(0, 0.75, -0.6), fov: 40 });
const eyeShot: ShotFn = (s) => ({ pos: V(0.4 * Math.sin(s * 0.3), 0, 4.2), look: V(0, 0, 0), fov: 45 });
const SCENES: [number, React.ReactNode][] = [
  [0, bake(<Body shot={headShot} still>{ROOM(EMPTY, 1)}</Body>)],
  [S(1), bake(<Body shot={roomShot}>{ROOM((s) => <Presence t={s} />, 1)}</Body>)],
  [S(2), bake(<Body shot={roomOrbit(1.6)}>{ROOM((s) => <Dreams t={s} />)}</Body>)],
  [S(3), bake(<Body shot={roomOrbit(2.2)}>{ROOM((s) => <Mannequin t={s} position={[-1.05, 0, 1.5 - ((s * 0.2) % 1.3)]} rotation={Math.PI} />)}</Body>)],
  [S(4), bake(<Body shot={headShot} still>{ROOM(EMPTY, 1)}</Body>)],
  [S(6), bake(<Body shot={roomShot}>{ROOM((s) => <Presence t={s} />, 1)}</Body>)],
  [S(7), P("nightmare")],
  [S(8), <Percent lo={8} hi={50} label="8–50% of people, at least once (Wikipedia)" />],
  [S(10), <Hypnogram mark="rem" />],
  [S(11), bake(<Body shot={headShot} still>{ROOM(EMPTY, 1)}</Body>)],
  [S(12), bake(<Body shot={roomOrbit(2.0)}>{ROOM((s) => <Presence t={s} o={0.6} />, 1)}</Body>)],
  [S(13), P("nightmare", [1.3, 1.5], "60% 35%")],
  [S(15), bake(<Body shot={roomShot}>{ROOM((s) => <Presence t={s} />, 1)}</Body>)],
  [S(17), bake(<Body shot={roomOrbit(0.4)}>{ROOM((s) => <Dreams t={s} />)}</Body>)],
  [S(18), P("sleeper")],
  [S(19), <Cards title="dream interpretation (Wikipedia)" items={["ancient Sumerians", "Babylonians, 3rd millennium BCE"]} />],
  [S(20), <Hypnogram mark="rem" />],
  [S(21), <Cards title="theories, none settled (Wikipedia)" items={["learning and memory", "processing hard experiences", "brain networks running on their own"]} />],
  [S(24), bake(<Body shot={roomOrbit(2.5)}>{ROOM((s) => <Dreams t={s} />)}</Body>)],
  [S(26), bake(<Body shot={roomOrbit(1.2)}>{ROOM((s) => <Dreams t={s} />)}</Body>)],
  [S(28), bake(<Body shot={headShot} still>{ROOM((s) => <Burst t={s} />, 1)}</Body>)],
  [S(31), bake(<Body shot={roomOrbit(0.4)}>{ROOM((s) => <Burst t={s} period={2} />, 1)}</Body>)],
  [S(32), P("descartes", [1.1, 1.25], "50% 30%")],
  [S(33), <Cards title="names over time (Wikipedia)" items={["1876: \"sensory discharges\"", "1920: \"snapping of the brain\"", "1989: exploding head syndrome"]} />],
  [S(34), <Percent lo={10} hi={14} label="~10% of people · 14% of students in one study (Wikipedia)" />],
  [S(36), bake(<Body shot={headShot} still>{ROOM((s) => <Burst t={s} />, 1)}</Body>)],
  [S(39), bake(<Body shot={roomOrbit(0.4)}>{ROOM((s) => <Mannequin t={s} position={[-1.05, 0, 1.5 - ((s * 0.2) % 1.3)]} rotation={Math.PI} />)}</Body>)],
  [S(42), bake(<Body shot={() => ({ pos: V(0.4, 1.35, 3.2), look: V(-1.0, 1.0, 0.8), fov: 45 })} still>{ROOM((s) => <Mannequin t={s} position={[-1.05, 0, 1.5 - ((s * 0.2) % 1.3)]} rotation={Math.PI} />)}</Body>)],
  [S(43), <Hypnogram mark="deep" />],
  [S(45), bake(<Body shot={roomOrbit(1.6)}>{ROOM((s) => <Mannequin t={s} position={[-1.05, 0, 1.5 - ((s * 0.2) % 1.3)]} rotation={Math.PI} />)}</Body>)],
  [S(46), <Percent lo={2} hi={5} label="children ~5% · adults ~1.5% in a year (Wikipedia)" />],
  [S(48), bake(<Body shot={roomOrbit(2.6)}>{ROOM((s) => <Mannequin t={s} position={[-1.05, 0, 1.5 - ((s * 0.2) % 1.3)]} rotation={Math.PI} />)}</Body>)],
  [S(51), bake(<Body shot={eyeShot} dark={false}>{(s) => <ProEye t={s} />}</Body>)],
  [S(52), <Percent lo={23} hi={55} label="55% had a lucid dream · ~23% of them regularly (Wikipedia)" />],
  [S(53), bake(<Body shot={headShot} still>{ROOM(EMPTY)}</Body>)],
  [S(54), bake(<Body shot={eyeShot} dark={false}>{(s) => <ProEye t={s} />}</Body>)],
  [S(56), <EyeTrace />],
  [S(58), bake(<Body shot={eyeShot} dark={false}>{(s) => <ProEye t={s} />}</Body>)],
  [S(61), bake(<Body shot={roomOrbit(2.8)}>{ROOM((s) => <Dreams t={s} />)}</Body>)],
  [S(63), <Percent lo={0} hi={2} label="~2 dreams remembered per week, on average (Wikipedia)" />],
  [S(64), bake(<Body shot={headShot} still>{ROOM(EMPTY, 1)}</Body>)],
  [S(66), <Cards title="better dream recall (Wikipedia)" items={["vivid, intense, unusual dreams", "waking during or right after", "practice: it can be trained"]} />],
  [S(68), bake(<Body shot={roomOrbit(0.8)}>{ROOM((s) => <Dreams t={s} />)}</Body>)],
  [S(70), bake(<Body shot={roomShot}>{ROOM((s) => <Dreams t={s} />)}</Body>)],
  [S(77), bake(<Body shot={roomOrbit(1.0)}>{ROOM((s) => <Mannequin t={s} position={[-1.05, 0, 1.5 - ((s * 0.2) % 1.3)]} rotation={Math.PI} />)}</Body>)],
];
const OVER: [number, number, React.ReactNode][] = [
  [S(0), S(1), <Line text="Awake, but can't move?" size={76} y={120} />],
  [S(3), S(4), <Line text="Solved · Best guess · Still unknown" size={56} y={120} />],
  [S(4), S(5), <Chapter n={1} title="Sleep paralysis" />],
  [S(6), S(7), <Sprout pose="shock" x={1650} y={700} />],
  [S(8), S(9), <Src name="sp-rate" y={110} width={1100} />],
  [S(9), S(10), <Line text="8% of people · 28% of students" sub="review of 35 studies (Wikipedia)" size={62} y={120} />],
  [S(11), S(12), <Line text="REM and waking overlap" sub="Wikipedia" size={68} y={120} />],
  [S(13), S(14), <Line text="100+ names · the night hag" sub="Wikipedia" size={66} y={120} />],
  [S(14), S(15), <Line text={"\u201ca sheet that tried to choke me\u201d"} sub="J. M. Barrie (Wikipedia)" size={60} y={120} />],
  [S(15), S(16), <Src name="sp-cause" y={110} width={1500} />],
  [S(16), S(17), <Stamp v="BEST GUESS" note="Mind awake, body still in REM mode." />],
  [S(17), S(18), <Chapter n={2} title="Why we dream" />],
  [S(18), S(19), <Stat big="2+ hours" small="of dreaming every night (Wikipedia)" y={120} />],
  [S(20), S(21), <Line text="1953: REM sleep discovered" sub="Aserinsky and Kleitman (Wikipedia)" size={64} y={120} />],
  [S(25), S(26), <Line text="Brain scans → basic dream images" sub="Wikipedia" size={62} y={120} />],
  [S(26), S(27), <Src name="dream-unknown" y={110} width={1500} />],
  [S(27), S(28), <Stamp v="STILL UNKNOWN" note="Years of our lives, no known purpose." />],
  [S(28), S(29), <Chapter n={3} title="The explosion in your head" />],
  [S(29), S(30), <Sprout pose="shock" x={1650} y={700} />],
  [S(30), S(31), <Line text="Exploding head syndrome" sub="painless, considered harmless (Wikipedia)" size={66} y={120} />],
  [S(35), S(36), <Stat big="~11%" small="ever tell a doctor (Wikipedia)" y={120} />],
  [S(36), S(37), <Line text="Brainstem switch misfiring?" sub="most common idea (Wikipedia)" size={64} y={120} />],
  [S(37), S(38), <Src name="ehs-cause" y={110} width={800} />],
  [S(38), S(39), <Stamp v="STILL UNKNOWN" note="A harmless bang nobody can explain." />],
  [S(39), S(40), <Chapter n={4} title="Sleepwalking" />],
  [S(41), S(42), <Stat big="30 s – 30 min" small="per episode, usually not remembered (Wikipedia)" y={120} />],
  [S(42), S(43), <Line text="Acting out dreams?" sub="1954 report (Wikipedia)" size={70} y={120} />],
  [S(44), S(45), <Src name="walk-dream" y={110} width={1300} />],
  [S(45), S(46), <Line text="Part awake, part in deep sleep" sub="Wikipedia" size={64} y={120} />],
  [S(47), S(48), <Line text="Never seen in other primates (as of 2002)" sub="Wikipedia" size={56} y={120} />],
  [S(50), S(51), <Stamp v="SOLVED" note="Not acting out dreams: half awake, half asleep." />],
  [S(51), S(52), <Chapter n={5} title="Messages from inside a dream" />],
  [S(53), S(54), <Sprout pose="think" x={1650} y={700} />],
  [S(55), S(56), <Src name="lucid-1975" y={110} width={1500} />],
  [S(57), S(58), <Line text="April 12, 1975 · about 8 a.m." sub="Keith Hearne and Alan Worsley (Wikipedia)" size={62} y={120} />],
  [S(58), S(59), <Line text="Stephen LaBerge" sub="a leading pioneer of lucid dream research (Wikipedia)" size={66} y={120} />],
  [S(60), S(61), <Stamp v="SOLVED" note="A signal from a dream, using only the eyes." />],
  [S(61), S(62), <Chapter n={6} title="Why we forget our dreams" />],
  [S(65), S(66), <Line text="Woken mid-dream? Usually remembered" sub="Wikipedia" size={60} y={120} />],
  [S(68), S(69), <Sprout pose="think" x={1650} y={700} />],
  [S(69), S(70), <Stamp v="BEST GUESS" note="Vivid dreams and timing help. The full why: unclear." />],
  [S(70), S(77), <Scoreboard />],
  [S(78), S(79), <Line text="Images credited on screen · 3D scenes are illustrations" size={44} y={140} />],
  [S(79), END, <Line text="Which one has happened to you?" size={70} sub="tell me in the comments" y={140} />],
  [S(79), END, <Sprout pose="excited" x={1500} y={620} />],
];

export const Cm12Full: React.FC = () => {
  useFonts();
  const f = (s: number) => Math.round(s * FPS);
  const sc = [...SCENES].sort((a, b) => a[0] - b[0]);
  return (
    <AbsoluteFill style={{ background: "#070A12" }}>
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
      <Html5Audio src={staticFile("cm12/narration.mp3")} />
      <Captions />
      <div style={{ position: "absolute", right: 40, bottom: 130, fontFamily: "Pretendard", fontWeight: 900, fontSize: 22, color: INK, background: "rgba(255,255,255,0.85)", padding: "5px 12px", borderRadius: 8 }}>CURIOUS MINUTES</div>
    </AbsoluteFill>
  );
};

export const CM12_BAKE_COUNT = BAKED.length;
export const Cm12Bake: React.FC = () => {
  const f = useCurrentFrame();
  return <BakeCtx.Provider value>{BAKED[f]}</BakeCtx.Provider>;
};
