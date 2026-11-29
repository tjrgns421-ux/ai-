import React from "react";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";

// Curious Minutes ep11: weird things your body does. A soft studio stage plus simple anatomical models. All ILLUSTRATIONS, simplified, not to scale.
export type ShotB = { pos: THREE.Vector3; look: THREE.Vector3; fov?: number };
const Rig: React.FC<{ sh: ShotB; bg: string }> = ({ sh, bg }) => {
  const { camera, scene } = useThree();
  camera.position.copy(sh.pos);
  camera.lookAt(sh.look);
  const c = camera as THREE.PerspectiveCamera;
  if (sh.fov && c.fov !== sh.fov) {
    c.fov = sh.fov;
    c.updateProjectionMatrix();
  }
  scene.background = new THREE.Color(bg);
  scene.fog = null;
  return null;
};
export const BodyStage: React.FC<{ shot: ShotB; children?: React.ReactNode; width?: number; height?: number; bg?: string; dark?: boolean }> = ({ shot, children, width = 1920, height = 1080, bg = "#1B2433", dark }) => (
  <ThreeCanvas width={width} height={height} gl={{ antialias: true }} camera={{ fov: shot.fov ?? 40, near: 0.05, far: 500 }}>
    <Rig sh={shot} bg={dark ? "#070A12" : bg} />
    <hemisphereLight args={["#EAF2FF", "#2A2030", dark ? 0.35 : 0.9]} />
    <directionalLight position={[4, 6, 5]} intensity={dark ? 0.6 : 2.2} />
    <directionalLight position={[-5, 2, -3]} intensity={0.6} color="#9FC8FF" />
    {children}
  </ThreeCanvas>
);
const SKIN = "#E8B49A";
const pulse = (t: number, period: number, len = 0.25) => { const p = (t % period) / period; return p < len ? Math.sin((p / len) * Math.PI) : 0; };

/** 1 Hiccup: translucent torso with two lungs, a domed diaphragm that snaps down, and vocal cords that close. `hic` drives the cycle (seconds). */
export const Torso: React.FC<{ t: number; period?: number }> = ({ t, period = 2.2 }) => {
  const k = pulse(t, period, 0.18);
  const close = pulse(t - 0.08, period, 0.12);
  return (
    <group>
      <mesh scale={[1.6, 2.2, 1]}><sphereGeometry args={[1, 32, 24]} /><meshStandardMaterial color={SKIN} transparent opacity={0.18} depthWrite={false} /></mesh>
      {[-1, 1].map((s) => <mesh key={s} position={[s * 0.62, 0.35 - k * 0.12, 0]} scale={[0.55, 0.95 + k * 0.15, 0.5]}><sphereGeometry args={[1, 28, 20]} /><meshStandardMaterial color="#F08A8A" roughness={0.6} /></mesh>)}
      <mesh position={[0, 1.6, 0]}><cylinderGeometry args={[0.16, 0.16, 1.2, 16]} /><meshStandardMaterial color="#F2C0B0" /></mesh>
      {[-1, 1].map((s) => <mesh key={`c${s}`} position={[s * (0.09 - close * 0.07), 2.0, 0]} rotation={[0, 0, s * 0.2]}><boxGeometry args={[0.06, 0.02, 0.22]} /><meshStandardMaterial color="#C03A4A" /></mesh>)}
      <mesh position={[0, -0.75 - k * 0.35, 0]} rotation={[Math.PI, 0, 0]} scale={[1.35, 0.5, 0.9]}><sphereGeometry args={[1, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2]} /><meshStandardMaterial color="#D2463C" side={THREE.DoubleSide} roughness={0.5} emissive="#5A0A08" emissiveIntensity={k} /></mesh>
      <mesh position={[0.2, -1.4, 0.1]} scale={[0.7, 0.45, 0.5]}><sphereGeometry args={[1, 24, 16]} /><meshStandardMaterial color="#E8A070" /></mesh>
      {/* air bubble rising from the stomach (burp idea) */}
      <mesh position={[0.2, -1.3 + ((t % period) / period) * 2.4, 0.3]}><sphereGeometry args={[0.12, 16, 12]} /><meshStandardMaterial color="#DFF4FF" transparent opacity={0.8} /></mesh>
    </group>
  );
};

