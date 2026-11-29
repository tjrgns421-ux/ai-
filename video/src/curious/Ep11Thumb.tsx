import React from "react";
import { AbsoluteFill, Img, staticFile } from "remotion";
import * as THREE from "three";
import { useFonts } from "../StyleFrames";
import { BodyStage, Torso } from "./Body3D";

// Curious Minutes ep11 thumbnail: "68 YEARS OF HICCUPS" — illustrated torso with the diaphragm mid-hiccup (3D illustration).
const INK = "#14151B";
const outline = (w: number) => `${w}px ${w}px 0 ${INK}, -${w}px ${w}px 0 ${INK}, ${w}px -${w}px 0 ${INK}, -${w}px -${w}px 0 ${INK}, 0 ${w + 4}px 0 ${INK}`;
const word: React.CSSProperties = { fontFamily: "Pretendard", fontWeight: 900, letterSpacing: -4, lineHeight: 0.9, position: "absolute" };

export const CmEp11Thumb: React.FC = () => {
  useFonts();
  return (
    <AbsoluteFill style={{ background: "#1B2433" }}>
      <div style={{ position: "absolute", left: 560, top: 0, width: 720, height: 720 }}>
        <BodyStage shot={{ pos: new THREE.Vector3(0, 0.1, 6.2), look: new THREE.Vector3(0, 0, 0), fov: 45 }} width={720} height={720}>
          <Torso t={0.15} />
        </BodyStage>
      </div>
      <div style={{ ...word, left: 44, top: 120, fontSize: 250, color: "#FFD23F", textShadow: outline(7) }}>68</div>
      <div style={{ ...word, left: 44, top: 340, fontSize: 130, color: "#FFFFFF", textShadow: outline(6) }}>YEARS OF</div>
      <div style={{ ...word, left: 44, top: 470, fontSize: 130, color: "#FFFFFF", textShadow: outline(6) }}>HICCUPS</div>
      <div style={{ position: "absolute", left: 1000, top: 120, fontFamily: "Pretendard", fontWeight: 900, fontSize: 90, color: "#FFFFFF", textShadow: outline(5), rotate: "-10deg" }}>HIC!</div>
      <Img src={staticFile("sprout/shock.png")} style={{ position: "absolute", left: 1110, top: 560, width: 140, height: 140 }} />
    </AbsoluteFill>
  );
};
