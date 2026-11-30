import React, { useEffect, useMemo, useState } from "react";
import { continueRender, delayRender, staticFile } from "remotion";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import { GLTFLoader, GLTF } from "three/examples/jsm/loaders/GLTFLoader.js";
import { HDRLoader } from "three/examples/jsm/loaders/HDRLoader.js";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";

// Real CC0 3D models (Poly Haven) and HDRI lighting for the "pro" look. Units are meters.
// Credits: models and HDRI from Poly Haven (CC0). Listed in each episode's description.
const gltfCache = new Map<string, Promise<GLTF>>();
const loadGltf = (id: string) => {
  if (!gltfCache.has(id)) gltfCache.set(id, new GLTFLoader().loadAsync(staticFile(`models/${id}/${id}.gltf`)));
  return gltfCache.get(id)!;
};
/** A Poly Haven model by id, cloned per use. Holds the render until it has loaded. */
export const Model: React.FC<{ id: string; position?: [number, number, number]; rotation?: [number, number, number]; scale?: number }> = ({ id, position, rotation, scale = 1 }) => {
  const [obj, setObj] = useState<THREE.Object3D | null>(null);
  const [h] = useState(() => delayRender(`model ${id}`));
  const { advance } = useThree();
  useEffect(() => {
    loadGltf(id).then((g) => { setObj(g.scene.clone(true)); }).catch((e) => { console.error(e); continueRender(h); });
  }, [id, h]);
  useEffect(() => {
    if (!obj) return;
    requestAnimationFrame(() => { advance(performance.now()); requestAnimationFrame(() => continueRender(h)); });
  }, [obj, h, advance]);
  return obj ? <primitive object={obj} position={position} rotation={rotation} scale={scale} /> : null;
};

let hdrPromise: Promise<THREE.DataTexture> | null = null;
/** Uses an HDRI as the scene's environment light (reflections and soft fill). */
export const Hdri: React.FC<{ file?: string; intensity?: number; rotation?: number }> = ({ file = "hdri/hotel_room_1k.hdr", intensity = 0.3, rotation = 0 }) => {
  const { gl, scene } = useThree();
  const [h] = useState(() => delayRender("hdri"));
  useEffect(() => {
    if (!hdrPromise) hdrPromise = new HDRLoader().loadAsync(staticFile(file));
    hdrPromise.then((tex) => {
      const pm = new THREE.PMREMGenerator(gl);
      scene.environment = pm.fromEquirectangular(tex).texture;
      pm.dispose();
      continueRender(h);
    }).catch(() => continueRender(h));
  }, [gl, scene, file, h]);
  scene.environmentIntensity = intensity;
  scene.environmentRotation = new THREE.Euler(0, rotation, 0);
  return null;
};

const SKIN = "#DFA487";
const rb = (w: number, h: number, d: number, r: number) => new RoundedBoxGeometry(w, h, d, 5, r);
const woodTex = (() => {
  let t: THREE.CanvasTexture | null = null;
  return () => {
    if (t) return t;
    const c = document.createElement("canvas"); c.width = 512; c.height = 512;
    const x = c.getContext("2d")!;
    for (let i = 0; i < 8; i++) {
      const base = [92, 64, 46].map((v) => v + ((i * 37) % 17) - 8);
      x.fillStyle = `rgb(${base.join(",")})`; x.fillRect(0, i * 64, 512, 64);
      for (let k = 0; k < 40; k++) { x.strokeStyle = `rgba(30,18,10,${0.08 + ((k * 13) % 7) / 60})`; x.beginPath(); const y = i * 64 + ((k * 29) % 62); x.moveTo(0, y); x.bezierCurveTo(170, y + 3, 340, y - 3, 512, y + 1); x.stroke(); }
      x.fillStyle = "rgba(10,6,4,0.6)"; x.fillRect(0, i * 64, 512, 2);
    }
    t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(2, 2); t.colorSpace = THREE.SRGBColorSpace;
    return t;
  };
})();

