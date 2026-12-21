"use client";

import { useEffect, useRef, type RefObject } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { ContactShadows, Float } from "@react-three/drei";
import * as THREE from "three";
import { PILLS, Pill, Ring, Studio, type V3 } from "./LogoParts";

const { clamp, damp, lerp } = THREE.MathUtils;
const easeOut = (x: number) => 1 - Math.pow(1 - clamp(x, 0, 1), 4);

// where each pill flies in from
const FROM: V3[] = [[-6, -4, 4], [-5, 5, -3], [5, -5, -3], [6, 4, 4]];

const DOTS: { p: V3; c: string; r: number }[] = [
  { p: [-3.1, 2.7, 0.4], c: "#fbbc04", r: 0.2 },
  { p: [3.2, 2.5, -0.4], c: "#4285f4", r: 0.26 },
  { p: [3, -2.7, 0.5], c: "#ea4335", r: 0.2 },
  { p: [-3.2, -2.5, -0.3], c: "#34a853", r: 0.24 },
];

function Rig({ burstRef }: { burstRef: RefObject<boolean> }) {
  const rig = useRef<THREE.Group>(null);
  const ring = useRef<THREE.Group>(null);
  const pills = useRef<THREE.Group[]>([]);
  const input = useRef({ x: 0, y: 0, s: 0 });
  const burstAt = useRef(-10);
  const start = useRef<number | null>(null);

  // read globally so the canvas never blocks the page
  useEffect(() => {
    const move = (e: PointerEvent) => {
      input.current.x = (e.clientX / window.innerWidth) * 2 - 1;
      input.current.y = (e.clientY / window.innerHeight) * 2 - 1;
    };
    const scroll = () => { input.current.s = Math.min(window.scrollY / window.innerHeight, 1.2); };
    scroll();
    window.addEventListener("pointermove", move, { passive: true });
    window.addEventListener("scroll", scroll, { passive: true });
    return () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("scroll", scroll);
    };
  }, []);

  useFrame((state, dt) => {
    const now = state.clock.elapsedTime;
    start.current ??= now;
    const t = now - start.current;
    const { x, y, s } = input.current;
    // a click throws the pieces apart, then they snap back
    if (burstRef.current) {
      burstRef.current = false;
      if (t - burstAt.current > 1.6) burstAt.current = t;
    }
    const u = clamp((t - burstAt.current) / 1.6, 0, 1);
    const out = Math.sin(Math.PI * Math.sqrt(u));
    const spin = easeOut(u) * Math.PI * 2;

    if (rig.current) {
      const g = rig.current;
      g.rotation.y = damp(g.rotation.y, -0.32 + Math.sin(t * 0.6) * 0.28 + x * 0.4 + s * 2.2, 4, dt);
      g.rotation.x = damp(g.rotation.x, 0.18 + Math.sin(t * 0.45) * 0.08 + y * 0.25, 4, dt);
      g.position.y = Math.sin(t * 0.9) * 0.12;
    }
    if (ring.current) {
      const k = easeOut((t - 0.5) / 1.3);
      ring.current.scale.setScalar(Math.max(0.001, k));
      ring.current.rotation.z = (1 - k) * -Math.PI;
      ring.current.rotation.y = spin;
    }
    pills.current.forEach((g, i) => {
      const k = easeOut((t - i * 0.12) / 1.5);
      const to = PILLS[i].p;
      const open = Math.sign(to[0]) * (0.08 + Math.sin(t * 1.4) * 0.08); // "< >" breathes
      g.position.set(
        lerp(FROM[i][0], to[0] + open, k) + Math.sign(to[0]) * out * 1.3,
        lerp(FROM[i][1], to[1], k) + Math.sign(to[1]) * out * 1.5,
        lerp(FROM[i][2], to[2], k) + out * 1.5,
      );
      g.rotation.set((1 - k) * 4 + spin, (1 - k) * 3, PILLS[i].r[2]);
    });
  });

  return (
    <group ref={rig}>
      <group ref={ring}><Ring /></group>
      {PILLS.map((pill, i) => (
        <group key={pill.color} ref={(el) => { if (el) pills.current[i] = el; }}>
          <Pill color={pill.color} />
        </group>
      ))}
      {DOTS.map((d) => (
        <Float key={d.c} speed={3} floatIntensity={2}>
          <mesh position={d.p} castShadow>
            <sphereGeometry args={[d.r, 32, 32]} />
            <meshPhysicalMaterial color={d.c} roughness={0.3} clearcoat={0.8} envMapIntensity={0.5} />
          </mesh>
        </Float>
      ))}
    </group>
  );
}

export default function HeroScene({ active }: { active: boolean }) {
  const burstRef = useRef(false);
  return (
    <Canvas flat className="cursor-pointer" onClick={() => { burstRef.current = true; }} frameloop={active ? "always" : "never"} dpr={[1, 2]} shadows="percentage" camera={{ position: [0, 0, 13.5], fov: 38 }} gl={{ antialias: true, alpha: true }}>
      <Studio />
      <Rig burstRef={burstRef} />
      <ContactShadows position={[0, -3.9, 0]} opacity={0.25} scale={9} blur={2.8} far={5} />
    </Canvas>
  );
}
