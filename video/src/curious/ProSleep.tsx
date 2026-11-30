import React from "react";
import * as THREE from "three";

// Curious Minutes ep12 pieces at real scale (meters), used with RealBedroom (ProModels) inside ProStage (Pro3D). ILLUSTRATIONS.
const MAT = { color: "#D9C7B0", roughness: 0.35, clearcoat: 0.6, clearcoatRoughness: 0.3 } as const;
const J: React.FC<{ r: number; p?: [number, number, number] }> = ({ r, p = [0, 0, 0] }) => <mesh position={p}><sphereGeometry args={[r, 24, 18]} /><meshPhysicalMaterial {...MAT} color="#C9B49A" /></mesh>;
const Limb: React.FC<{ len: number; r: number; children?: React.ReactNode; rot?: [number, number, number]; p?: [number, number, number] }> = ({ len, r, children, rot = [0, 0, 0], p = [0, 0, 0] }) => (
  <group position={p} rotation={rot}>
    <J r={r * 1.15} />
    <mesh position={[0, -len / 2, 0]}><capsuleGeometry args={[r, len - r * 2, 10, 20]} /><meshPhysicalMaterial {...MAT} /></mesh>
    <group position={[0, -len, 0]}>{children}</group>
  </group>
);

/** An artist's-mannequin figure, 1.75 m tall, facing +z. `walk` 0..1 animates a slow sleepwalking gait at time t. */
export const Mannequin: React.FC<{ t: number; walk?: number; position?: [number, number, number]; rotation?: number }> = ({ t, walk = 1, position = [0, 0, 0], rotation = 0 }) => {
  const s = Math.sin(t * 2.2) * walk;
  return (
    <group position={position} rotation={[0, rotation, 0]}>
      <group position={[0, 0.92 + Math.abs(Math.cos(t * 2.2)) * 0.015 * walk, 0]}>
        {/* pelvis + torso */}
        <mesh position={[0, 0.02, 0]} scale={[0.17, 0.1, 0.11]}><sphereGeometry args={[1, 28, 20]} /><meshPhysicalMaterial {...MAT} /></mesh>
        <mesh position={[0, 0.2, 0]}><cylinderGeometry args={[0.1, 0.13, 0.18, 24]} /><meshPhysicalMaterial {...MAT} /></mesh>
        <mesh position={[0, 0.42, 0]} scale={[0.19, 0.2, 0.12]}><sphereGeometry args={[1, 32, 24]} /><meshPhysicalMaterial {...MAT} /></mesh>
        <mesh position={[0, 0.63, 0]}><cylinderGeometry args={[0.04, 0.05, 0.1, 16]} /><meshPhysicalMaterial {...MAT} /></mesh>
        {/* head: egg shape, faint face features, eyes open */}
        <group position={[0, 0.78, 0.01]}>
          <mesh scale={[0.095, 0.12, 0.105]}><sphereGeometry args={[1, 40, 30]} /><meshPhysicalMaterial {...MAT} /></mesh>
          <mesh position={[0, -0.005, 0.1]} scale={[0.016, 0.03, 0.02]}><sphereGeometry args={[1, 16, 12]} /><meshPhysicalMaterial {...MAT} /></mesh>
          {[-1, 1].map((k) => <mesh key={k} position={[k * 0.035, 0.025, 0.088]}><sphereGeometry args={[0.012, 16, 12]} /><meshPhysicalMaterial color="#2A2228" roughness={0.2} clearcoat={1} /></mesh>)}
        </group>
        {/* arms: hanging, slightly forward as he walks */}
        {[-1, 1].map((k) => (
          <Limb key={`a${k}`} len={0.3} r={0.04} p={[k * 0.22, 0.56, 0]} rot={[-0.15 - k * s * 0.15, 0, k * 0.12]}>
            <Limb len={0.27} r={0.034} rot={[-0.35, 0, 0]}>
              <mesh position={[0, -0.06, 0]} scale={[0.04, 0.07, 0.025]}><sphereGeometry args={[1, 16, 12]} /><meshPhysicalMaterial {...MAT} /></mesh>
            </Limb>
          </Limb>
        ))}
        {/* legs */}
        {[-1, 1].map((k) => (
          <Limb key={`l${k}`} len={0.44} r={0.06} p={[k * 0.09, -0.02, 0]} rot={[k * s * 0.35, 0, 0]}>
            <Limb len={0.42} r={0.045} rot={[Math.max(0, -k * s) * 0.5, 0, 0]}>
              <mesh position={[0, -0.02, 0.06]} scale={[0.045, 0.035, 0.11]}><sphereGeometry args={[1, 16, 12]} /><meshPhysicalMaterial {...MAT} /></mesh>
            </Limb>
          </Limb>
        ))}
      </group>
    </group>
  );
};

/** The "presence": a tall soft-edged black figure standing beside the bed. */
export const Presence: React.FC<{ t: number; o?: number; position?: [number, number, number] }> = ({ t, o = 1, position = [0.95, 0, -0.35] }) => (
  <group position={position}>
    {[1, 1.08, 1.18, 1.3].map((k, i) => (
      <group key={i} scale={[k, 1 + (k - 1) * 0.3, k]}>
        <mesh position={[0, 0.9, 0]} scale={[0.26, 0.85, 0.18]} userData={{ noShadow: true }}><sphereGeometry args={[1, 32, 24]} /><meshBasicMaterial color="#000000" transparent opacity={(i === 0 ? 0.95 : 0.22) * o * (0.9 + 0.1 * Math.sin(t * 1.7 + i))} depthWrite={false} /></mesh>
        <mesh position={[0, 1.83, 0]} userData={{ noShadow: true }}><sphereGeometry args={[0.13, 24, 18]} /><meshBasicMaterial color="#000000" transparent opacity={(i === 0 ? 0.95 : 0.22) * o} depthWrite={false} /></mesh>
      </group>
    ))}
  </group>
);

