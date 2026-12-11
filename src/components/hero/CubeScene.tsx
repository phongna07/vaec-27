"use client";
/* eslint-disable react-hooks/immutability -- the R3F frame loop mutates three.js objects and shared pointer state imperatively, by design */

import { Edges, Environment, Float, Lightformer } from "@react-three/drei";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";

/* ------------------------------------------------------------------ */
/* Procedural "PIVOT" cube                                             */
/* A 3×3×3 cube made of three horizontal layers. Each layer is split   */
/* into random rectangular slabs (like the key visual), some of which  */
/* protrude. Layers can twist 90° — the cube literally pivots.         */
/* ------------------------------------------------------------------ */

type Block = { id: number; layer: number; x: number; z: number; w: number; d: number; y: number; h: number; color: string; pop: number };

const GRID = 6; // half-unit grid per side (cube side = 3)
const UNIT = 3 / GRID;
const GAP = 0.035;
const RAMP = ["#FFE9C4", "#FFD27A", "#FFB547", "#FF9A3D", "#FF7A3A", "#FF5A3C", "#FF3A3D", "#EE1F3A"];

function rng(seed: number) {
  return () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };
}

/** Guillotine-split a GRID×GRID square into rectangles. */
function splitRect(r: () => number, x: number, z: number, w: number, d: number, depth: number, out: [number, number, number, number][]) {
  const canX = w >= 2;
  const canZ = d >= 2;
  const stop = depth > 3 || (!canX && !canZ) || (w * d <= 6 && r() < 0.45);
  if (stop) {
    out.push([x, z, w, d]);
    return;
  }
  const alongX = canX && (!canZ || (w > d ? r() < 0.75 : r() < 0.35));
  if (alongX) {
    const cut = 1 + Math.floor(r() * (w - 1));
    splitRect(r, x, z, cut, d, depth + 1, out);
    splitRect(r, x + cut, z, w - cut, d, depth + 1, out);
  } else {
    const cut = 1 + Math.floor(r() * (d - 1));
    splitRect(r, x, z, w, cut, depth + 1, out);
    splitRect(r, x, z + cut, w, d - cut, depth + 1, out);
  }
}

function buildBlocks(seed = 2027): Block[] {
  const r = rng(seed);
  const blocks: Block[] = [];
  let id = 0;
  for (let layer = 0; layer < 3; layer++) {
    const rects: [number, number, number, number][] = [];
    splitRect(r, 0, 0, GRID, GRID, 0, rects);
    for (const [gx, gz, gw, gd] of rects) {
      const w = gw * UNIT;
      const d = gd * UNIT;
      const x = -1.5 + gx * UNIT + w / 2;
      const z = -1.5 + gz * UNIT + d / 2;
      const y = -1 + layer; // layer centres: -1, 0, 1
      // warmer/redder towards the bottom, creamier on top (like the poster)
      const t = Math.min(0.999, Math.max(0, (2 - layer) / 2.4 + (r() - 0.5) * 0.7));
      const color = RAMP[Math.floor(t * RAMP.length)];
      const pop = r() < 0.28 ? 0.06 + r() * 0.12 : 0;
      blocks.push({ id: id++, layer, x, z, w, d, y, h: 1, color, pop });
    }
  }
  return blocks;
}

/** Rotate a layer's blocks by ±90° around Y (bake the twist). */
function bakeTwist(blocks: Block[], layer: number, dir: 1 | -1): Block[] {
  return blocks.map((b) => {
    if (b.layer !== layer) return b;
    // rotation by θ = dir·90° about +Y:  x' = x cosθ + z sinθ ; z' = −x sinθ + z cosθ
    const x = dir * b.z;
    const z = -dir * b.x;
    return { ...b, x: round(x), z: round(z), w: b.d, d: b.w };
  });
}
const round = (v: number) => Math.round(v * 1000) / 1000;

/* ------------------------------------------------------------------ */

