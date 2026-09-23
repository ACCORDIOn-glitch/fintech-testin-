"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { useGLTF } from "@react-three/drei";
import * as THREE from "three";

/* ------------------------------------------------------------------ */
/*  Bottle3D — reusable product component.                             */
/*                                                                     */
/*  PLACEHOLDER → GLB SWAP (no page rebuild needed):                   */
/*                                                                     */
/*    <Bottle3D />                                                     */
/*      → renders the procedural placeholder below.                    */
/*                                                                     */
/*    <Bottle3D modelUrl="/models/aguavida-blanco.glb" />              */
/*      → loads the real GLB, keeps rotation/scale/position/lighting   */
/*         + scroll-progress API identical. Draco/KTX2 supported via   */
/*         drei defaults; compress models before shipping.             */
/* ------------------------------------------------------------------ */

export type Bottle3DProps = {
  /** Remote/local .glb — when set, replaces the placeholder mesh. */
  modelUrl?: string;
  /** Tinted glass colour (placeholder). */
  glassColor?: string;
  /** Liquid colour (placeholder). */
  liquidColor?: string;
  /** Accent / capsule colour. */
  accentColor?: string;
  /** External scroll progress 0..1 — drives rotation like a physical object. */
  progress?: { current: number };
  /** Rotation multiplier for scroll (radians across 0..1). */
  spin?: number;
  scale?: number | [number, number, number];
  position?: [number, number, number];
  autoRotate?: boolean;
};

function PlaceholderBottle({
  glassColor = "#E8E2D2",
  liquidColor = "#D9B96A",
  accentColor = "#33473A",
}: Pick<Bottle3DProps, "glassColor" | "liquidColor" | "accentColor">) {
  const profile = useMemo(() => {
    const pts: THREE.Vector2[] = [];
    // base → body → shoulder → neck → lip (units ~ real 75cl bottle, 30cm tall)
    pts.push(new THREE.Vector2(0.0, 0.0));
    pts.push(new THREE.Vector2(0.52, 0.0));
    pts.push(new THREE.Vector2(0.55, 0.06));
    pts.push(new THREE.Vector2(0.55, 1.55));
    pts.push(new THREE.Vector2(0.52, 1.72));
    pts.push(new THREE.Vector2(0.34, 1.95));
    pts.push(new THREE.Vector2(0.2, 2.1));
    pts.push(new THREE.Vector2(0.18, 2.35));
    pts.push(new THREE.Vector2(0.18, 2.72));
    pts.push(new THREE.Vector2(0.21, 2.76));
    pts.push(new THREE.Vector2(0.21, 2.84));
    pts.push(new THREE.Vector2(0.16, 2.84));
    return pts;
  }, []);

  const glassMat = useMemo(
    () =>
      new THREE.MeshPhysicalMaterial({
        color: new THREE.Color(glassColor),
        metalness: 0,
        roughness: 0.08,
        transmission: 0.92,
        thickness: 0.4,
        ior: 1.5,
        clearcoat: 1,
        clearcoatRoughness: 0.06,
        transparent: true,
      }),
    [glassColor]
  );

  const liquidMat = useMemo(
    () =>
      new THREE.MeshPhysicalMaterial({
        color: new THREE.Color(liquidColor),
        roughness: 0.25,
        transmission: 0.35,
        thickness: 1.2,
        clearcoat: 0.4,
      }),
    [liquidColor]
  );

  return (
    <group>
      {/* glass shell */}
      <mesh material={glassMat}>
        <latheGeometry args={[profile, 64]} />
      </mesh>
      {/* liquid core */}
      <mesh material={liquidMat} position={[0, 0.06, 0]} scale={[0.86, 0.82, 0.86]}>
        <latheGeometry
          args={[
            profile.slice(0, 7).map((p) => new THREE.Vector2(p.x, p.y)),
            48,
          ]}
        />
      </mesh>
      {/* capsule */}
      <mesh position={[0, 2.62, 0]}>
        <cylinderGeometry args={[0.205, 0.205, 0.34, 48]} />
        <meshStandardMaterial color={accentColor} roughness={0.35} metalness={0.25} />
      </mesh>
      {/* cork top */}
      <mesh position={[0, 2.83, 0]}>
        <cylinderGeometry args={[0.16, 0.16, 0.08, 48]} />
        <meshStandardMaterial color="#241b12" roughness={0.8} />
      </mesh>
      {/* label — placeholder plane, replace with textured label art later */}
      <mesh position={[0, 0.95, 0.545]}>
        <planeGeometry args={[0.72, 0.85]} />
        <meshStandardMaterial color="#F2ECE0" roughness={0.9} />
      </mesh>
      <mesh position={[0, 0.95, 0.552]}>
        <planeGeometry args={[0.5, 0.06]} />
        <meshBasicMaterial color="#14120D" />
      </mesh>
    </group>
  );
}

function GLBBottle({ modelUrl }: { modelUrl: string }) {
  const { scene } = useGLTF(modelUrl);
  const clone = useMemo(() => scene.clone(), [scene]);
  return <primitive object={clone} />;
}

export default function Bottle3D({
  modelUrl,
  glassColor,
  liquidColor,
  accentColor,
  progress,
  spin = Math.PI * 1.6,
  scale = 1,
  position = [0, -1.35, 0],
  autoRotate = false,
}: Bottle3DProps) {
  const group = useRef<THREE.Group>(null);
  const vel = useRef(0);
  const rot = useRef(0);

  useFrame((state, delta) => {
    if (!group.current) return;
    const target = progress ? progress.current * spin : 0;
    // inertia: critically-damped approach → physical, not endless spin
    const next = THREE.MathUtils.damp(rot.current, target, 4.5, delta);
    vel.current = (next - rot.current) / Math.max(delta, 1e-4);
    rot.current = next;
    group.current.rotation.y = rot.current + (autoRotate ? state.clock.elapsedTime * 0.15 : 0);
    // gentle breath — never a "floating UI" bob, just presence
    group.current.position.y = position[1] + Math.sin(state.clock.elapsedTime * 0.7) * 0.035;
  });

  return (
    <group ref={group} scale={scale} position={position}>
      {modelUrl ? (
        <GLBBottle modelUrl={modelUrl} />
      ) : (
        <PlaceholderBottle glassColor={glassColor} liquidColor={liquidColor} accentColor={accentColor} />
      )}
    </group>
  );
}

// Preload helper for future GLB assets (call with real paths once supplied).
export function preloadBottle(url: string) {
  try {
    useGLTF.preload(url);
  } catch {
    /* noop — placeholder mode */
  }
}