/** 2 Fingertip: a finger whose pad wrinkles (`wrinkle` 0..1) while the blood vessels under the skin narrow. */
export const Finger: React.FC<{ wrinkle?: number; cut?: boolean }> = ({ wrinkle = 0, cut = false }) => (
  <group rotation={[0, 0, Math.PI / 2]}>
    <mesh><capsuleGeometry args={[0.6, 2.6, 16, 32]} /><meshStandardMaterial color={SKIN} roughness={0.7} transparent={cut} opacity={cut ? 0.35 : 1} depthWrite={!cut} /></mesh>
    <mesh position={[0, 1.35, 0.5]} rotation={[0.15, 0, 0]} scale={[0.42, 0.55, 0.12]}><sphereGeometry args={[1, 24, 16]} /><meshStandardMaterial color="#F6D8D0" roughness={0.3} /></mesh>
    {wrinkle > 0.02 && Array.from({ length: 12 }, (_, i) => <mesh key={i} position={[0, 0.55 + i * 0.09, 0]} rotation={[Math.PI / 2 + Math.sin(i * 1.7) * 0.12, Math.cos(i * 2.3) * 0.12, 0]}><torusGeometry args={[0.6 - Math.max(0, i - 8) * 0.04, 0.035 * wrinkle, 6, 40]} /><meshStandardMaterial color="#C98E78" /></mesh>)}
    {[-0.25, 0, 0.25].map((x, i) => <mesh key={i} position={[x, 0.2, 0]}><cylinderGeometry args={[0.07 - wrinkle * 0.04, 0.07 - wrinkle * 0.04, 2.8, 12]} /><meshStandardMaterial color="#C0303A" transparent opacity={cut ? 1 : 0} /></mesh>)}
    <mesh position={[0, -0.6, 0.0]}><cylinderGeometry args={[0.05, 0.05, 2.6, 10]} /><meshStandardMaterial color="#F2E070" emissive="#F2E070" emissiveIntensity={wrinkle} transparent opacity={cut ? 1 : 0} /></mesh>
  </group>
);

/** 3 Yawn chain: a row of simple heads; each opens its mouth one after another. */
export const Heads: React.FC<{ t: number; n?: number }> = ({ t, n = 5 }) => (
  <group>
    {Array.from({ length: n }, (_, i) => {
      const open = Math.max(0, Math.sin(Math.min(Math.PI, Math.max(0, t - i * 0.9) * 1.6)));
      const x = (i - (n - 1) / 2) * 2.2;
      return (
        <group key={i} position={[x, 0, 0]} rotation={[-open * 0.25, 0, 0]}>
          <mesh scale={[0.85, 1, 0.85]}><sphereGeometry args={[1, 32, 24]} /><meshStandardMaterial color={["#E8B49A", "#C98A6A", "#F0C8B0", "#8A5A40", "#E0A888"][i % 5]} roughness={0.7} /></mesh>
          {[-1, 1].map((s) => <mesh key={s} position={[s * 0.3, 0.25, 0.75]} scale={[1, 1 - open * 0.8, 1]}><sphereGeometry args={[0.1, 12, 10]} /><meshBasicMaterial color="#1A1A22" /></mesh>)}
          <mesh position={[0, -0.35, 0.78]} scale={[0.3, 0.06 + open * 0.38, 0.1]}><sphereGeometry args={[1, 20, 14]} /><meshBasicMaterial color="#4A1418" /></mesh>
          <mesh position={[0, 0.5 - i * 0.0, -0.2]} scale={[0.9, 0.45, 0.9]}><sphereGeometry args={[1, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2]} /><meshStandardMaterial color={["#3A2A20", "#1A1410", "#8A6030", "#0E0A08", "#5A3A20"][i % 5]} /></mesh>
        </group>
      );
    })}
  </group>
);

/** 4 Goosebumps: a skin block cut away to show hairs, each with a tiny muscle; `lift` 0..1 raises hairs and bumps. */
export const SkinBlock: React.FC<{ lift?: number }> = ({ lift = 0 }) => (
  <group>
    <mesh position={[0, -0.5, 0]}><boxGeometry args={[6, 1, 4]} /><meshStandardMaterial color="#F0C2A8" roughness={0.8} /></mesh>
    <mesh position={[0, -1.6, 0]}><boxGeometry args={[6, 1.2, 4]} /><meshStandardMaterial color="#F6E2C8" roughness={0.9} /></mesh>
    {Array.from({ length: 15 }, (_, i) => {
      const x = -2.4 + (i % 5) * 1.2, z = -1.4 + Math.floor(i / 5) * 1.4;
      const ang = 1.15 - lift * 1.0;
      return (
        <group key={i} position={[x, 0, z]}>
          <mesh position={[0, lift * 0.12, 0]} scale={[0.32, 0.12 + lift * 0.22, 0.32]}><sphereGeometry args={[1, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2]} /><meshStandardMaterial color="#EDB59A" /></mesh>
          <group rotation={[0, 0, -ang]}><mesh position={[0, 0.7, 0]}><cylinderGeometry args={[0.025, 0.035, 1.4, 6]} /><meshStandardMaterial color="#3A2A20" /></mesh></group>
          <mesh position={[0, -0.6, 0]}><cylinderGeometry args={[0.08, 0.08, 0.8, 8]} /><meshStandardMaterial color="#8A5A40" /></mesh>
          <mesh position={[0.25, -0.45, 0]} rotation={[0, 0, 0.9 - lift * 0.4]} scale={[1, 1 - lift * 0.3, 1]}><cylinderGeometry args={[0.05, 0.05, 0.6, 8]} /><meshStandardMaterial color="#D03040" emissive="#600010" emissiveIntensity={lift} /></mesh>
        </group>
      );
    })}
  </group>
);

