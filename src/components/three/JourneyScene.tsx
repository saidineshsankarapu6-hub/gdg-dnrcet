"use client";

import { useRef, type RefObject } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Sparkles } from "@react-three/drei";
import * as THREE from "three";
import { PILLS, Pill, Ring, Studio, type V3 } from "./LogoParts";

const { clamp, lerp, damp } = THREE.MathUtils;
const seg = (p: number, a: number, b: number) => {
  const x = clamp((p - a) / (b - a), 0, 1);
  return x * x * (3 - 2 * x);
};
type Key = { p: V3; r: V3; s: number };
const mix = (a: Key, b: Key, t: number): Key => ({
  p: a.p.map((v, i) => lerp(v, b.p[i], t)) as V3,
  r: a.r.map((v, i) => lerp(v, b.r[i], t)) as V3,
  s: lerp(a.s, b.s, t),
});

const UP = Math.PI / 2;
const SIZE = [0.6, 0.82, 1.04, 1.28];
const CHART_X = [-1.6, -0.82, 0.12, 1.22];
const K = PILLS.map((pill, i) => ({
  mark: { p: pill.p, r: pill.r, s: 1 },
  tower: { p: [i % 2 ? 0.3 : -0.3, -1.5 + i * 0.98, 0] as V3, r: [0, i % 2 ? 0.45 : -0.45, 0] as V3, s: 1 },
  chart: { p: [CHART_X[i], -1.7 + SIZE[i] * 1.225, 0] as V3, r: [0, 0, UP] as V3, s: SIZE[i] },
}));

function Story({ progress }: { progress: RefObject<number> }) {
  const group = useRef<THREE.Group>(null);
  const ring = useRef<THREE.Group>(null);
  const stars = useRef<THREE.Group>(null);
  const pills = useRef<THREE.Group[]>([]);
  const p = useRef(0);

  useFrame((state, dt) => {
    p.current = damp(p.current, progress.current, 5, dt);
    const t = state.clock.elapsedTime;
    const mobile = state.viewport.aspect < 1;
    const build = seg(p.current, 0.16, 0.34);
    const grow = seg(p.current, 0.46, 0.62);
    const join = seg(p.current, 0.74, 0.88);

    pills.current.forEach((g, i) => {
      const k = mix(mix(mix(K[i].mark, K[i].tower, build), K[i].chart, grow), K[i].mark, join);
      g.position.set(k.p[0], k.p[1] + Math.sin(t * 1.5 + i) * 0.04, k.p[2]);
      g.rotation.set(k.r[0], k.r[1], k.r[2]);
      g.scale.setScalar(k.s);
    });

    if (ring.current) {
      const k = Math.max(1 - build, join);
      ring.current.visible = k > 0.01;
      ring.current.scale.setScalar(Math.max(0.01, k));
      ring.current.rotation.z = (1 - k) * Math.PI;
    }
    if (group.current) {
      const g = group.current;
      g.position.x = damp(g.position.x, mobile ? 0 : lerp(2.5, -2.5, join), 4, dt);
      g.position.y = mobile ? 1.7 : 0;
      g.rotation.y = -0.25 + Math.sin(t * 0.6) * 0.25;
      g.rotation.x = 0.15 + build * (1 - grow) * 0.15;
      g.scale.setScalar(mobile ? 0.58 : 1);
    }
    if (stars.current) {
      const night = grow * (1 - join);
      stars.current.visible = night > 0.05;
      stars.current.scale.setScalar(Math.max(0.05, night));
    }
  });

  return (
    <>
      <group ref={group}>
        <group ref={ring}><Ring /></group>
        {PILLS.map((pill, i) => (
          <group key={pill.color} ref={(el) => { if (el) pills.current[i] = el; }}>
            <Pill color={pill.color} />
          </group>
        ))}
      </group>
      <group ref={stars}>
        <Sparkles count={90} scale={[18, 10, 5]} size={4} speed={0.35} color="#ffffff" />
      </group>
    </>
  );
}

export default function JourneyScene({ progress, active }: { progress: RefObject<number>; active: boolean }) {
  return (
    <Canvas flat frameloop={active ? "always" : "never"} dpr={[1, 2]} camera={{ position: [0, 0, 13.5], fov: 38 }} gl={{ antialias: true, alpha: true }}>
      <Studio />
      <Story progress={progress} />
    </Canvas>
  );
}
