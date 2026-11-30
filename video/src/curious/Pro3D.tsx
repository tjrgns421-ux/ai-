import React, { useEffect, useMemo } from "react";
import { ThreeCanvas } from "@remotion/three";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { EffectComposer } from "three/examples/jsm/postprocessing/EffectComposer.js";
import { RenderPass } from "three/examples/jsm/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/examples/jsm/postprocessing/UnrealBloomPass.js";
import { GTAOPass } from "three/examples/jsm/postprocessing/GTAOPass.js";
import { OutputPass } from "three/examples/jsm/postprocessing/OutputPass.js";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";

// Curious Minutes "pro" 3D look (from ep12): image-based lighting, soft shadows, ambient occlusion, bloom, filmic tone mapping.
// Built only on three.js core + examples (no extra packages). Scenes remain ILLUSTRATIONS.
export type ShotX = { pos: THREE.Vector3; look: THREE.Vector3; fov?: number };

const FX: React.FC<{ sh: ShotX; bg: string; env: number; bloom: number; ao: boolean; width: number; height: number; room: boolean }> = ({ sh, bg, env, bloom, ao, width, height, room }) => {
  const { gl, scene, camera } = useThree();
  camera.position.copy(sh.pos);
  camera.lookAt(sh.look);
  const c = camera as THREE.PerspectiveCamera;
  if (sh.fov && c.fov !== sh.fov) {
    c.fov = sh.fov;
    c.updateProjectionMatrix();
  }
  const envTex = useMemo(() => {
    const pm = new THREE.PMREMGenerator(gl);
    const t = pm.fromScene(new RoomEnvironment(), 0.04).texture;
    pm.dispose();
    return t;
  }, [gl]);
  useEffect(() => {
    gl.toneMapping = THREE.ACESFilmicToneMapping;
    gl.toneMappingExposure = 1.0;
    gl.shadowMap.enabled = true;
    gl.shadowMap.type = THREE.PCFSoftShadowMap;
    scene.background = new THREE.Color(bg);
    if (room) {
      scene.environment = envTex;
      scene.environmentIntensity = env;
    }
  }, [gl, scene, bg, envTex, env, room]);
  const composer = useMemo(() => {
    const comp = new EffectComposer(gl);
    comp.setSize(width, height);
    comp.addPass(new RenderPass(scene, camera));
    if (ao) {
      const g = new GTAOPass(scene, camera, width, height);
      g.updateGtaoMaterial({ radius: 0.6, distanceExponent: 1.5, thickness: 1.5, scale: 1.2 });
      comp.addPass(g);
    }
    if (bloom > 0) comp.addPass(new UnrealBloomPass(new THREE.Vector2(width / 2, height / 2), bloom, 0.6, 0.92));
    comp.addPass(new OutputPass());
    return comp;
  }, [gl, scene, camera, width, height, bloom, ao]);
  useFrame(() => {
    scene.traverse((o) => {
      const m = o as THREE.Mesh;
      if (m.isMesh && !m.userData.noShadow) {
        m.castShadow = true;
        m.receiveShadow = true;
      }
    });
    composer.render();
  }, 1);
  return null;
};

/** Drop-in stage with the pro look. `dark` = night scene. */
export const ProStage: React.FC<{ shot: ShotX; children?: React.ReactNode; width?: number; height?: number; bg?: string; dark?: boolean; bloom?: number; ao?: boolean; room?: boolean; sun?: number }> = ({ shot, children, width = 1920, height = 1080, bg = "#1B2433", dark, bloom = 0.5, ao = false, room = true, sun }) => (
  <ThreeCanvas width={width} height={height} gl={{ antialias: true }} camera={{ fov: shot.fov ?? 40, near: 0.05, far: 500 }}>
    <FX sh={shot} bg={dark ? "#05070D" : bg} env={dark ? 0.18 : 0.8} bloom={bloom} ao={ao} width={width} height={height} room={room} />
    <hemisphereLight args={["#DDE8FF", "#201820", dark ? 0.12 : 0.5]} />
    <directionalLight position={[4, 7, 5]} intensity={sun ?? (dark ? 0.5 : 2.4)} castShadow={!dark} shadow-mapSize={[2048, 2048]} shadow-bias={-0.0004} shadow-radius={6}
      shadow-camera-left={-8} shadow-camera-right={8} shadow-camera-top={8} shadow-camera-bottom={-8} />
    {children}
  </ThreeCanvas>
);