/** 5 Sun sneeze: an eye and a nose linked to the brain by two nerves; a light pulse runs down the optic nerve and spills into the nose nerve. */
export const SneezeWiring: React.FC<{ t: number }> = ({ t }) => {
  const p = (t % 3) / 3;
  const a = new THREE.CatmullRomCurve3([new THREE.Vector3(2.2, 0.6, 0), new THREE.Vector3(0.8, 0.9, 0), new THREE.Vector3(-1.2, 1.4, 0)]);
  const b = new THREE.CatmullRomCurve3([new THREE.Vector3(2.0, -0.8, 0), new THREE.Vector3(0.6, -0.2, 0), new THREE.Vector3(-1.2, 1.2, 0)]);
  const pa = a.getPoint(Math.min(1, p * 2)), pb = b.getPoint(Math.max(0, 1 - (p - 0.5) * 2));
  return (
    <group>
      <mesh position={[-2.2, 1.6, 0]} scale={[1.4, 1.1, 1.1]}><sphereGeometry args={[1, 32, 24]} /><meshStandardMaterial color="#F2B8C8" roughness={0.6} transparent opacity={0.8} /></mesh>
      <mesh position={[2.6, 0.6, 0]}><sphereGeometry args={[0.45, 32, 24]} /><meshStandardMaterial color="#FFFFFF" /></mesh>
      <mesh position={[3.0, 0.6, 0]}><sphereGeometry args={[0.18, 20, 14]} /><meshStandardMaterial color="#3A6AA0" /></mesh>
      <mesh position={[2.4, -0.9, 0]} rotation={[0, 0, -0.3]} scale={[0.5, 0.8, 0.5]}><coneGeometry args={[0.6, 1.2, 20]} /><meshStandardMaterial color={SKIN} /></mesh>
      <mesh><tubeGeometry args={[a, 40, 0.07, 8, false]} /><meshStandardMaterial color="#F2E070" /></mesh>
      <mesh><tubeGeometry args={[b, 40, 0.07, 8, false]} /><meshStandardMaterial color="#7FD0FF" /></mesh>
      {p < 0.5 && <mesh position={pa}><sphereGeometry args={[0.18, 16, 12]} /><meshBasicMaterial color="#FFF6B0" /></mesh>}
      {p >= 0.5 && <mesh position={pb}><sphereGeometry args={[0.18, 16, 12]} /><meshBasicMaterial color="#BFF0FF" /></mesh>}
      <mesh position={[4.5, 2.5, 0]}><sphereGeometry args={[0.6, 24, 16]} /><meshBasicMaterial color="#FFE27A" /></mesh>
      <pointLight position={[4.5, 2.5, 1]} intensity={20} distance={8} color="#FFE27A" />
    </group>
  );
};

/** 6 Hypnic jerk: a sleeper on a bed whose body twitches (`jerk` timing) with a faint "falling" streak above. */
export const Sleeper: React.FC<{ t: number; period?: number }> = ({ t, period = 3.5 }) => {
  const j = pulse(t, period, 0.08);
  return (
    <group>
      <mesh position={[0, -0.35, 0]}><boxGeometry args={[2.4, 0.5, 5]} /><meshStandardMaterial color="#4A5A8A" /></mesh>
      <mesh position={[0, -0.05, 0]}><boxGeometry args={[2.3, 0.15, 4.9]} /><meshStandardMaterial color="#E8ECF4" /></mesh>
      <mesh position={[0, 0.15, -2.0]}><boxGeometry args={[1.4, 0.3, 0.8]} /><meshStandardMaterial color="#FFFFFF" /></mesh>
      <group position={[0, j * 0.35, 0]} rotation={[j * 0.15, 0, 0]}>
        <mesh position={[0, 0.5, -2.0]}><sphereGeometry args={[0.38, 24, 16]} /><meshStandardMaterial color={SKIN} /></mesh>
        <mesh position={[0, 0.35, 0.3]} rotation={[Math.PI / 2, 0, 0]} scale={[1, 1, 0.55]}><capsuleGeometry args={[0.55, 2.8, 12, 24]} /><meshStandardMaterial color="#7A9AD0" /></mesh>
      </group>
      {Array.from({ length: 6 }, (_, i) => <mesh key={i} position={[(i - 2.5) * 0.4, 2.4 - ((t * 2 + i * 0.3) % 1.5), -1]}><boxGeometry args={[0.03, 0.4, 0.03]} /><meshBasicMaterial color="#9FB8FF" transparent opacity={0.25 + j * 0.6} /></mesh>)}
    </group>
  );
};
