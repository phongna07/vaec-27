"use client";

import { useEffect, useRef, useState } from "react";
import {
  AmbientLight,
  BoxGeometry,
  CircleGeometry,
  Color,
  DirectionalLight,
  DoubleSide,
  Group,
  InstancedBufferAttribute,
  InstancedMesh,
  Mesh,
  MeshBasicMaterial,
  NeutralToneMapping,
  Object3D,
  PerspectiveCamera,
  PlaneGeometry,
  PMREMGenerator,
  RingGeometry,
  Scene,
  Vector3,
  WebGLRenderer,
} from "three";
import { getScrollY } from "@/lib/scrollBus";
import { createInstancedGlassMaterial, hexToLinear } from "./glassMaterial";

/* ------------------------------------------------------------------ */
/* Procedural "PIVOT" cube                                             */
/* A 3×3×3 cube made of three horizontal layers. Each layer is split   */
/* into rectangular slabs (like the key visual), some of which         */
/* protrude. Layers twist 90° — the cube literally pivots.             */
/*                                                                     */
/* Implemented directly on Three.js with InstancedMesh:                */
/*   - 4 draw calls total (3 cube layers + 1 satellites)               */
/*   - 1 shared MeshPhysicalMaterial (single shader compile)           */
/*   - zero React state updates or GPU churn when layers twist         */
/* ------------------------------------------------------------------ */

type Look = { colors: [string, string]; dir: [number, number, number]; streak: number; glow: number };
type Block = { id: number; layer: number; x: number; z: number; w: number; d: number; y: number; h: number; look: Look; pop: number };
type PlacedBlock = { px: number; py: number; pz: number; sx: number; sy: number; sz: number; look: Look; seed: number };

const GRID = 6;
const UNIT = 3 / GRID;
const GAP = 0.035;

const FAMILIES: [string, string][] = [
  ["#FFF4E2", "#FFD6A4"],
  ["#FFEBC8", "#FFBE78"],
  ["#FFF0B8", "#FFC23C"],
  ["#FFD98A", "#FF9F2E"],
  ["#FFE2CF", "#FF9C86"],
  ["#FFB45A", "#FF6A2E"],
  ["#FF9A5C", "#FF4A3C"],
  ["#FF6A4A", "#F0203A"],
  ["#FF4A56", "#E0122E"],
];

const DIRS: [number, number, number][] = [
  [0, 1, 0],
  [0, -1, 0],
  [1, 0.35, 0],
  [-1, 0.35, 0],
  [0, 0.35, 1],
  [0, 0.35, -1],
  [0.7, 0.7, 0.7],
];

const SATELLITES = [
  { p: [-2.75, 1.9, -1] as const, s: 0.42, f: 6, r: [0.4, 0.6, 0.2] as const },
  { p: [2.6, 2.4, -0.6] as const, s: 0.5, f: 2, r: [0.8, 0.2, 0.5] as const },
  { p: [2.85, -0.5, 0.4] as const, s: 0.26, f: 7, r: [0.2, 0.9, 0.1] as const },
  { p: [-2.8, -1.5, 0.2] as const, s: 0.36, f: 8, r: [0.6, 0.3, 0.7] as const },
  { p: [-1.9, -2.6, -1.6] as const, s: 0.22, f: 3, r: [0.1, 0.4, 0.9] as const },
  { p: [2.1, -2.5, -1.2] as const, s: 0.3, f: 5, r: [0.5, 0.5, 0.3] as const },
];

function familyBag(r: () => number) {
  let bag: number[] = [];
  return () => {
    if (!bag.length) {
      bag = FAMILIES.map((_, i) => i);
      for (let i = bag.length - 1; i > 0; i--) {
        const j = Math.floor(r() * (i + 1));
        [bag[i], bag[j]] = [bag[j], bag[i]];
      }
    }
    return bag.pop()!;
  };
}

