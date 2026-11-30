import React from "react";
import { AbsoluteFill, Img, staticFile } from "remotion";
import { useFonts } from "../StyleFrames";

// Curious Minutes ep12 thumbnail: "AWAKE BUT FROZEN" — Henry Fuseli, The Nightmare (1781, public domain) on the right.
const INK = "#14151B";
const outline = (w: number) => `${w}px ${w}px 0 ${INK}, -${w}px ${w}px 0 ${INK}, ${w}px -${w}px 0 ${INK}, -${w}px -${w}px 0 ${INK}, 0 ${w + 4}px 0 ${INK}`;
const word: React.CSSProperties = { fontFamily: "Pretendard", fontWeight: 900, letterSpacing: -4, lineHeight: 0.9, position: "absolute" };

export const CmEp12Thumb: React.FC = () => {
  useFonts();
  return (
    <AbsoluteFill style={{ background: "#0B0D14" }}>
      <Img src={staticFile("cm12/img/nightmare.jpg")} style={{ position: "absolute", left: 600, top: 0, width: 680, height: 720, objectFit: "cover", objectPosition: "45% 40%", filter: "contrast(1.15) brightness(1.1)" }} />
      <div style={{ position: "absolute", inset: 0, background: "linear-gradient(90deg, rgba(11,13,20,1) 0%, rgba(11,13,20,1) 46%, rgba(11,13,20,0) 52%)" }} />
      <div style={{ ...word, left: 44, top: 170, fontSize: 170, color: "#FFFFFF", textShadow: outline(6) }}>AWAKE</div>
      <div style={{ ...word, left: 40, top: 360, fontSize: 112, color: "#FFD23F", textShadow: outline(6), rotate: "-3deg" }}>BUT FROZEN</div>
      <Img src={staticFile("sprout/shock.png")} style={{ position: "absolute", left: 470, top: 470, width: 110, height: 110 }} />
      <div style={{ position: "absolute", left: 50, top: 620, fontFamily: "Pretendard", fontWeight: 800, fontSize: 30, color: "#FFFFFF", opacity: 0.8 }}>Sleep paralysis · 8–50% of people</div>
    </AbsoluteFill>
  );
};
