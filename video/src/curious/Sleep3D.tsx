import React from "react";

// Curious Minutes ep12: weird things your body does while you sleep. Pieces placed inside BodyStage (Body3D). All ILLUSTRATIONS, simplified.
const SKIN = "#E8B49A";

/** A dark bedroom: floor, back wall, a window with moonlight, and a bed with a sleeper. */
export const Bedroom: React.FC<{ t: number; children?: React.ReactNode; awake?: number }> = ({ t, children, awake = 0 }) => (
  <group>
    <mesh position={[0, -0.6, 0]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[14, 14]} /><meshStandardMaterial color="#2A2430" /></mesh>
    <mesh position={[0, 3, -4]}><planeGeometry args={[14, 8]} /><meshStandardMaterial color="#232A40" /></mesh>
    <mesh position={[3, 3.2, -3.95]}><planeGeometry args={[1.8, 2.2]} /><meshBasicMaterial color="#8FA8D8" /></mesh>
    <pointLight position={[3, 3, -2]} intensity={6} distance={12} color="#9FB8FF" />
    <mesh position={[0, -0.35, 0]}><boxGeometry args={[2.4, 0.5, 5]} /><meshStandardMaterial color="#4A5A8A" /></mesh>
    <mesh position={[0, -0.05, 0]}><boxGeometry args={[2.3, 0.15, 4.9]} /><meshStandardMaterial color="#E8ECF4" /></mesh>
    <mesh position={[0, 0.15, -2.0]}><boxGeometry args={[1.4, 0.3, 0.8]} /><meshStandardMaterial color="#FFFFFF" /></mesh>
    <mesh position={[0, 0.5, -2.0]}><sphereGeometry args={[0.38, 24, 16]} /><meshStandardMaterial color={SKIN} /></mesh>
    {[-1, 1].map((s) => <mesh key={s} position={[s * 0.13, 0.62, -1.68]} scale={[1, awake > 0.5 ? 1 : 0.15, 1]}><sphereGeometry args={[0.05, 12, 8]} /><meshBasicMaterial color="#14151B" /></mesh>)}
    <mesh position={[0, 0.35, 0.3]} rotation={[Math.PI / 2, 0, 0]} scale={[1, 1, 0.55]}><capsuleGeometry args={[0.55, 2.8, 12, 24]} /><meshStandardMaterial color="#7A9AD0" /></mesh>
    {children}
    {t < 0 && null}
  </group>
);

/** A shadow figure standing by the bed (the "presence" people report). */
export const Shadow: React.FC<{ t: number; o?: number }> = ({ t, o = 1 }) => (
  <group position={[1.9, 0, -1.2]}>
    <mesh position={[0, 1.2, 0]} scale={[0.55, 1.4, 0.4]}><capsuleGeometry args={[0.6, 1.2, 8, 16]} /><meshBasicMaterial color="#05060A" transparent opacity={0.85 * o * (0.85 + 0.15 * Math.sin(t * 2))} /></mesh>
    <mesh position={[0, 3.0, 0]}><sphereGeometry args={[0.38, 16, 12]} /><meshBasicMaterial color="#05060A" transparent opacity={0.85 * o} /></mesh>
  </group>
);

/** Dream bubbles rising from the sleeper's head, each with a simple shape inside. */
export const DreamBubbles: React.FC<{ t: number }> = ({ t }) => (
  <group position={[0, 0.8, -2.0]}>
    {Array.from({ length: 5 }, (_, i) => {
      const ph = (t * 0.25 + i / 5) % 1;
      const col = ["#FFD23F", "#7FE3FF", "#FF7AA8", "#9FE3B0", "#B07AFF"][i];
      return (
        <group key={i} position={[Math.sin(i * 2.1 + t * 0.5) * 0.8, ph * 4, Math.cos(i * 1.3) * 0.4]} scale={0.3 + ph * 0.6}>
          <mesh><sphereGeometry args={[0.6, 24, 16]} /><meshStandardMaterial color="#DDE8FF" transparent opacity={0.3 * (1 - ph * 0.6)} depthWrite={false} /></mesh>
          <mesh rotation={[t, t * 0.7, 0]}>{i % 2 ? <boxGeometry args={[0.4, 0.4, 0.4]} /> : <octahedronGeometry args={[0.3]} />}<meshStandardMaterial color={col} emissive={col} emissiveIntensity={0.4} /></mesh>
        </group>
      );
    })}
  </group>
);