function pickLook(r: () => number, i: number): Look {
  const [a, b] = FAMILIES[i];
  const flip = r() < 0.5;
  return {
    colors: flip ? [b, a] : [a, b],
    dir: DIRS[Math.floor(r() * DIRS.length)],
    streak: 0.12 + r() * 0.45,
    glow: 0.42 + r() * 0.2 + (1 - i / (FAMILIES.length - 1)) * 0.22,
  };
}

function rng(seed: number) {
  return () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };
}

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

function buildLayerBlocks(seed = 2027): PlacedBlock[][] {
  const r = rng(seed);
  const rc = rng(seed * 31 + 7);
  const nextFamily = familyBag(rc);
  const layers: PlacedBlock[][] = [[], [], []];
  let id = 0;

  for (let layer = 0; layer < 3; layer++) {
    const rects: [number, number, number, number][] = [];
    splitRect(r, 0, 0, GRID, GRID, 0, rects);
    for (const [gx, gz, gw, gd] of rects) {
      const w = gw * UNIT;
      const d = gd * UNIT;
      const x = -1.5 + gx * UNIT + w / 2;
      const z = -1.5 + gz * UNIT + d / 2;
      const y = -1 + layer;
      r();
      const look = pickLook(rc, nextFamily());
      const pop = r() < 0.28 ? 0.06 + r() * 0.12 : 0;
      const block: Block = { id: id++, layer, x, z, w, d, y, h: 1, look, pop };

      const ext = (c: number, s: number) => {
        let size = s - GAP;
        let pos = c;
        if (block.pop) {
          if (c - s / 2 <= -1.499) {
            size += block.pop;
            pos -= block.pop / 2;
          }
          if (c + s / 2 >= 1.499) {
            size += block.pop;
            pos += block.pop / 2;
          }
        }
        return [pos, size] as const;
      };

      const [px, sx] = ext(block.x, block.w);
      const [pz, sz] = ext(block.z, block.d);
      const [py, sy] = layer === 1 ? [block.y, block.h - GAP] : ext(block.y, block.h);
      layers[layer].push({ px, py, pz, sx, sy, sz, look, seed: (block.id * 0.618) % 1 });
    }
  }
  return layers;
}

/** Populate per-instance shader attributes on a cloned unit BoxGeometry. */
function buildInstancedGeometry(unitBox: BoxGeometry, items: PlacedBlock[]) {
  const geom = unitBox.clone();
  const n = items.length;
  const half = new Float32Array(n * 3);
  const colA = new Float32Array(n * 3);
  const colB = new Float32Array(n * 3);
  const dir = new Float32Array(n * 3);
  const params = new Float32Array(n * 3);
  const tmpCol = new Color();
  const tmpDir = new Vector3();

  for (let i = 0; i < n; i++) {
    const b = items[i];
    const o = i * 3;
    half[o] = b.sx * 0.5;
    half[o + 1] = b.sy * 0.5;
    half[o + 2] = b.sz * 0.5;

    const a = hexToLinear(b.look.colors[0], tmpCol);
    colA[o] = a[0];
    colA[o + 1] = a[1];
    colA[o + 2] = a[2];

    const c = hexToLinear(b.look.colors[1], tmpCol);
    colB[o] = c[0];
    colB[o + 1] = c[1];
    colB[o + 2] = c[2];

    tmpDir.set(...b.look.dir).normalize();
    dir[o] = tmpDir.x;
    dir[o + 1] = tmpDir.y;
    dir[o + 2] = tmpDir.z;

    params[o] = b.look.streak;
    params[o + 1] = b.seed;
    params[o + 2] = b.look.glow;
  }

  geom.setAttribute("aHalf", new InstancedBufferAttribute(half, 3));
  geom.setAttribute("aColA", new InstancedBufferAttribute(colA, 3));
  geom.setAttribute("aColB", new InstancedBufferAttribute(colB, 3));
  geom.setAttribute("aDir", new InstancedBufferAttribute(dir, 3));
  geom.setAttribute("aParams", new InstancedBufferAttribute(params, 3));
  return geom;
}

