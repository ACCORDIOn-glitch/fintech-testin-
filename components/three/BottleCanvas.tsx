"use client";

import { Suspense } from "react";
import { Canvas } from "@react-three/fiber";
import { ContactShadows } from "@react-three/drei";
import Bottle3D, { type Bottle3DProps } from "./Bottle3D";

/**
 * BottleCanvas — lighting / environment preset wrapper.
 * `preset` shifts mood per scene (opening = ivory daylight, finale = amber dusk).
 * Lazy-mounted by parents; Canvas is GPU-friendly (dpr capped, no shadows on mobile).
 */
export type LightPreset = "daylight" | "cellar" | "dusk";

const LIGHTS: Record<LightPreset, { key: number; rim: number; fill: string; bg: string }> = {
  daylight: { key: 2.6, rim: 1.4, fill: "#FFF6E6", bg: "transparent" },
  cellar: { key: 1.4, rim: 2.2, fill: "#D8E2D4", bg: "transparent" },
  dusk: { key: 3.4, rim: 2.6, fill: "#E8B96A", bg: "transparent" },
};

export default function BottleCanvas({
  preset = "daylight",
  dpr = [1, 1.75],
  ...bottle
}: Bottle3DProps & { preset?: LightPreset; dpr?: [number, number] }) {
  const l = LIGHTS[preset];
  return (
    <Canvas
      dpr={dpr}
      gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
      camera={{ position: [0, 0.6, 5.2], fov: 32 }}
      style={{ background: l.bg }}
    >
      <ambientLight intensity={0.55} />
      <KeyLight preset={preset} intensity={l.key} />
      <directionalLight position={[-3.5, 2, -2.5]} intensity={l.rim} color={l.fill} />
      <directionalLight position={[0, -1, 3]} intensity={0.35} color="#ffffff" />
      <Suspense fallback={null}>
        <Bottle3D {...bottle} />
        <ContactShadows position={[0, -1.42, 0]} opacity={0.42} scale={9} blur={2.6} far={4} color="#0B0A08" />
      </Suspense>
    </Canvas>
  );
}

function KeyLight({ preset, intensity }: { preset: LightPreset; intensity: number }) {
  const pos: Record<LightPreset, [number, number, number]> = {
    daylight: [3, 4, 4],
    cellar: [-2, 3, 4],
    dusk: [2.5, 1.5, 4],
  };
  return <directionalLight position={pos[preset]} intensity={intensity} color="#FFF4E0" />;
}