/** A furnished bedroom built from real models, in meters. The bed's long axis is z; the headboard is at z = -1. */
export const RealBedroom: React.FC<{ t: number; children?: React.ReactNode; awake?: number; lamp?: number; sleeper?: boolean }> = ({ t, children, awake = 0, lamp = 1, sleeper = true }) => {
  const wood = useMemo(() => woodTex(), []);
  const g = useMemo(() => ({ duvet: rb(1.36, 0.08, 1.55, 0.04), pillow: rb(0.6, 0.13, 0.36, 0.06) }), []);
  const breathe = 1 + Math.sin(t * 1.3) * 0.02;
  return (
    <group>
      <mesh position={[0, 0, 0]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[9, 9]} /><meshStandardMaterial map={wood} roughness={0.5} /></mesh>
      <mesh position={[0, 1.4, -1.35]}><planeGeometry args={[9, 2.8]} /><meshStandardMaterial color="#46506A" roughness={0.95} /></mesh>
      <mesh position={[-2.2, 1.4, 1.5]} rotation={[0, Math.PI / 2, 0]}><planeGeometry args={[6, 2.8]} /><meshStandardMaterial color="#404A63" roughness={0.95} /></mesh>
      {/* window with moonlight */}
      <mesh position={[1.55, 1.55, -1.34]}><planeGeometry args={[0.9, 1.1]} /><meshBasicMaterial color="#9DB4E8" toneMapped={false} /></mesh>
      {[[-0.47, 0, 0.05, 1.18], [0.47, 0, 0.05, 1.18], [0, 0.57, 0.99, 0.05], [0, -0.57, 0.99, 0.05], [0, 0, 0.035, 1.1], [0, 0, 0.9, 0.035]].map(([x, y, w, h], i) => <mesh key={i} position={[1.55 + x, 1.55 + y, -1.32]}><boxGeometry args={[w, h, 0.05]} /><meshStandardMaterial color="#ECE8E0" roughness={0.6} /></mesh>)}
      <spotLight position={[1.55, 1.7, -1.0]} target-position={[0.1, 0.4, 0.6]} angle={0.6} penumbra={0.9} intensity={6} distance={6} color="#A8BEFF" castShadow shadow-mapSize={[1024, 1024]} shadow-bias={-0.0005} />
      {/* furniture */}
      <Model id="GothicBed_01" position={[0, 0, 0]} />
      <Model id="ClassicNightstand_01" position={[-1.05, 0, -0.85]} />
      <Model id="Lantern_01" position={[-1.12, 0.7, -0.88]} scale={1.3} />
      <Model id="alarm_clock_01" position={[-0.93, 0.77, -0.78]} rotation={[0, 0.6, 0]} />
      <Model id="book_encyclopedia_set_01" position={[-1.22, 0.7, -0.62]} rotation={[0, Math.PI / 2, 0]} />
      <Model id="potted_plant_01" position={[-1.75, 0, -0.9]} />
      <Model id="hanging_picture_frame_01" position={[-0.9, 1.65, -1.33]} scale={0.8} />
      <Model id="ArmChair_01" position={[1.7, 0, 0.6]} rotation={[0, -2.3, 0]} />
      <pointLight position={[-1.12, 0.86, -0.88]} intensity={lamp * 1.6} distance={4} decay={1.6} color="#FFC77A" castShadow shadow-mapSize={[512, 512]} />
      {sleeper && (
        <group position={[0, 0.53, 0]}>
          <mesh geometry={g.pillow} position={[0, 0.06, -0.72]} rotation={[0.1, 0, 0]}><meshPhysicalMaterial color="#D8DAE2" roughness={0.9} sheen={0.6} sheenColor="#FFFFFF" /></mesh>
          <group position={[0, 0.0, 0.25]} scale={[1, breathe, 1]}>
            <mesh geometry={g.duvet}><meshPhysicalMaterial color="#35508A" roughness={0.85} sheen={1} sheenRoughness={0.4} sheenColor="#8AA4E0" /></mesh>
            <mesh position={[0, 0.03, -0.05]} scale={[0.3, 0.09, 0.62]}><sphereGeometry args={[1, 40, 24]} /><meshPhysicalMaterial color="#35508A" roughness={0.85} sheen={1} sheenColor="#8AA4E0" /></mesh>
          </group>
          <group position={[0, 0.16, -0.6]} rotation={[-1.25, 0, 0]}>
            <mesh scale={[0.095, 0.115, 0.105]}><sphereGeometry args={[1, 48, 36]} /><meshPhysicalMaterial color={SKIN} roughness={0.5} sheen={0.5} sheenColor="#FFC4AA" /></mesh>
            <mesh position={[0, 0.025, -0.02]} scale={[0.102, 0.1, 0.1]}><sphereGeometry args={[1, 40, 30, 0, Math.PI * 2, 0, Math.PI / 1.85]} /><meshStandardMaterial color="#2A1A14" roughness={0.55} /></mesh>
            <mesh position={[0, -0.005, 0.104]} scale={[0.014, 0.024, 0.02]}><sphereGeometry args={[1, 16, 12]} /><meshPhysicalMaterial color="#D2967A" roughness={0.5} /></mesh>
            {[-1, 1].map((s) => awake > 0.5
              ? <group key={s} position={[s * 0.035, 0.02, 0.088]}><mesh><sphereGeometry args={[0.014, 16, 12]} /><meshPhysicalMaterial color="#FFFFFF" clearcoat={1} roughness={0.05} /></mesh><mesh position={[0, 0, 0.011]}><sphereGeometry args={[0.0065, 12, 10]} /><meshBasicMaterial color="#14151B" /></mesh></group>
              : <mesh key={s} position={[s * 0.035, 0.02, 0.094]} rotation={[0, 0, s * 0.12]}><boxGeometry args={[0.026, 0.003, 0.004]} /><meshBasicMaterial color="#3A2018" /></mesh>)}
          </group>
        </group>
      )}
      {children}
    </group>
  );
};