/** Bake the 5 studio Lightformers into a compact PMREM cubemap, then dispose temp resources. */
function buildStudioEnvironment(renderer: WebGLRenderer) {
  const envScene = new Scene();
  envScene.background = new Color(0x000000);

  const disposableGeoms: (PlaneGeometry | CircleGeometry | RingGeometry)[] = [];
  const disposableMats: MeshBasicMaterial[] = [];

  const addLightformer = (
    geom: PlaneGeometry | CircleGeometry | RingGeometry,
    colorHex: string,
    intensity: number,
    pos: [number, number, number],
    scale: [number, number, number],
    rot?: [number, number, number],
  ) => {
    const color = new Color(colorHex).multiplyScalar(intensity);
    const mat = new MeshBasicMaterial({ color, side: DoubleSide, toneMapped: false });
    const mesh = new Mesh(geom, mat);
    mesh.position.set(...pos);
    mesh.scale.set(...scale);
    if (rot) mesh.rotation.set(...rot);
    envScene.add(mesh);
    disposableGeoms.push(geom);
    disposableMats.push(mat);
  };

  addLightformer(new PlaneGeometry(1, 1), "#FFF3E6", 1.4, [0, 6, 1], [8, 6, 1], [Math.PI / 2, 0, 0]);
  addLightformer(new CircleGeometry(0.5, 24), "#FFFFFF", 4.0, [4, 4, -4], [3, 3, 3]);
  addLightformer(new PlaneGeometry(1, 1), "#4F7BFF", 1.2, [-6, 0, 1], [8, 3, 1], [0, Math.PI / 2, 0]);
  addLightformer(new PlaneGeometry(1, 1), "#2FD3FF", 0.9, [6, -2, 2], [6, 2, 1], [0, -Math.PI / 2, 0]);
  addLightformer(new RingGeometry(0.25, 0.5, 24), "#E2C6FF", 1.2, [0, 0, -7], [7, 7, 7]);

  const pmrem = new PMREMGenerator(renderer);
  const envRT = pmrem.fromScene(envScene, 0, 0.1, 100, { size: 64 });
  pmrem.dispose();
  disposableGeoms.forEach((g) => g.dispose());
  disposableMats.forEach((m) => m.dispose());
  return envRT;
}

/**
 * @param satellites render the six small orbiting cubes (off when the page supplies its own bricks)
 * @param distance   camera distance; smaller = bigger cube in the frame
 */