function BlockMesh({ b }: { b: Block }) {
  // protrude on exterior faces
  const ext = (c: number, s: number) => {
    let size = s - GAP;
    let pos = c;
    if (b.pop) {
      if (c - s / 2 <= -1.499) {
        size += b.pop;
        pos -= b.pop / 2;
      }
      if (c + s / 2 >= 1.499) {
        size += b.pop;
        pos += b.pop / 2;
      }
    }
    return [pos, size] as const;
  };
  const [px, sx] = ext(b.x, b.w);
  const [pz, sz] = ext(b.z, b.d);
  const [py, sy] = b.layer === 1 ? [b.y, b.h - GAP] : ext(b.y, b.h);

  const color = useMemo(() => new THREE.Color(b.color), [b.color]);
  const emissive = useMemo(() => new THREE.Color(b.color).multiplyScalar(0.42), [b.color]);

  return (
    <mesh position={[px, py, pz]} userData={{ base: new THREE.Vector3(px, py, pz) }}>
      <boxGeometry args={[sx, sy, sz]} />
      <meshPhysicalMaterial
        color={color}
        emissive={emissive}
        roughness={0.3}
        metalness={0}
        clearcoat={1}
        clearcoatRoughness={0.1}
        iridescence={0.2}
        iridescenceIOR={1.3}
        sheen={0.35}
        sheenColor="#F2C4FF"
      />
      <Edges threshold={20} color="#FFF0F6" transparent opacity={0.55} />
    </mesh>
  );
}

type Shared = {
  pointer: { x: number; y: number };
  dragging: boolean;
  vel: { x: number; y: number };
  spin: { x: number; y: number };
  reduced: boolean;
};

function PivotCube({ shared }: { shared: React.RefObject<Shared> }) {
  const [blocks, setBlocks] = useState(() => buildBlocks());
  const outer = useRef<THREE.Group>(null);
  const layers = [useRef<THREE.Group>(null), useRef<THREE.Group>(null), useRef<THREE.Group>(null)];
  const twist = useRef<{ layer: number; dir: 1 | -1; t: number } | null>(null);
  const nextTwist = useRef(2.2);
  const tilt = useRef({ x: 0, y: 0 });
  const explode = useRef(0);
  const pendingReset = useRef<number | null>(null);

  // after a twist is baked into block data, zero that layer's rotation in the same commit
  useLayoutEffect(() => {
    if (pendingReset.current !== null) {
      layers[pendingReset.current].current?.rotation.set(0, 0, 0);
      pendingReset.current = null;
    }
  });

  useFrame((state, dtRaw) => {
    const s = shared.current!;
    const dt = Math.min(dtRaw, 1 / 20);
    const g = outer.current;
    if (!g) return;

    /* inertia + idle spin */
    if (!s.dragging) {
      s.spin.y += s.vel.y;
      s.spin.x += s.vel.x;
      const damp = Math.pow(0.93, dt * 60);
      s.vel.x *= damp;
      s.vel.y *= damp;
      s.spin.x *= Math.pow(0.985, dt * 60); // ease back to the hero angle
      if (!s.reduced) s.spin.y += dt * 0.16;
    }

    /* follow the mouse */
    const k = 1 - Math.pow(0.0025, dt);
    tilt.current.x += (s.pointer.y * 0.32 - tilt.current.x) * k;
    tilt.current.y += (s.pointer.x * 0.55 - tilt.current.y) * k;
    g.rotation.set(0.52 + s.spin.x + tilt.current.x, -0.78 + s.spin.y + tilt.current.y, 0.06);

    /* explode a little as the hero scrolls away */
    const hero = document.getElementById("home");
    const p = hero ? Math.min(1, Math.max(0, scrollY / (hero.offsetHeight * 0.85))) : 0;
    explode.current += (p - explode.current) * k;
    const e = explode.current;
    layers.forEach((l) =>
      l.current?.children.forEach((m) => {
        const base = m.userData.base as THREE.Vector3 | undefined;
        if (base) m.position.set(base.x * (1 + e * 0.55), base.y * (1 + e * 0.9), base.z * (1 + e * 0.55));
      }),
    );
    g.scale.setScalar(1 - e * 0.12);

    /* the pivot: twist a layer every few seconds */
    if (s.reduced) return;
    const tw = twist.current;
    if (!tw) {
      nextTwist.current -= dt;
      if (nextTwist.current <= 0 && !s.dragging && pendingReset.current === null) {
        twist.current = { layer: Math.floor(Math.random() * 3), dir: Math.random() < 0.5 ? 1 : -1, t: 0 };
      }
      return;
    }
    tw.t = Math.min(1, tw.t + dt / 0.95);
    const eased = tw.t < 0.5 ? 4 * tw.t ** 3 : 1 - (-2 * tw.t + 2) ** 3 / 2;
    layers[tw.layer].current?.rotation.set(0, (eased * tw.dir * Math.PI) / 2, 0);
    if (tw.t >= 1) {
      pendingReset.current = tw.layer;
      setBlocks((bs) => bakeTwist(bs, tw.layer, tw.dir));
      twist.current = null;
      nextTwist.current = 2.4 + Math.random() * 1.6;
    }
    void state;
  });

  return (
    <group ref={outer}>
      {[0, 1, 2].map((l) => (
        <group key={l} ref={layers[l]}>
          {blocks
            .filter((b) => b.layer === l)
            .map((b) => (
              <BlockMesh key={`${b.id}-${b.x}-${b.z}`} b={b} />
            ))}
        </group>
      ))}
    </group>
  );
}