// ---------- reusable detailed props ----------
const rb = (w: number, h: number, d: number, r = 0.06) => new RoundedBoxGeometry(w, h, d, 4, r);
const SKIN = "#E3A98C";

/** Detailed bedroom: wooden floor, wall with window and moonlight, rounded bed with headboard, duvet, pillow, nightstand and lamp, rug. */
export const ProBedroom: React.FC<{ t: number; children?: React.ReactNode; awake?: number; lamp?: number }> = ({ t, children, awake = 0, lamp = 0.25 }) => {
  const g = useMemo(() => ({ mattress: rb(2.3, 0.45, 4.6, 0.12), frame: rb(2.6, 0.35, 4.9, 0.05), head: rb(2.7, 1.6, 0.18, 0.06), duvet: rb(2.36, 0.22, 3.3, 0.1), pillow: rb(1.3, 0.28, 0.7, 0.13), stand: rb(0.8, 0.8, 0.7, 0.04) }), []);
  const boards = useMemo(() => Array.from({ length: 16 }, (_, i) => i), []);
  const breathe = 1 + Math.sin(t * 1.2) * 0.015;
  return (
    <group>
      {boards.map((i) => <mesh key={i} position={[-7.5 + i, -0.6, 0]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[0.98, 16]} /><meshStandardMaterial color={i % 3 === 0 ? "#5A4030" : i % 3 === 1 ? "#62463A" : "#553C2E"} roughness={0.55} /></mesh>)}
      <mesh position={[0, 3, -3.2]} userData={{ noShadow: false }}><planeGeometry args={[16, 8]} /><meshStandardMaterial color="#3A4560" roughness={0.9} /></mesh>
      <mesh position={[-4, 3, 0]} rotation={[0, Math.PI / 2, 0]}><planeGeometry args={[16, 8]} /><meshStandardMaterial color="#34405A" roughness={0.9} /></mesh>
      {/* window with frame and moonlight */}
      <mesh position={[2.6, 3.2, -3.15]}><planeGeometry args={[2.0, 2.4]} /><meshBasicMaterial color="#9FB8EE" toneMapped={false} /></mesh>
      {[[-1.0, 0, 0.08, 2.5], [1.0, 0, 0.08, 2.5], [0, 1.2, 2.1, 0.08], [0, -1.2, 2.1, 0.08], [0, 0, 0.06, 2.4], [0, 0, 2.0, 0.06]].map(([x, y, w, h], i) => <mesh key={i} position={[2.6 + x, 3.2 + y, -3.1]}><boxGeometry args={[w, h, 0.08]} /><meshStandardMaterial color="#E8E4DC" /></mesh>)}
      <spotLight position={[2.6, 3.4, -2.6]} target-position={[0.2, -0.4, 0.8]} angle={0.55} penumbra={0.8} intensity={60} distance={14} color="#AFC4FF" castShadow shadow-mapSize={[1024, 1024]} />
      {/* rug */}
      <mesh position={[1.9, -0.58, 1.0]} rotation={[-Math.PI / 2, 0, 0]}><circleGeometry args={[1.3, 48]} /><meshStandardMaterial color="#7A4A5A" roughness={1} /></mesh>
      {/* bed */}
      <mesh geometry={g.frame} position={[0, -0.38, 0]}><meshStandardMaterial color="#6B4A34" roughness={0.45} /></mesh>
      <mesh geometry={g.head} position={[0, 0.4, -2.45]}><meshStandardMaterial color="#5E3F2C" roughness={0.4} /></mesh>
      <mesh geometry={g.mattress} position={[0, 0.0, 0.05]}><meshPhysicalMaterial color="#EEF0F4" roughness={0.85} sheen={1} sheenColor="#FFFFFF" /></mesh>
      <mesh geometry={g.pillow} position={[0, 0.36, -1.75]} rotation={[0.08, 0, 0]}><meshPhysicalMaterial color="#F7F7FA" roughness={0.9} sheen={1} sheenColor="#FFFFFF" /></mesh>
      <group scale={[1, breathe, 1]} position={[0, 0.3, 0.55]}>
        <mesh geometry={g.duvet}><meshPhysicalMaterial color="#3E5C9A" roughness={0.8} sheen={1} sheenRoughness={0.5} sheenColor="#8FA8E0" /></mesh>
        <mesh position={[0, 0.2, 0.1]} scale={[0.9, 0.35, 1.45]}><sphereGeometry args={[1, 32, 20]} /><meshPhysicalMaterial color="#3E5C9A" roughness={0.8} sheen={1} sheenColor="#8FA8E0" /></mesh>
      </group>
      {/* sleeper's head with hair, nose, closed/open eyes */}
      <group position={[0, 0.72, -1.55]} rotation={[-1.2, 0, 0]}>
        <mesh scale={[0.32, 0.38, 0.34]}><sphereGeometry args={[1, 40, 30]} /><meshPhysicalMaterial color={SKIN} roughness={0.55} sheen={0.4} sheenColor="#FFC8B0" /></mesh>
        <mesh position={[0, 0.1, -0.06]} scale={[0.34, 0.33, 0.33]}><sphereGeometry args={[1, 32, 24, 0, Math.PI * 2, 0, Math.PI / 1.9]} /><meshStandardMaterial color="#2A1C16" roughness={0.6} /></mesh>
        <mesh position={[0, -0.02, 0.33]} scale={[0.05, 0.08, 0.06]}><sphereGeometry args={[1, 16, 12]} /><meshStandardMaterial color="#D89878" /></mesh>
        {[-1, 1].map((s) => awake > 0.5
          ? <group key={s} position={[s * 0.12, 0.07, 0.29]}><mesh><sphereGeometry args={[0.05, 16, 12]} /><meshPhysicalMaterial color="#FFFFFF" clearcoat={1} roughness={0.1} /></mesh><mesh position={[0, 0, 0.04]}><sphereGeometry args={[0.022, 12, 10]} /><meshBasicMaterial color="#14151B" /></mesh></group>
          : <mesh key={s} position={[s * 0.12, 0.07, 0.3]} rotation={[0, 0, s * 0.1]}><boxGeometry args={[0.09, 0.012, 0.02]} /><meshBasicMaterial color="#3A2018" /></mesh>)}
      </group>
      {/* nightstand + lamp */}
      <mesh geometry={g.stand} position={[-1.8, -0.2, -1.9]}><meshStandardMaterial color="#6B4A34" roughness={0.45} /></mesh>
      <mesh position={[-1.8, 0.35, -1.9]}><cylinderGeometry args={[0.08, 0.14, 0.3, 24]} /><meshStandardMaterial color="#C8B8A0" metalness={0.3} roughness={0.3} /></mesh>
      <mesh position={[-1.8, 0.65, -1.9]} userData={{ noShadow: true }}><cylinderGeometry args={[0.16, 0.26, 0.3, 32, 1, true]} /><meshStandardMaterial color="#F4E6C8" emissive="#FFD9A0" emissiveIntensity={lamp * 3} side={THREE.DoubleSide} /></mesh>
      <pointLight position={[-1.8, 0.7, -1.9]} intensity={lamp * 8} distance={6} color="#FFCF8A" />
      {children}
    </group>
  );
};

/** A tall shadow figure with soft edges (the "presence" in sleep paralysis). */
export const ProShadow: React.FC<{ t: number; o?: number }> = ({ t, o = 1 }) => (
  <group position={[1.7, -0.6, -1.0]}>
    {[1, 1.15, 1.3].map((k, i) => (
      <group key={i} scale={k} userData={{ noShadow: true }}>
        <mesh position={[0, 1.35, 0]} scale={[0.42, 1.2, 0.3]} userData={{ noShadow: true }}><capsuleGeometry args={[0.6, 1.3, 12, 24]} /><meshBasicMaterial color="#000000" transparent opacity={(i === 0 ? 0.9 : 0.25) * o * (0.9 + 0.1 * Math.sin(t * 2))} depthWrite={false} /></mesh>
        <mesh position={[0, 3.05, 0]} userData={{ noShadow: true }}><sphereGeometry args={[0.34, 24, 16]} /><meshBasicMaterial color="#000000" transparent opacity={(i === 0 ? 0.9 : 0.25) * o} depthWrite={false} /></mesh>
      </group>
    ))}
  </group>
);