export default function CubeScene({ onReady, satellites = true, distance = 10.5 }: { onReady?: () => void; satellites?: boolean; distance?: number }) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const wrap = wrapRef.current;
    if (!wrap) return;

    let disposed = false;
    let rafId = 0;
    let initRafId = 0;
    let cleanupRuntime: (() => void) | null = null;

    // Yield one frame so initial paint and CSS Hero entrance never contend with WebGL bootstrap
    initRafId = requestAnimationFrame(() => {
      if (disposed || !wrap) return;

      let renderer: WebGLRenderer;
      try {
        renderer = new WebGLRenderer({
          antialias: true,
          alpha: true,
          stencil: false,
          powerPreference: "high-performance",
        });
      } catch {
        return;
      }

      const isMobile = window.matchMedia("(pointer: coarse)").matches || window.innerWidth < 768;
      const dpr = Math.min(window.devicePixelRatio || 1, isMobile ? 1.25 : 1.5);
      renderer.setPixelRatio(dpr);
      renderer.toneMapping = NeutralToneMapping;

      const canvas = renderer.domElement;
      canvas.style.width = "100%";
      canvas.style.height = "100%";
      canvas.style.display = "block";
      canvas.style.cursor = "grab";
      canvas.style.touchAction = "pan-y";
      canvas.setAttribute("role", "img");
      canvas.setAttribute("aria-label", "Interactive 3D PIVOT cube. Drag to spin.");
      wrap.appendChild(canvas);

      const scene = new Scene();
      const camera = new PerspectiveCamera(36, 1, 0.1, 100);
      camera.position.set(0, 0, distance);

      let lastW = 0;
      let lastH = 0;
      const setCanvasSize = () => {
        const w = wrap.clientWidth || 1;
        const h = wrap.clientHeight || 1;
        if (w === lastW && h === lastH) return false;
        lastW = w;
        lastH = h;
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h, false);
        return true;
      };
      setCanvasSize();

      // Studio lighting (same rig as before)
      scene.add(new AmbientLight(0xffffff, 0.25));
      const d1 = new DirectionalLight("#FFF4E6", 1.1);
      d1.position.set(3, 7, 4);
      scene.add(d1);
      const d2 = new DirectionalLight("#FFE3F4", 1.4);
      d2.position.set(5, 3, -4);
      scene.add(d2);
      const d3 = new DirectionalLight("#6E8BFF", 0.5);
      d3.position.set(-6, -3, 2);
      scene.add(d3);

      const envRT = buildStudioEnvironment(renderer);
      scene.environment = envRT.texture;

      // Single shared geometry source & single shared instanced glass material
      const unitBox = new BoxGeometry(1, 1, 1);
      const glassMat = createInstancedGlassMaterial();
      const disposableGeoms: BoxGeometry[] = [unitBox];

      const outer = new Group();
      scene.add(outer);

      const layerData = buildLayerBlocks(2027);
      const layerGroups: Group[] = [];
      const layerMeshes: InstancedMesh[] = [];
      const dummy = new Object3D();

      // Static scale/identity components are initialized once; scroll explode only updates translation
      const initLayerMatrices = () => {
        for (let l = 0; l < 3; l++) {
          const blocks = layerData[l];
          const mesh = layerMeshes[l];
          const arr = mesh.instanceMatrix.array as Float32Array;
          arr.fill(0);
          for (let i = 0; i < blocks.length; i++) {
            const b = blocks[i];
            const o = i * 16;
            arr[o] = b.sx;
            arr[o + 5] = b.sy;
            arr[o + 10] = b.sz;
            arr[o + 12] = b.px;
            arr[o + 13] = b.py;
            arr[o + 14] = b.pz;
            arr[o + 15] = 1;
          }
          mesh.instanceMatrix.needsUpdate = true;
        }
      };

      const updateLayerMatrices = (explode: number) => {
        const xyScale = 1 + explode * 0.55;
        const yScale = 1 + explode * 0.9;
        for (let l = 0; l < 3; l++) {
          const blocks = layerData[l];
          const mesh = layerMeshes[l];
          const arr = mesh.instanceMatrix.array as Float32Array;
          for (let i = 0; i < blocks.length; i++) {
            const b = blocks[i];
            const o = i * 16;
            arr[o + 12] = b.px * xyScale;
            arr[o + 13] = b.py * yScale;
            arr[o + 14] = b.pz * xyScale;
          }
          mesh.instanceMatrix.needsUpdate = true;
        }
      };

      for (let l = 0; l < 3; l++) {
        const g = new Group();
        const geom = buildInstancedGeometry(unitBox, layerData[l]);
        disposableGeoms.push(geom);
        const mesh = new InstancedMesh(geom, glassMat, layerData[l].length);
        mesh.frustumCulled = false;
        g.add(mesh);
        outer.add(g);
        layerGroups.push(g);
        layerMeshes.push(mesh);
      }
      initLayerMatrices();

      // Satellites as 1 single InstancedMesh sharing the same glass material (skip GPU allocation when disabled)
      let satMesh: InstancedMesh | null = null;
      let satOffsets: number[] = [];
      let satAngles: { x: number; y: number; z: number }[] = [];

      if (satellites) {
        const satBlocks: PlacedBlock[] = SATELLITES.map((it, i) => ({
          px: it.p[0],
          py: it.p[1],
          pz: it.p[2],
          sx: it.s,
          sy: it.s,
          sz: it.s,
          look: {
            colors: FAMILIES[it.f],
            dir: DIRS[i % DIRS.length],
            streak: 0.35,
            glow: 0.55,
          },
          seed: i * 0.37,
        }));
        const satGeom = buildInstancedGeometry(unitBox, satBlocks);
        disposableGeoms.push(satGeom);
        satMesh = new InstancedMesh(satGeom, glassMat, satBlocks.length);
        satMesh.frustumCulled = false;
        scene.add(satMesh);
        satOffsets = SATELLITES.map((_, i) => 1.7 + i * 2.13);
        satAngles = SATELLITES.map((it) => ({ x: it.r[0], y: it.r[1], z: it.r[2] }));
      }

      const updateSatellites = (elapsed: number, dt: number, reduced: boolean) => {
        if (!satMesh) return;
        for (let i = 0; i < SATELLITES.length; i++) {
          const it = SATELLITES[i];
          const a = satAngles[i];
          if (!reduced) {
            a.x += dt * (0.2 + i * 0.03);
            a.y += dt * (0.25 + i * 0.02);
          }
          const t = (satOffsets[i] + elapsed) * (1.2 + i * 0.15);
          const bobY = reduced ? 0 : Math.sin(t / 4) * 0.18;
          const rotX = reduced ? 0 : (Math.cos(t / 4) / 8) * 0.4;
          const rotY = reduced ? 0 : (Math.sin(t / 4) / 8) * 0.4;
          const rotZ = reduced ? 0 : (Math.sin(t / 4) / 20) * 0.4;

          dummy.position.set(it.p[0], it.p[1] + bobY, it.p[2]);
          dummy.rotation.set(a.x + rotX, a.y + rotY, a.z + rotZ);
          dummy.scale.set(it.s, it.s, it.s);
          dummy.updateMatrix();
          satMesh.setMatrixAt(i, dummy.matrix);
        }
        satMesh.instanceMatrix.needsUpdate = true;
      };

      // Interaction & animation state
      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const pointer = { x: 0, y: 0 };
      const vel = { x: 0, y: 0 };
      const spin = { x: 0, y: 0 };
      const tilt = { x: 0, y: 0 };
      let dragging = false;
      const lastPointer = { x: 0, y: 0, t: 0 };

      const layerAngles = [0, 0, 0];
      let twist: { layer: number; dir: 1 | -1; startAngle: number; t: number } | null = null;
      let nextTwist = 2.2;
      let explode = 0;
      let lastExplode = 0;

      // Pause rendering completely when scrolled offscreen or tab is hidden
      let inView = true;
      let tabVisible = !document.hidden;
      let compiled = false;
      let lastTime = performance.now();
      let elapsed = 0;

      // Cached layout dimensions (zero forced reflows inside rAF)
      let winW = window.innerWidth || 1;
      let winH = window.innerHeight || 1;
      const heroEl = document.getElementById("home");
      let heroHeight = heroEl?.offsetHeight || winH;

      const step = (now: number) => {
        if (disposed || !inView || !tabVisible || !compiled) {
          rafId = 0;
          return;
        }

        const dtRaw = (now - lastTime) * 0.001;
        lastTime = now;
        const dt = Math.min(Math.max(dtRaw, 0), 1 / 20);
        elapsed += dt;

        // Inertia + idle spin
        if (!dragging) {
          spin.y += vel.y;
          spin.x += vel.x;
          const damp = Math.pow(0.93, dt * 60);
          vel.x *= damp;
          vel.y *= damp;
          spin.x *= Math.pow(0.985, dt * 60);
          if (!reduced) spin.y += dt * 0.16;
        }

        // Smooth mouse follow
        const k = 1 - Math.pow(0.0025, dt);
        tilt.x += (pointer.y * 0.32 - tilt.x) * k;
        tilt.y += (pointer.x * 0.55 - tilt.y) * k;
        outer.rotation.set(0.52 + spin.x + tilt.x, -0.78 + spin.y + tilt.y, 0.06);

        // Scroll explode (synchronized with Lenis via scrollBus — zero layout thrashing or frame lag)
        const p = heroHeight > 0 ? Math.min(1, Math.max(0, getScrollY() / (heroHeight * 0.85))) : 0;
        explode += (p - explode) * k;
        if (Math.abs(explode - lastExplode) > 0.0002) {
          updateLayerMatrices(explode);
          outer.scale.setScalar(1 - explode * 0.12);
          lastExplode = explode;
        }

        // Layer twist — purely continuous rotation, zero React re-renders
        if (!reduced) {
          if (!twist) {
            nextTwist -= dt;
            if (nextTwist <= 0 && !dragging) {
              const layer = Math.floor(Math.random() * 3);
              const dir: 1 | -1 = Math.random() < 0.5 ? 1 : -1;
              twist = { layer, dir, startAngle: layerAngles[layer], t: 0 };
            }
          } else {
            twist.t = Math.min(1, twist.t + dt / 0.95);
            const eased = twist.t < 0.5 ? 4 * twist.t ** 3 : 1 - (-2 * twist.t + 2) ** 3 / 2;
            const angle = twist.startAngle + (eased * twist.dir * Math.PI) / 2;
            layerGroups[twist.layer].rotation.y = angle;
            if (twist.t >= 1) {
              layerAngles[twist.layer] = twist.startAngle + (twist.dir * Math.PI) / 2;
              layerGroups[twist.layer].rotation.y = layerAngles[twist.layer];
              twist = null;
              nextTwist = 2.4 + Math.random() * 1.6;
            }
          }
          updateSatellites(elapsed, dt, false);
        }

        renderer.render(scene, camera);

        // In reduced-motion mode, stop the loop once interaction & scroll inertia settle
        if (
          reduced &&
          !dragging &&
          Math.abs(vel.x) < 1e-4 &&
          Math.abs(vel.y) < 1e-4 &&
          Math.abs(spin.x) < 1e-4 &&
          Math.abs(pointer.y * 0.32 - tilt.x) < 1e-4 &&
          Math.abs(pointer.x * 0.55 - tilt.y) < 1e-4 &&
          Math.abs(p - explode) < 2e-4
        ) {
          rafId = 0;
          return;
        }

        rafId = requestAnimationFrame(step);
      };

      const wakeLoop = () => {
        if (compiled && inView && tabVisible && !rafId && !disposed) {
          lastTime = performance.now();
          rafId = requestAnimationFrame(step);
        }
      };

      const syncLoop = () => {
        if (compiled && inView && tabVisible && !rafId && !disposed) {
          if (!reduced) {
            lastTime = performance.now();
            rafId = requestAnimationFrame(step);
          }
        } else if ((!inView || !tabVisible) && rafId) {
          cancelAnimationFrame(rafId);
          rafId = 0;
        }
      };

      const onWinResize = () => {
        winW = window.innerWidth || 1;
        winH = window.innerHeight || 1;
      };
      window.addEventListener("resize", onWinResize, { passive: true });

      const ro = new ResizeObserver(() => {
        const resized = setCanvasSize();
        if (heroEl) heroHeight = heroEl.offsetHeight || winH;
        if (resized && reduced && compiled && inView) renderer.render(scene, camera);
      });
      ro.observe(wrap);
      if (heroEl) ro.observe(heroEl);

      // Pointer controls
      const onPointerMove = (e: PointerEvent) => {
        if (!inView && !dragging) return;
        if (e.pointerType === "mouse") {
          pointer.x = (e.clientX / winW) * 2 - 1;
          pointer.y = (e.clientY / winH) * 2 - 1;
          if (reduced) wakeLoop();
        }
        if (!dragging) return;
        const dx = e.clientX - lastPointer.x;
        const dy = e.clientY - lastPointer.y;
        spin.y += dx * 0.009;
        spin.x += dy * 0.006;
        vel.y = dx * 0.009;
        vel.x = dy * 0.004;
        lastPointer.x = e.clientX;
        lastPointer.y = e.clientY;
        lastPointer.t = performance.now();
        if (reduced) wakeLoop();
      };

      const onPointerDown = (e: PointerEvent) => {
        dragging = true;
        vel.x = vel.y = 0;
        lastPointer.x = e.clientX;
        lastPointer.y = e.clientY;
        lastPointer.t = performance.now();
        canvas.setPointerCapture(e.pointerId);
        canvas.style.cursor = "grabbing";
        if (reduced) wakeLoop();
      };

      const onPointerUp = (e: PointerEvent) => {
        if (!dragging) return;
        dragging = false;
        if (performance.now() - lastPointer.t > 80) vel.x = vel.y = 0;
        if (canvas.hasPointerCapture(e.pointerId)) canvas.releasePointerCapture(e.pointerId);
        canvas.style.cursor = "grab";
        if (reduced) wakeLoop();
      };

      const onReducedScroll = () => {
        if (inView) wakeLoop();
      };

      window.addEventListener("pointermove", onPointerMove, { passive: true });
      canvas.addEventListener("pointerdown", onPointerDown);
      canvas.addEventListener("pointerup", onPointerUp);
      canvas.addEventListener("pointercancel", onPointerUp);
      if (reduced) window.addEventListener("scroll", onReducedScroll, { passive: true });

      const io = new IntersectionObserver(
        ([entry]) => {
          inView = entry.isIntersecting;
          syncLoop();
        },
        { threshold: 0 },
      );
      io.observe(wrap);

      const onVisibility = () => {
        tabVisible = !document.hidden;
        syncLoop();
      };
      document.addEventListener("visibilitychange", onVisibility);

      // Register cleanup immediately so unmount during async shader compile disposes cleanly
      cleanupRuntime = () => {
        if (rafId) cancelAnimationFrame(rafId);
        io.disconnect();
        ro.disconnect();
        document.removeEventListener("visibilitychange", onVisibility);
        window.removeEventListener("resize", onWinResize);
        window.removeEventListener("pointermove", onPointerMove);
        if (reduced) window.removeEventListener("scroll", onReducedScroll);
        canvas.removeEventListener("pointerdown", onPointerDown);
        canvas.removeEventListener("pointerup", onPointerUp);
        canvas.removeEventListener("pointercancel", onPointerUp);
        disposableGeoms.forEach((g) => g.dispose());
        glassMat.dispose();
        envRT.dispose();
        renderer.dispose();
        if (canvas.parentNode === wrap) wrap.removeChild(canvas);
      };

      // Set initial pose & compile shaders off the main thread via KHR_parallel_shader_compile
      outer.rotation.set(0.52, -0.78, 0.06);
      updateSatellites(0, 0, reduced);

      const finishFirstFrame = () => {
        if (disposed) return;
        compiled = true;
        renderer.render(scene, camera);
        // Yield 1 frame after GPU buffer/texture upload before starting the CSS cross-fade
        rafId = requestAnimationFrame(() => {
          rafId = 0;
          if (disposed) return;
          setReady(true);
          onReady?.();
          syncLoop();
        });
      };

      if (typeof renderer.compileAsync === "function") {
        renderer
          .compileAsync(scene, camera)
          .then(finishFirstFrame)
          .catch(finishFirstFrame);
      } else {
        finishFirstFrame();
      }
    });

    return () => {
      disposed = true;
      if (initRafId) cancelAnimationFrame(initRafId);
      cleanupRuntime?.();
    };
  }, [onReady, satellites, distance]);

  return <div ref={wrapRef} className={`absolute inset-0 transition-opacity duration-500 ${ready ? "opacity-100" : "opacity-0"}`} />;
}