/** A burst of light and sound rings around the head (exploding head syndrome). `bang` 0..1. */
export const Bang: React.FC<{ t: number; period?: number }> = ({ t, period = 3 }) => {
  const p = (t % period) / period;
  const k = p < 0.25 ? 1 - p / 0.25 : 0;
  return (
    <group position={[0, 0.5, -2.0]}>
      {[0, 1, 2].map((i) => <mesh key={i} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.5 + (p * 3 + i * 0.4), 0.03, 6, 48]} /><meshBasicMaterial color="#FFE27A" transparent opacity={k * (1 - i * 0.3)} /></mesh>)}
      <pointLight intensity={k * 60} distance={8} color="#FFF0C0" />
    </group>
  );
};

/** A sleepwalker walking slowly forward with arms down and eyes open. */
export const Walker: React.FC<{ t: number }> = ({ t }) => {
  const step = Math.sin(t * 2.4);
  return (
    <group position={[3.2, -0.6, -2.5 + (t * 0.35) % 5]} rotation={[0, 0, 0]}>
      <mesh position={[0, 1.55, 0]}><capsuleGeometry args={[0.32, 0.9, 8, 16]} /><meshStandardMaterial color="#7A9AD0" /></mesh>
      <mesh position={[0, 2.45, 0]}><sphereGeometry args={[0.3, 20, 14]} /><meshStandardMaterial color={SKIN} /></mesh>
      {[-1, 1].map((s) => <mesh key={s} position={[s * 0.1, 2.5, 0.27]}><sphereGeometry args={[0.04, 10, 8]} /><meshBasicMaterial color="#14151B" /></mesh>)}
      {[-1, 1].map((s) => <group key={`l${s}`} position={[s * 0.15, 0.95, 0]} rotation={[s * step * 0.4, 0, 0]}><mesh position={[0, -0.5, 0]}><capsuleGeometry args={[0.11, 0.8, 6, 10]} /><meshStandardMaterial color="#5A6A9A" /></mesh></group>)}
      {[-1, 1].map((s) => <group key={`a${s}`} position={[s * 0.42, 1.95, 0]} rotation={[-s * step * 0.15, 0, s * 0.08]}><mesh position={[0, -0.45, 0]}><capsuleGeometry args={[0.08, 0.7, 6, 10]} /><meshStandardMaterial color="#7A9AD0" /></mesh></group>)}
    </group>
  );
};

/** A close-up eye whose pupil sweeps left and right in a signal pattern (lucid dream eye signals). */
export const SignalEye: React.FC<{ t: number }> = ({ t }) => {
  const x = Math.sin(t * 3) > 0 ? 0.32 : -0.32;
  return (
    <group>
      <mesh scale={[1.3, 1, 1]}><sphereGeometry args={[1, 40, 30]} /><meshStandardMaterial color="#F6F2EE" roughness={0.3} /></mesh>
      <group position={[x, 0, Math.sqrt(1 - (x / 1.3) ** 2) + 0.09]}>
        <mesh><circleGeometry args={[0.45, 32]} /><meshStandardMaterial color="#3A6AA0" /></mesh>
        <mesh position={[0, 0, 0.01]}><circleGeometry args={[0.2, 24]} /><meshBasicMaterial color="#0A0A10" /></mesh>
      </group>
      <mesh position={[0, 0, 0.35]} scale={[1.35, 1.05, 1]}><torusGeometry args={[0.98, 0.12, 12, 48]} /><meshStandardMaterial color={SKIN} /></mesh>
    </group>
  );
};