/** Small cubes drifting around the main one, as in the posters. */
function Satellites() {
  const items = useMemo(
    () => [
      { p: [-2.75, 1.9, -1], s: 0.42, c: "#FFB37A", r: [0.4, 0.6, 0.2] },
      { p: [2.6, 2.4, -0.6], s: 0.5, c: "#FFE2BF", r: [0.8, 0.2, 0.5] },
      { p: [2.85, -0.5, 0.4], s: 0.26, c: "#FF8A3D", r: [0.2, 0.9, 0.1] },
      { p: [-2.8, -1.5, 0.2], s: 0.36, c: "#FF5A3D", r: [0.6, 0.3, 0.7] },
      { p: [-1.9, -2.6, -1.6], s: 0.22, c: "#FFC63A", r: [0.1, 0.4, 0.9] },
      { p: [2.1, -2.5, -1.2], s: 0.3, c: "#FFD9B0", r: [0.5, 0.5, 0.3] },
    ],
    [],
  );
  const group = useRef<THREE.Group>(null);
  useFrame((_, dt) => {
    group.current?.children.forEach((c, i) => {
      c.rotation.x += dt * (0.2 + i * 0.03);
      c.rotation.y += dt * (0.25 + i * 0.02);
    });
  });
  return (
    <group ref={group}>
      {items.map((it, i) => (
        <Float key={i} speed={1.2 + i * 0.15} rotationIntensity={0.4} floatIntensity={0.9}>
          <mesh position={it.p as [number, number, number]} rotation={it.r as [number, number, number]}>
            <boxGeometry args={[it.s, it.s, it.s]} />
            <meshPhysicalMaterial color={it.c} emissive={it.c} emissiveIntensity={0.25} roughness={0.25} clearcoat={1} transparent opacity={0.88} />
            <Edges color="#FFF0F6" transparent opacity={0.5} />
          </mesh>
        </Float>
      ))}
    </group>
  );
}

