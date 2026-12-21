"use client";

import { useMemo } from "react";
import { Environment, Lightformer } from "@react-three/drei";
import * as THREE from "three";

export type V3 = [number, number, number];

const INK = "#202124";
const HALF = 0.775; // half the distance between the two rounded ends
const R = 0.45;
const TILT = Math.PI / 6;

/** The four pills of the "< >" mark, measured from the logo artwork. */
export const PILLS: { color: string; p: V3; r: V3 }[] = [
  { color: "#4285f4", p: [-1.42, -0.39, 0.06], r: [0, 0, -TILT] },
  { color: "#ea4335", p: [-1.42, 0.39, -0.06], r: [0, 0, TILT] },
  { color: "#fbbc04", p: [1.42, -0.39, -0.06], r: [0, 0, TILT] },
  { color: "#109d58", p: [1.42, 0.39, 0.06], r: [0, 0, -TILT] },
];

/** Coloured face with dark sides, like the logo's extruded edges. */
export function Pill({ color }: { color: string }) {
  const geometry = useMemo(() => {
    const s = new THREE.Shape();
    s.moveTo(-HALF, -R);
    s.lineTo(HALF, -R);
    s.absarc(HALF, 0, R, -Math.PI / 2, Math.PI / 2, false);
    s.lineTo(-HALF, R);
    s.absarc(-HALF, 0, R, Math.PI / 2, (Math.PI * 3) / 2, false);
    const g = new THREE.ExtrudeGeometry(s, {
      depth: 0.42, bevelEnabled: true, bevelSize: 0.025, bevelThickness: 0.025, bevelSegments: 3, curveSegments: 40,
    });
    g.translate(0, 0, -0.21);
    return g;
  }, []);
  return (
    <mesh geometry={geometry} castShadow>
      <meshPhysicalMaterial attach="material-0" color={color} roughness={0.35} clearcoat={0.6} clearcoatRoughness={0.2} envMapIntensity={0.5} />
      <meshStandardMaterial attach="material-1" color={INK} roughness={0.5} envMapIntensity={0.6} />
    </mesh>
  );
}

/** The four-colour circle around the mark. */
export function Ring() {
  const quarter = Math.PI / 2;
  return (
    <group>
      {["#ea4335", "#4285f4", "#34a853", "#fbbc04"].map((c, i) => (
        <mesh key={c} rotation={[0, 0, i * quarter]} castShadow>
          <torusGeometry args={[3.2, 0.14, 24, 64, quarter]} />
          <meshPhysicalMaterial color={c} roughness={0.35} clearcoat={0.6} envMapIntensity={0.5} />
        </mesh>
      ))}
    </group>
  );
}

/** Procedural studio lighting: nothing is downloaded. */
export function Studio() {
  return (
    <>
      <ambientLight intensity={1.5} />
      <directionalLight position={[3, 5, 8]} intensity={1.9} castShadow />
      <Environment resolution={128}>
        <Lightformer form="rect" intensity={2} position={[0, 5, 4]} rotation-x={Math.PI / 2} scale={[8, 3, 1]} />
        <Lightformer form="rect" intensity={1.5} position={[-6, 1, 3]} rotation-y={Math.PI / 2} scale={[4, 4, 1]} />
        <Lightformer form="rect" intensity={1.5} position={[6, 0, 3]} rotation-y={-Math.PI / 2} scale={[4, 4, 1]} />
      </Environment>
    </>
  );
}
