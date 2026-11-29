import React, { useMemo } from "react";
import * as THREE from "three";

// Curious Minutes ep10: strange things in the sky. Pieces placed inside LandStage (Places3D). All ILLUSTRATIONS, not to scale.
const rnd = (i: number) => {
  const s = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return s - Math.floor(s);
};
const hills = (x: number, z: number) => Math.sin(x * 0.011) * 5 + Math.cos(z * 0.013 + x * 0.004) * 4;
const Ground: React.FC<{ color: string; size?: number; flat?: boolean }> = ({ color, size = 3000, flat }) => {
  const geo = useMemo(() => {
    const g = new THREE.PlaneGeometry(size, size, 120, 120);
    g.rotateX(-Math.PI / 2);
    const p = g.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < p.count; i++) p.setY(i, flat ? 0 : hills(p.getX(i), p.getZ(i)) * (Math.hypot(p.getX(i), p.getZ(i)) > 120 ? 2.5 : 0.3));
    g.computeVertexNormals();
    return g;
  }, [size, flat]);
  return <mesh geometry={geo}><meshStandardMaterial color={color} roughness={1} /></mesh>;
};

/** 1 Big Ear: a flat aluminium ground plane between a tilting reflector and a fixed parabolic wall, at night. `pulse` 0..1 lights the 1420 MHz beam. */
export const BigEar: React.FC<{ t: number; pulse?: number }> = ({ t, pulse = 0 }) => (
  <>
    <ambientLight intensity={0.9} color="#8FA0C8" /><directionalLight position={[-200, 300, 200]} intensity={1.2} color="#B8C8FF" />
    <Ground color="#26321F" />
    <mesh position={[0, 0.2, 0]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[100, 40]} /><meshStandardMaterial color="#9AA4B0" metalness={0.3} roughness={0.5} emissive="#2A3446" /></mesh>
    {/* flat tilting reflector (left) */}
    <mesh position={[-52, 14, 0]} rotation={[0, 0, -0.5]}><boxGeometry args={[2, 30, 40]} /><meshStandardMaterial color="#C8CED6" metalness={0.6} roughness={0.4} /></mesh>
    {/* fixed curved paraboloid wall (right) */}
    {Array.from({ length: 12 }, (_, i) => { const a = (i - 5.5) * 0.06; return <mesh key={i} position={[52 + Math.cos(a) * 0 - Math.abs(i - 5.5) * 0.4, 13, (i - 5.5) * 3.4]} rotation={[0, 0, 0.2]}><boxGeometry args={[1.5, 26, 3.4]} /><meshStandardMaterial color="#B9C0C9" metalness={0.6} roughness={0.4} /></mesh>; })}
    {/* feed horns */}
    {[-3, 3].map((z) => <mesh key={z} position={[-20, 4, z]} rotation={[0, 0, Math.PI / 2]}><coneGeometry args={[1.6, 4, 12, 1, true]} /><meshStandardMaterial color="#D8B04A" side={THREE.DoubleSide} /></mesh>)}
    {/* incoming beam */}
    {pulse > 0 && Array.from({ length: 10 }, (_, k) => {
      const ph = (t * 0.6 + k / 10) % 1;
      return <mesh key={k} position={[60 + ph * -10, 120 - ph * 100, -60 + ph * 60]} rotation={[0.6, 0, 0.4]}><torusGeometry args={[6 + ph * 4, 0.35, 8, 40]} /><meshBasicMaterial color="#7FE3FF" transparent opacity={pulse * (1 - ph) * 0.9} /></mesh>;
    })}
  </>
);