/** Pointer: window-wide mouse follow + drag-to-spin with inertia on the canvas. */
function Controls({ shared }: { shared: React.RefObject<Shared> }) {
  const { gl } = useThree();
  useEffect(() => {
    const s = shared.current!;
    const el = gl.domElement;
    let last = { x: 0, y: 0, t: 0 };
    const move = (e: PointerEvent) => {
      if (e.pointerType === "mouse") {
        s.pointer.x = (e.clientX / innerWidth) * 2 - 1;
        s.pointer.y = (e.clientY / innerHeight) * 2 - 1;
      }
      if (!s.dragging) return;
      const dx = e.clientX - last.x;
      const dy = e.clientY - last.y;
      s.spin.y += dx * 0.009;
      s.spin.x += dy * 0.006;
      s.vel.y = dx * 0.009;
      s.vel.x = dy * 0.004;
      last = { x: e.clientX, y: e.clientY, t: performance.now() };
    };
    const down = (e: PointerEvent) => {
      s.dragging = true;
      s.vel.x = s.vel.y = 0;
      last = { x: e.clientX, y: e.clientY, t: performance.now() };
      el.setPointerCapture(e.pointerId);
      el.style.cursor = "grabbing";
    };
    const up = (e: PointerEvent) => {
      if (!s.dragging) return;
      s.dragging = false;
      if (performance.now() - last.t > 80) s.vel.x = s.vel.y = 0; // released without flick
      if (el.hasPointerCapture(e.pointerId)) el.releasePointerCapture(e.pointerId);
      el.style.cursor = "grab";
    };
    el.style.cursor = "grab";
    el.style.touchAction = "pan-y";
    addEventListener("pointermove", move, { passive: true });
    el.addEventListener("pointerdown", down);
    el.addEventListener("pointerup", up);
    el.addEventListener("pointercancel", up);
    return () => {
      removeEventListener("pointermove", move);
      el.removeEventListener("pointerdown", down);
      el.removeEventListener("pointerup", up);
      el.removeEventListener("pointercancel", up);
    };
  }, [gl, shared]);
  return null;
}

export default function CubeScene() {
  const wrap = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(true);
  const shared = useRef<Shared>({
    pointer: { x: 0, y: 0 },
    dragging: false,
    vel: { x: 0, y: 0 },
    spin: { x: 0, y: 0 },
    reduced: false,
  });

  useEffect(() => {
    shared.current.reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { threshold: 0 });
    if (wrap.current) io.observe(wrap.current);
    return () => io.disconnect();
  }, []);

  return (
    <div ref={wrap} className="absolute inset-0">
      <Canvas
        frameloop={visible ? "always" : "never"}
        dpr={[1, 1.75]}
        camera={{ position: [0, 0, 10.5], fov: 36 }}
        gl={{ antialias: true, alpha: true, powerPreference: "high-performance", toneMapping: THREE.NeutralToneMapping }}
        aria-label="Interactive 3D PIVOT cube. Drag to spin."
        role="img"
      >
        <ambientLight intensity={0.35} />
        <directionalLight position={[4, 6, 5]} intensity={1.5} color="#FFF1DE" />
        <directionalLight position={[-6, -2, -4]} intensity={2.2} color="#5B8CFF" />
        <pointLight position={[0, 0, 0]} intensity={6} distance={6} color="#FFB37A" />
        <pointLight position={[-4, 3, 2]} intensity={14} distance={12} color="#F2C4FF" />
        <Environment resolution={128}>
          <Lightformer form="rect" intensity={1.6} position={[0, 5, 2]} scale={[10, 3, 1]} color="#FFF4E8" />
          <Lightformer form="rect" intensity={2.5} position={[-5, 0, 2]} scale={[2, 8, 1]} color="#5B8CFF" />
          <Lightformer form="rect" intensity={2} position={[5, -1, 1]} scale={[2, 8, 1]} color="#1CD8FF" />
          <Lightformer form="ring" intensity={2} position={[0, 0, -6]} scale={6} color="#F2C4FF" />
        </Environment>
        <Controls shared={shared} />
        <PivotCube shared={shared} />
        <Satellites />
      </Canvas>
    </div>
  );
}
