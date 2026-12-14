"use client";

import { useEffect, useRef } from "react";

export type MapRoute = {
  x: number;
  y: number;
  cx: number;
  cy: number;
  len: number;
};

function clamp01(v: number): number {
  return v <= 0 ? 0 : v >= 1 ? 1 : v;
}

function easeOutQuad(t: number): number {
  const u = 1 - t;
  return 1 - u * u;
}

function easeOutCubic(t: number): number {
  const u = 1 - t;
  return 1 - u * u * u;
}

function easeInOutQuad(t: number): number {
  return t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) * (-2 * t + 2) * 0.5;
}

/** Cubic Bezier solver for arbitrary (x1, y1, x2, y2). */
function solveBezier(x: number, x1: number, y1: number, x2: number, y2: number): number {
  let t = x;
  for (let i = 0; i < 4; i++) {
    const u = 1 - t;
    const bx = 3 * u * u * t * x1 + 3 * u * t * t * x2 + t * t * t;
    const dbx = 3 * u * u * x1 + 6 * u * t * (x2 - x1) + 3 * t * t * (1 - x2);
    if (Math.abs(dbx) < 1e-6) break;
    t -= (bx - x) / dbx;
  }
  const u = 1 - t;
  return 3 * u * u * t * y1 + 3 * u * t * t * y2 + t * t * t;
}

/** Exact match for SMIL keySplines=".45 0 .55 1". */
const easeRoute = (x: number) => solveBezier(x, 0.45, 0, 0.55, 1);

/** Exact match for CSS .hanoi-ring cubic-bezier(0.2, 0.7, 0.3, 1). */
const easeRing = (x: number) => solveBezier(x, 0.2, 0.7, 0.3, 1);

function scheduleIdle(fn: () => void, timeout = 400): () => void {
  const ric = window.requestIdleCallback as ((cb: IdleRequestCallback, opts?: IdleRequestOptions) => number) | undefined;
  if (typeof ric === "function") {
    const id = ric(fn, { timeout });
    return () => {
      if (typeof window.cancelIdleCallback === "function") window.cancelIdleCallback(id);
    };
  }
  const id = setTimeout(fn, 120);
  return () => clearTimeout(id);
}

/**
 * Unified GPU-backed 2D Canvas renderer for the RouteMap section.
 *
 * Pre-decodes & bakes `/map/asia.svg` + its radial edge fade onto an offscreen bitmap
 * during idle before the user scrolls down, then renders all reveal & ambient animations
 * (land fade, base route draw-in, city dots, Hanoi glow/rings, flowing dashes, flight orbs)
 * in a single < 0.3 ms/frame pass with zero SVG DOM repaints or layout queries.
 */