/** Translucent dream bubbles rising from the sleeper's head, each holding a glowing shape. */
export const Dreams: React.FC<{ t: number; origin?: [number, number, number] }> = ({ t, origin = [0, 0.85, -0.55] }) => (
  <group position={origin}>
    {Array.from({ length: 6 }, (_, i) => {
      const ph = (t * 0.18 + i / 6) % 1;
      const col = ["#FFD23F", "#7FE3FF", "#FF7AA8", "#9FE3B0", "#B07AFF", "#FFB070"][i];
      return (
        <group key={i} position={[Math.sin(i * 2.1 + t * 0.4) * 0.35, ph * 1.4, Math.cos(i * 1.3) * 0.2]} scale={0.1 + ph * 0.18}>
          <mesh userData={{ noShadow: true }}><sphereGeometry args={[1, 40, 30]} /><meshPhysicalMaterial color="#FFFFFF" transmission={0.9} thickness={0.2} roughness={0.05} ior={1.2} iridescence={1} transparent opacity={0.6 * (1 - ph * 0.7)} /></mesh>
          <mesh rotation={[t, t * 0.7, 0]} scale={0.45} userData={{ noShadow: true }}>{i % 2 ? <boxGeometry args={[1, 1, 1]} /> : <icosahedronGeometry args={[0.8, 0]} />}<meshStandardMaterial color={col} emissive={col} emissiveIntensity={1.2} toneMapped={false} /></mesh>
        </group>
      );
    })}
  </group>
);

/** A bright burst and expanding rings around the sleeper's head (exploding head syndrome). */
export const Burst: React.FC<{ t: number; period?: number; origin?: [number, number, number] }> = ({ t, period = 2.6, origin = [0, 0.72, -0.6] }) => {
  const p = (t % period) / period;
  const k = p < 0.3 ? 1 - p / 0.3 : 0;
  return (
    <group position={origin}>
      {[0, 1, 2].map((i) => <mesh key={i} rotation={[Math.PI / 2, 0, 0]} userData={{ noShadow: true }}><torusGeometry args={[0.15 + p * 0.9 + i * 0.12, 0.008, 8, 64]} /><meshBasicMaterial color="#FFE6A0" transparent opacity={0.7 * k * (1 - i * 0.3)} /></mesh>)}
      <mesh userData={{ noShadow: true }}><sphereGeometry args={[0.08 + (1 - k) * 0.1, 20, 14]} /><meshBasicMaterial color="#FFF4D0" transparent opacity={0.5 * k} /></mesh>
      <pointLight intensity={k * 1.5} distance={2.5} color="#FFF0C0" />
    </group>
  );
};

/** A realistic close-up eye whose iris snaps left and right in a signal pattern. */
export const ProEye: React.FC<{ t: number }> = ({ t }) => {
  const x = Math.sin(t * 3) > 0 ? 0.3 : -0.3;
  const irisTex = React.useMemo(() => {
    const c = document.createElement("canvas"); c.width = 256; c.height = 256;
    const g = c.getContext("2d")!;
    const gr = g.createRadialGradient(128, 128, 20, 128, 128, 128);
    gr.addColorStop(0, "#1A2A40"); gr.addColorStop(0.35, "#3F78B0"); gr.addColorStop(0.8, "#2A5A88"); gr.addColorStop(1, "#10202E");
    g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 160; i++) { const a = (i / 160) * Math.PI * 2; g.strokeStyle = `rgba(${150 + (i % 5) * 20},${190 + (i % 3) * 15},230,0.25)`; g.beginPath(); g.moveTo(128 + Math.cos(a) * 30, 128 + Math.sin(a) * 30); g.lineTo(128 + Math.cos(a) * 120, 128 + Math.sin(a) * 120); g.stroke(); }
    g.fillStyle = "#050507"; g.beginPath(); g.arc(128, 128, 34, 0, Math.PI * 2); g.fill();
    const t2 = new THREE.CanvasTexture(c); t2.colorSpace = THREE.SRGBColorSpace; return t2;
  }, []);
  return (
    <group>
      <mesh scale={[1.25, 1, 1]}><sphereGeometry args={[1, 64, 48]} /><meshPhysicalMaterial color="#F4EEEA" roughness={0.25} clearcoat={1} clearcoatRoughness={0.05} /></mesh>
      <group position={[x, 0, Math.sqrt(1 - (x / 1.25) ** 2) + 0.02]} rotation={[0, x * 0.9, 0]}>
        <mesh><circleGeometry args={[0.42, 64]} /><meshPhysicalMaterial map={irisTex} roughness={0.3} clearcoat={1} /></mesh>
      </group>
      <mesh position={[0, 0, 0.25]} scale={[1.33, 1.06, 1]}><torusGeometry args={[0.96, 0.16, 20, 64]} /><meshPhysicalMaterial color="#DFA487" roughness={0.5} sheen={0.5} sheenColor="#FFC8B0" /></mesh>
    </group>
  );
};