/** 2 Thunderstorm seen from far away with red jellyfish sprites above it. `flash` 0..1. */
export const Storm: React.FC<{ t: number; sprites?: number }> = ({ t, sprites = 1 }) => {
  const puffs = useMemo(() => Array.from({ length: 90 }, (_, i) => [(rnd(i) - 0.5) * 220, 18 + rnd(i + 3) * 26, (rnd(i + 7) - 0.5) * 90, 14 + rnd(i + 9) * 16]), []);
  const flash = Math.max(0, Math.sin(t * 2.3) * Math.sin(t * 7.1) - 0.55) * 2.2;
  const on = (k: number) => sprites * Math.max(0, Math.sin(t * 1.7 + k * 2.1) - 0.2) * 1.3;
  return (
    <>
      <ambientLight intensity={0.5} color="#7080A0" />
      <Ground color="#141A22" />
      {puffs.map(([x, y, z, r], i) => <mesh key={i} position={[x, y, z]} scale={[1.4, 0.7, 1]}><sphereGeometry args={[r, 14, 10]} /><meshStandardMaterial color="#5A6578" emissive="#8FA8FF" emissiveIntensity={0.06 + flash * 0.5} roughness={1} /></mesh>)}
      {[-50, 30].map((x, k) => {
        const o = Math.min(1, on(k));
        if (o <= 0.02) return null;
        return (
          <group key={k} position={[x, 150, 0]} scale={1.8}>
            <mesh position={[0, 30, 0]} scale={[24, 12, 24]}><sphereGeometry args={[1, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2]} /><meshBasicMaterial color="#FF3A3A" transparent opacity={o * 0.75} depthWrite={false} /></mesh>
            {Array.from({ length: 16 }, (_, j) => { const a = (j / 16) * Math.PI * 2, rr = 8 + rnd(j + k * 20) * 12, len = 40 + rnd(j + 50) * 50; return <mesh key={j} position={[Math.cos(a) * rr, 30 - len / 2, Math.sin(a) * rr]}><cylinderGeometry args={[0.5, 1.6, len, 5]} /><meshBasicMaterial color={j % 2 ? "#FF5A6A" : "#B04AFF"} transparent opacity={o * 0.85} depthWrite={false} /></mesh>; })}
          </group>
        );
      })}
      <pointLight position={[0, 30, 0]} intensity={flash * 4000} distance={400} color="#BFD0FF" />
    </>
  );
};

/** 3 Tunguska: taiga forest flattened outward from ground zero; the centre trees stand but bare. `blast` 0..1 lays trees down; `fireball` shows the airburst. */
export const Taiga: React.FC<{ t: number; blast?: number; fireball?: number }> = ({ t, blast = 1, fireball = 0 }) => {
  const trees = useMemo(() => Array.from({ length: 900 }, (_, i) => { const a = rnd(i) * Math.PI * 2, r = Math.sqrt(rnd(i + 1)) * 420; return [Math.cos(a) * r, Math.sin(a) * r, a, r, 0.8 + rnd(i + 2) * 0.5]; }), []);
  return (
    <>
      <Ground color="#4A5A34" />
      {trees.map(([x, z, a, r, s], i) => {
        const bare = r < 40;
        const fall = bare ? 0 : blast * Math.min(1, (blast * 480 - r) / 60);
        const lean = Math.max(0, fall) * (Math.PI / 2 - 0.05);
        return (
          <group key={i} position={[x, 0, z]} rotation={[0, -a, 0]} scale={s}>
            <group rotation={[0, 0, -lean]}>
              <mesh position={[0, 6, 0]}><cylinderGeometry args={[0.35, 0.5, 12, 5]} /><meshStandardMaterial color={blast > 0.5 ? "#3A2E22" : "#5A4430"} /></mesh>
              {!(bare && blast > 0.5) && <mesh position={[0, 11, 0]}><coneGeometry args={[2.6, 9, 6]} /><meshStandardMaterial color={blast > 0.5 && !bare ? "#4E4A30" : "#1E4A26"} /></mesh>}
            </group>
          </group>
        );
      })}
      {fireball > 0 && (
        <group position={[0, 140, 0]} scale={10 + fireball * 40}>
          <mesh><sphereGeometry args={[1, 24, 16]} /><meshBasicMaterial color="#FFF1C0" transparent opacity={Math.min(1, fireball * 1.5) * (1 - fireball * 0.6)} /></mesh>
          <mesh scale={1.6}><sphereGeometry args={[1, 24, 16]} /><meshBasicMaterial color="#FF8A2A" transparent opacity={0.35 * (1 - fireball * 0.7)} depthWrite={false} /></mesh>
        </group>
      )}
      {fireball > 0 && <pointLight position={[0, 140, 0]} intensity={60000 * (1 - fireball * 0.8)} distance={1400} color="#FFC878" />}
      <mesh position={[0, 0.05 + Math.sin(t) * 0, 0]} rotation={[-Math.PI / 2, 0, 0]}><circleGeometry args={[30, 32]} /><meshStandardMaterial color="#3E4A2A" roughness={1} /></mesh>
    </>
  );
};