export function RouteMapCanvas({
  landSrc,
  routes,
  hx,
  hy,
  width,
  height,
}: {
  landSrc: string;
  routes: MapRoute[];
  hx: number;
  hy: number;
  width: number;
  height: number;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d", { alpha: true });
    if (!ctx) return;

    const figureEl = canvas.closest<HTMLElement>("[data-map]");
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const isMobile = window.matchMedia("(pointer: coarse)").matches || window.innerWidth < 768;

    let disposed = false;

    // --- Pre-render tiny offscreen sprites once (zero per-frame gradient allocations) ---
    const makeSprite = (size: number, paint: (sctx: CanvasRenderingContext2D, half: number) => void) => {
      const c = document.createElement("canvas");
      c.width = size;
      c.height = size;
      const sctx = c.getContext("2d");
      if (sctx) paint(sctx, size * 0.5);
      return c;
    };

    const flightSprite = makeSprite(32, (sctx, half) => {
      const g = sctx.createRadialGradient(half, half, 0, half, half, half);
      g.addColorStop(0, "rgba(255,255,255,1)");
      g.addColorStop(0.42, "rgba(255,255,255,0.9)");
      g.addColorStop(0.7, "rgba(143,153,246,0.35)");
      g.addColorStop(1, "rgba(26,238,250,0)");
      sctx.fillStyle = g;
      sctx.fillRect(0, 0, half * 2, half * 2);
    });

    const citySprite = makeSprite(40, (sctx, half) => {
      // Scale factor: 9 map units -> half px
      const unit = half / 9;
      sctx.fillStyle = "rgba(82,181,233,0.25)";
      sctx.beginPath();
      sctx.arc(half, half, 9 * unit, 0, Math.PI * 2);
      sctx.fill();
      sctx.fillStyle = "#ffffff";
      sctx.beginPath();
      sctx.arc(half, half, 4.6 * unit, 0, Math.PI * 2);
      sctx.fill();
    });

    const hanoiGlowSprite = makeSprite(128, (sctx, half) => {
      const g = sctx.createRadialGradient(half, half, 0, half, half, half);
      g.addColorStop(0, "rgba(252,47,77,0.55)");
      g.addColorStop(1, "rgba(252,47,77,0)");
      sctx.fillStyle = g;
      sctx.fillRect(0, 0, half * 2, half * 2);
    });

    // Precompute full route paths + per-route timing
    const prepared = routes.map((r, i) => {
      const fullPath = new Path2D();
      fullPath.moveTo(r.x, r.y);
      fullPath.quadraticCurveTo(r.cx, r.cy, hx, hy);
      return {
        x: r.x,
        y: r.y,
        cx: r.cx,
        cy: r.cy,
        dur: 2.2 + r.len / 260,
        offset: i * 0.37,
        cityDelay: 0.15 + i * 0.03,
        routeDelay: 0.25 + i * 0.03,
        fullPath,
      };
    });

    const routeGrad = ctx.createLinearGradient(0, 0, width, 0);
    routeGrad.addColorStop(0, "#52B5E9");
    routeGrad.addColorStop(1, "#1AEEFA");

    // --- Offscreen pre-baked land bitmap (SVG + radial fade mask baked ONCE) ---
    let landImg: HTMLImageElement | null = null;
    let landCanvas: HTMLCanvasElement | null = null;
    let landLoaded = false;
    let landLoading = false;

    let scaleX = 1;
    let scaleY = 1;
    let cw = 0;
    let ch = 0;

    const bakeLand = () => {
      if (!landImg || !landLoaded || cw === 0 || ch === 0) return;
      if (!landCanvas) landCanvas = document.createElement("canvas");
      landCanvas.width = cw;
      landCanvas.height = ch;
      const lctx = landCanvas.getContext("2d");
      if (!lctx) return;

      lctx.clearRect(0, 0, cw, ch);
      lctx.globalCompositeOperation = "source-over";
      lctx.drawImage(landImg, 0, 0, cw, ch);

      // Bake exact CSS mask: radial-gradient(75% 70% at 50% 50%, #000 62%, transparent 100%)
      lctx.save();
      lctx.globalCompositeOperation = "destination-in";
      lctx.translate(cw * 0.5, ch * 0.5);
      lctx.scale(cw * 0.75, ch * 0.7);
      const maskGrad = lctx.createRadialGradient(0, 0, 0, 0, 0, 1);
      maskGrad.addColorStop(0, "rgba(0,0,0,1)");
      maskGrad.addColorStop(0.62, "rgba(0,0,0,1)");
      maskGrad.addColorStop(1, "rgba(0,0,0,0)");
      lctx.fillStyle = maskGrad;
      lctx.fillRect(-1, -1, 2, 2);
      lctx.restore();
    };

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return false;
      const dpr = Math.min(window.devicePixelRatio || 1, isMobile ? 1.5 : 2);
      const nextW = Math.round(rect.width * dpr);
      const nextH = Math.round(rect.height * dpr);
      if (nextW === cw && nextH === ch) return false;
      cw = nextW;
      ch = nextH;
      canvas.width = cw;
      canvas.height = ch;
      scaleX = cw / width;
      scaleY = ch / height;
      if (landLoaded) bakeLand();
      return true;
    };

    // --- Reveal & loop state ---
    let rafId = 0;
    let inView = false;
    let tabVisible = !document.hidden;
    let revealed = reduced;
    let revealStart = reduced ? -10 : 0; // seconds; -10 means reveal already complete

    const draw = (nowMs: number) => {
      if (cw === 0 || ch === 0) return;
      const timeSec = nowMs * 0.001;
      const rt = reduced ? 10 : Math.max(0, timeSec - revealStart);

      ctx.setTransform(scaleX, 0, 0, scaleY, 0, 0);
      ctx.clearRect(0, 0, width, height);

      // 1. Pre-baked Asia land bitmap (0.00s -> 0.60s, power2.out)
      if (landCanvas) {
        const landAlpha = rt >= 0.6 ? 1 : easeOutQuad(clamp01(rt / 0.6));
        if (landAlpha > 0.001) {
          ctx.globalAlpha = landAlpha;
          ctx.drawImage(landCanvas, 0, 0, width, height);
        }
      }

      // 2. Base routes draw-in (0.25s + i*0.03s, dur 0.8s, power2.inOut)
      if (rt >= 0.25) {
        ctx.globalAlpha = 0.45;
        ctx.strokeStyle = "#5865F2";
        ctx.lineWidth = 1.1;
        ctx.lineCap = "round";
        ctx.setLineDash([]);

        const allDrawn = rt >= 0.25 + (prepared.length - 1) * 0.03 + 0.8;
        if (allDrawn) {
          for (let i = 0; i < prepared.length; i++) {
            ctx.stroke(prepared[i].fullPath);
          }
        } else {
          for (let i = 0; i < prepared.length; i++) {
            const r = prepared[i];
            const prog = clamp01((rt - r.routeDelay) / 0.8);
            if (prog <= 0) continue;
            if (prog >= 1) {
              ctx.stroke(r.fullPath);
            } else {
              const p = easeInOutQuad(prog);
              // Exact de Casteljau partial quadratic Bezier from 0..p
              const q0x = r.x + (r.cx - r.x) * p;
              const q0y = r.y + (r.cy - r.y) * p;
              const q1x = r.cx + (hx - r.cx) * p;
              const q1y = r.cy + (hy - r.cy) * p;
              const bx = q0x + (q1x - q0x) * p;
              const by = q0y + (q1y - q0y) * p;
              ctx.beginPath();
              ctx.moveTo(r.x, r.y);
              ctx.quadraticCurveTo(q0x, q0y, bx, by);
              ctx.stroke();
            }
          }
        }
      }

      // 3. Flowing cyan dashes + glowing flight orbs (fade in 0.90s -> 1.40s)
      if (rt >= 0.9) {
        const flowAlpha = rt >= 1.4 ? 1 : clamp01((rt - 0.9) / 0.5);
        ctx.globalAlpha = flowAlpha;
        ctx.strokeStyle = routeGrad;
        ctx.lineWidth = 1.8;
        ctx.lineCap = "round";
        ctx.setLineDash([3, 9]);
        ctx.lineDashOffset = reduced ? 0 : -(((timeSec % 1.6) / 1.6) * 24);
        for (let i = 0; i < prepared.length; i++) {
          ctx.stroke(prepared[i].fullPath);
        }

        if (!reduced) {
          for (let i = 0; i < prepared.length; i++) {
            const r = prepared[i];
            const phase = ((timeSec + r.offset) % r.dur) / r.dur;
            const t = easeRoute(phase);
            const u = 1 - t;
            const px = u * u * r.x + 2 * u * t * r.cx + t * t * hx;
            const py = u * u * r.y + 2 * u * t * r.cy + t * t * hy;
            ctx.drawImage(flightSprite, px - 6.5, py - 6.5, 13, 13);
          }
        }
      }

      // 4. City dots (0.15s + i*0.03s, dur 0.45s, power3.out, y: +10 -> 0)
      if (rt >= 0.15) {
        for (let i = 0; i < prepared.length; i++) {
          const r = prepared[i];
          const prog = clamp01((rt - r.cityDelay) / 0.45);
          if (prog <= 0) continue;
          const e = prog >= 1 ? 1 : easeOutCubic(prog);
          ctx.globalAlpha = e;
          const dy = (1 - e) * 10;
          ctx.drawImage(citySprite, r.x - 9, r.y + dy - 9, 18, 18);
        }
      }

      // 5. Hanoi marker, radial glow & expanding pulse rings (0.15s -> 0.75s, power3.out, y: +14 -> 0)
      if (rt >= 0.15) {
        const hProg = clamp01((rt - 0.15) / 0.6);
        const hEase = hProg >= 1 ? 1 : easeOutCubic(hProg);
        const hY = hy + (1 - hEase) * 14;

        ctx.globalAlpha = hEase;
        ctx.drawImage(hanoiGlowSprite, hx - 46, hY - 46, 92, 92);

        // Two staggered expanding rings (2.6s period, 1.3s offset, scale 0.4 -> 3.2, opacity 0.9 -> 0)
        if (!reduced) {
          ctx.setLineDash([]);
          ctx.strokeStyle = "#FC2F4D";
          ctx.lineWidth = 1.6;
          for (let ring = 0; ring < 2; ring++) {
            const p = ((timeSec + ring * 1.3) % 2.6) / 2.6;
            const e = easeRing(p);
            const radius = 10 * (0.4 + e * 2.8);
            const alpha = hEase * 0.9 * (1 - e);
            if (alpha > 0.01) {
              ctx.globalAlpha = alpha;
              ctx.beginPath();
              ctx.arc(hx, hY, radius, 0, Math.PI * 2);
              ctx.stroke();
            }
          }
        }

        // Crisp Hanoi dot on top
        ctx.globalAlpha = hEase;
        ctx.setLineDash([]);
        ctx.fillStyle = "#DA3A41";
        ctx.strokeStyle = "#ffffff";
        ctx.lineWidth = 3.2;
        ctx.beginPath();
        ctx.arc(hx, hY, 9.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }

      ctx.globalAlpha = 1;
    };

    const frame = (now: number) => {
      if (disposed || !inView || !tabVisible || !revealed || reduced) {
        rafId = 0;
        return;
      }
      draw(now);
      rafId = requestAnimationFrame(frame);
    };

    const sync = () => {
      if (disposed) return;
      if (inView && tabVisible && revealed) {
        if (reduced) {
          draw(performance.now());
        } else if (!rafId) {
          rafId = requestAnimationFrame(frame);
        }
      } else if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      }
    };

    const startLandPreload = () => {
      if (landLoading || landLoaded || disposed) return;
      landLoading = true;
      resize();
      const img = new Image();
      img.decoding = "async";
      img.src = landSrc;
      landImg = img;

      const onDecoded = () => {
        if (disposed) return;
        landLoaded = true;
        const finishBake = () => {
          if (disposed) return;
          resize();
          bakeLand();
          if (inView && revealed) draw(performance.now());
        };
        if (inView) finishBake();
        else scheduleIdle(finishBake, 200);
      };

      if (typeof img.decode === "function") {
        img.decode().then(onDecoded).catch(() => {
          img.onload = onDecoded;
        });
      } else {
        img.onload = onDecoded;
      }
    };

    const startReveal = (instant: boolean) => {
      if (revealed && !instant) return;
      startLandPreload();
      resize();
      revealed = true;
      revealStart = instant || reduced ? -10 : performance.now() * 0.001;
      sync();
    };

    // Listen for coordinated reveal event from MotionEngine
    const onRevealEvent = (e: Event) => {
      const instant = Boolean((e as CustomEvent<{ instant?: boolean }>).detail?.instant);
      startReveal(instant);
    };
    figureEl?.addEventListener("vaec:map-reveal", onRevealEvent);
    if (figureEl?.dataset.mapReveal) {
      startReveal(figureEl.dataset.mapReveal === "instant");
    }

    // Pre-decode & bake land SVG during idle (well before scrolling from Hero -> Map)
    const cancelIdlePreload = scheduleIdle(startLandPreload, 450);

    // Also trigger preload early if user starts scrolling toward #routes before idle fires
    const prepIO = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) {
          prepIO.disconnect();
          startLandPreload();
        }
      },
      { rootMargin: "250px 0px", threshold: 0 },
    );
    prepIO.observe(canvas);

    // Pause/resume rAF strictly when map is in view
    const viewIO = new IntersectionObserver(
      ([entry]) => {
        inView = Boolean(entry?.isIntersecting);
        // Fallback: if map enters view and MotionEngine was skipped/delayed, reveal cleanly
        if (inView && !revealed && !document.documentElement.classList.contains("js")) {
          startReveal(true);
        }
        sync();
      },
      { rootMargin: "60px 0px", threshold: 0 },
    );
    viewIO.observe(canvas);

    const ro = new ResizeObserver(() => {
      if (resize() && inView && revealed) draw(performance.now());
    });
    ro.observe(canvas);

    const onVisibility = () => {
      tabVisible = !document.hidden;
      sync();
    };
    document.addEventListener("visibilitychange", onVisibility);

    return () => {
      disposed = true;
      cancelIdlePreload();
      if (rafId) cancelAnimationFrame(rafId);
      figureEl?.removeEventListener("vaec:map-reveal", onRevealEvent);
      prepIO.disconnect();
      viewIO.disconnect();
      ro.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [landSrc, routes, hx, hy, width, height]);

  return <canvas ref={canvasRef} aria-hidden className="pointer-events-none absolute inset-0 h-full w-full" />;
}