/** 4 STEVE: a narrow east–west purple ribbon with green picket-fence bars beneath, over a dark prairie. */
export const Steve: React.FC<{ t: number; fence?: boolean; aurora?: boolean }> = ({ t, fence = true, aurora = true }) => {
  const pts = useMemo(() => Array.from({ length: 60 }, (_, i) => i), []);
  return (
    <>
      <Ground color="#0C120E" flat />
      {pts.map((i) => {
        const x = -900 + i * 30, y = 260 + Math.sin(i * 0.12) * 30 - Math.abs(i - 30) * 2, z = -400 + Math.sin(i * 0.07) * 40;
        return (
          <group key={i} position={[x, y, z]}>
            <mesh scale={[34, 120, 4]}><boxGeometry args={[1, 1, 1]} /><meshBasicMaterial color="#C070FF" transparent opacity={0.4 + 0.1 * Math.sin(t * 1.5 + i * 0.3)} depthWrite={false} /></mesh>
            <mesh scale={[34, 40, 2]}><boxGeometry args={[1, 1, 1]} /><meshBasicMaterial color="#F0D8FF" transparent opacity={0.45} depthWrite={false} /></mesh>
            {fence && i % 2 === 0 && <mesh position={[0, -110, 0]} scale={[7, 50 + 15 * Math.sin(t * 2 + i), 3]}><boxGeometry args={[1, 1, 1]} /><meshBasicMaterial color="#6CFF9A" transparent opacity={0.55} depthWrite={false} /></mesh>}
          </group>
        );
      })}
      {aurora && Array.from({ length: 40 }, (_, i) => <mesh key={`a${i}`} position={[-800 + i * 40, 160, -900]} scale={[30, 180 + 40 * Math.sin(i * 0.5 + t), 4]}><boxGeometry args={[1, 1, 1]} /><meshBasicMaterial color="#3CFF8A" transparent opacity={0.12} depthWrite={false} /></mesh>)}
      {Array.from({ length: 40 }, (_, i) => <mesh key={`p${i}`} position={[(rnd(i) - 0.5) * 900, 5, -60 - rnd(i + 4) * 300]}><coneGeometry args={[4, 16, 6]} /><meshStandardMaterial color="#05080A" /></mesh>)}
    </>
  );
};

/** 5 Skyquake: a calm lake with houses on the shore and expanding sound rings in the air. */
export const BoomLake: React.FC<{ t: number; boom?: number }> = ({ t, boom = 1 }) => (
  <>
    <Ground color="#3E5A34" />
    <mesh position={[0, 0.6, -80]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[1600, 260]} /><meshStandardMaterial color="#2F5A7A" metalness={0.3} roughness={0.15} /></mesh>
    {Array.from({ length: 8 }, (_, i) => (
      <group key={i} position={[-140 + i * 40, 0, 70 + rnd(i) * 30]}>
        <mesh position={[0, 5, 0]}><boxGeometry args={[14, 10, 12]} /><meshStandardMaterial color={["#E8E0D0", "#C84A3A", "#F2F2EA", "#6A8AB0"][i % 4]} /></mesh>
        <mesh position={[0, 12.5, 0]} rotation={[0, Math.PI / 4, 0]}><coneGeometry args={[11, 5, 4]} /><meshStandardMaterial color="#4A3A34" /></mesh>
      </group>
    ))}
    {boom > 0 && Array.from({ length: 4 }, (_, k) => {
      const ph = (t * 0.35 + k / 4) % 1;
      return <mesh key={k} position={[40, 90, -200]}><sphereGeometry args={[20 + ph * 300, 32, 16]} /><meshBasicMaterial color="#FFFFFF" wireframe transparent opacity={boom * (1 - ph) * 0.25} depthWrite={false} /></mesh>;
    })}
  </>
);

/** 6 Ball lightning: a glowing orb drifting low over a field in a storm, next to a power line. */
export const BallLightning: React.FC<{ t: number }> = ({ t }) => {
  const x = -30 + t * 4, y = 6 + Math.sin(t * 1.3) * 1.2, z = Math.sin(t * 0.5) * 6;
  return (
    <>
      <ambientLight intensity={0.6} color="#6A7A9A" />
      <Ground color="#2A3824" />
      {[-80, 0, 80].map((px) => <mesh key={px} position={[px, 15, -30]}><cylinderGeometry args={[0.6, 0.8, 30, 6]} /><meshStandardMaterial color="#4A3A2A" /></mesh>)}
      {[-1, 1].map((s) => <mesh key={s} position={[0, 28 + s * 0.5, -30 + s * 2]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.12, 0.12, 200, 4]} /><meshStandardMaterial color="#111" /></mesh>)}
      <mesh position={[40, 7, -50]}><boxGeometry args={[20, 14, 16]} /><meshStandardMaterial color="#8A7A6A" /></mesh>
      <mesh position={[40, 17, -50]} rotation={[0, Math.PI / 4, 0]}><coneGeometry args={[15, 7, 4]} /><meshStandardMaterial color="#3A2E2A" /></mesh>
      <group position={[x, y, z]}>
        <mesh><sphereGeometry args={[1.6, 24, 16]} /><meshBasicMaterial color="#FFF6D0" /></mesh>
        <mesh scale={2.2}><sphereGeometry args={[1.6, 24, 16]} /><meshBasicMaterial color="#FFB24A" transparent opacity={0.25 + 0.1 * Math.sin(t * 20)} depthWrite={false} /></mesh>
        <pointLight intensity={900} distance={70} color="#FFD27A" />
      </group>
    </>
  );
};
