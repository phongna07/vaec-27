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

/** Cubic Bezier solver used once at module load to build fast LUTs. */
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

const LUT_SIZE = 128;
function buildBezierLut(x1: number, y1: number, x2: number, y2: number): Float32Array {
  const lut = new Float32Array(LUT_SIZE + 1);
  for (let i = 0; i <= LUT_SIZE; i++) {
    lut[i] = solveBezier(i / LUT_SIZE, x1, y1, x2, y2);
  }
  return lut;
}

function sampleLut(lut: Float32Array, x: number): number {
  const scaled = clamp01(x) * LUT_SIZE;
  const idx = scaled | 0;
  if (idx >= LUT_SIZE) return lut[LUT_SIZE];
  const frac = scaled - idx;
  return lut[idx] + (lut[idx + 1] - lut[idx]) * frac;
}

/** Exact match for SMIL keySplines=".45 0 .55 1". */
const ROUTE_LUT = buildBezierLut(0.45, 0, 0.55, 1);
const easeRoute = (x: number) => sampleLut(ROUTE_LUT, x);

/** Exact match for CSS .hanoi-ring cubic-bezier(0.2, 0.7, 0.3, 1). */
const RING_LUT = buildBezierLut(0.2, 0.7, 0.3, 1);
const easeRing = (x: number) => sampleLut(RING_LUT, x);

const DASH_FLOW: number[] = [3.5, 8.5];
const DASH_NONE: number[] = [];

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
 * Dual-layer GPU-backed 2D Canvas renderer for the RouteMap section.
 *
 * - Static base canvas holds the pre-baked Asia land bitmap (+ static base routes once
 *   revealed), faded via compositor opacity with zero per-frame land blits.
 * - Lightweight overlay canvas renders only the animated elements (one combined Path2D
 *   for flowing dashes, pre-rendered sprites for orbs/cities/Hanoi glow, and 2 rings).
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
  const baseCanvasRef = useRef<HTMLCanvasElement>(null);
  const animCanvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const baseCanvas = baseCanvasRef.current;
    const animCanvas = animCanvasRef.current;
    if (!baseCanvas || !animCanvas) return;
    const baseCtx = baseCanvas.getContext("2d", { alpha: true });
    const ctx = animCanvas.getContext("2d", { alpha: true });
    if (!baseCtx || !ctx) return;

    const figureEl = animCanvas.closest<HTMLElement>("[data-map]");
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

    // Combine all routes into ONE Path2D for steady-state single-call stroking
    const allRoutesPath = new Path2D();
    const prepared = routes.map((r, i) => {
      const fullPath = new Path2D();
      fullPath.moveTo(r.x, r.y);
      fullPath.quadraticCurveTo(r.cx, r.cy, hx, hy);
      allRoutesPath.moveTo(r.x, r.y);
      allRoutesPath.quadraticCurveTo(r.cx, r.cy, hx, hy);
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
    const baseRoutesDoneAt = 0.25 + (prepared.length - 1) * 0.03 + 0.8;

    const routeGrad = ctx.createLinearGradient(0, 0, width, 0);
    routeGrad.addColorStop(0, "#52B5E9");
    routeGrad.addColorStop(1, "#1AEEFA");

    // --- Static base canvas (land bitmap + static base routes once drawn) ---
    let landImg: HTMLImageElement | null = null;
    let landLoaded = false;
    let landLoading = false;
    let baseHasRoutes = reduced;
    let lastBaseAlpha = -1;

    let cssW = 0;
    let cssH = 0;
    let baseW = 0;
    let baseH = 0;
    let animW = 0;
    let animH = 0;
    let animScaleX = 1;
    let animScaleY = 1;

    const paintBaseCanvas = () => {
      if (baseW === 0 || baseH === 0) return;
      baseCtx.setTransform(1, 0, 0, 1, 0, 0);
      baseCtx.clearRect(0, 0, baseW, baseH);

      if (landImg && landLoaded) {
        baseCtx.globalCompositeOperation = "source-over";
        baseCtx.drawImage(landImg, 0, 0, baseW, baseH);

        // Bake exact CSS mask: radial-gradient(75% 70% at 50% 50%, #000 62%, transparent 100%)
        baseCtx.save();
        baseCtx.globalCompositeOperation = "destination-in";
        baseCtx.translate(baseW * 0.5, baseH * 0.5);
        baseCtx.scale(baseW * 0.75, baseH * 0.7);
        const maskGrad = baseCtx.createRadialGradient(0, 0, 0, 0, 0, 1);
        maskGrad.addColorStop(0, "rgba(0,0,0,1)");
        maskGrad.addColorStop(0.62, "rgba(0,0,0,1)");
        maskGrad.addColorStop(1, "rgba(0,0,0,0)");
        baseCtx.fillStyle = maskGrad;
        baseCtx.fillRect(-1, -1, 2, 2);
        baseCtx.restore();
      }

      if (baseHasRoutes) {
        baseCtx.save();
        baseCtx.globalCompositeOperation = "source-over";
        baseCtx.setTransform(baseW / width, 0, 0, baseH / height, 0, 0);
        baseCtx.globalAlpha = 0.45;
        baseCtx.strokeStyle = "#5865F2";
        baseCtx.lineWidth = 1.1;
        baseCtx.lineCap = "round";
        baseCtx.stroke(allRoutesPath);
        baseCtx.restore();
      }
    };

    const applySize = (w: number, h: number) => {
      if (w <= 0 || h <= 0) return false;
      cssW = w;
      cssH = h;
      const dpr = window.devicePixelRatio || 1;
      const baseDpr = Math.min(dpr, isMobile ? 1.5 : 1.75);
      const animDpr = Math.min(dpr, isMobile ? 1.25 : 1.5);
      const nextBaseW = Math.round(w * baseDpr);
      const nextBaseH = Math.round(h * baseDpr);
      const nextAnimW = Math.round(w * animDpr);
      const nextAnimH = Math.round(h * animDpr);
      if (nextBaseW === baseW && nextBaseH === baseH && nextAnimW === animW && nextAnimH === animH) return false;

      baseW = nextBaseW;
      baseH = nextBaseH;
      animW = nextAnimW;
      animH = nextAnimH;
      baseCanvas.width = baseW;
      baseCanvas.height = baseH;
      animCanvas.width = animW;
      animCanvas.height = animH;
      animScaleX = animW / width;
      animScaleY = animH / height;
      paintBaseCanvas();
      return true;
    };

    const ensureSize = () => {
      if (cssW > 0 && cssH > 0) return false;
      const w = animCanvas.clientWidth;
      const h = animCanvas.clientHeight;
      return applySize(w, h);
    };

    // --- Reveal & loop state ---
    let rafId = 0;
    let inView = false;
    let tabVisible = !document.hidden;
    let revealed = reduced;
    let revealStart = reduced ? -10 : 0;

    const setBaseOpacity = (alpha: number) => {
      if (alpha === lastBaseAlpha) return;
      lastBaseAlpha = alpha;
      baseCanvas.style.opacity = alpha >= 1 ? "1" : alpha <= 0 ? "0" : alpha.toFixed(3);
    };
    setBaseOpacity(reduced ? 1 : 0);

    const draw = (nowMs: number) => {
      if (animW === 0 || animH === 0) return;
      const timeSec = nowMs * 0.001;
      const rt = reduced ? 10 : Math.max(0, timeSec - revealStart);

      // 1. Static land canvas opacity fade (compositor-only, zero land redraws!)
      setBaseOpacity(rt >= 0.6 ? 1 : easeOutQuad(clamp01(rt / 0.6)));

      ctx.setTransform(animScaleX, 0, 0, animScaleY, 0, 0);
      ctx.clearRect(0, 0, width, height);

      // 2. Base routes draw-in (0.25s..baseRoutesDoneAt); once complete, bake onto static baseCanvas ONCE
      if (rt >= 0.25) {
        if (rt >= baseRoutesDoneAt) {
          if (!baseHasRoutes) {
            baseHasRoutes = true;
            paintBaseCanvas();
          }
        } else {
          ctx.globalAlpha = 0.45;
          ctx.strokeStyle = "#5865F2";
          ctx.lineWidth = 1.1;
          ctx.lineCap = "round";
          ctx.setLineDash(DASH_NONE);
          for (let i = 0; i < prepared.length; i++) {
            const r = prepared[i];
            const prog = clamp01((rt - r.routeDelay) / 0.8);
            if (prog <= 0) continue;
            if (prog >= 1) {
              ctx.stroke(r.fullPath);
            } else {
              const p = easeInOutQuad(prog);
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

      // 3. Flowing cyan dashes (single combined Path2D + flat butt caps) + glowing flight orbs
      if (rt >= 0.9) {
        const flowAlpha = rt >= 1.4 ? 1 : clamp01((rt - 0.9) / 0.5);
        ctx.globalAlpha = flowAlpha;
        ctx.strokeStyle = routeGrad;
        ctx.lineWidth = 1.8;
        ctx.lineCap = "butt";
        ctx.setLineDash(DASH_FLOW);
        ctx.lineDashOffset = reduced ? 0 : -(((timeSec % 1.6) / 1.6) * 24);
        ctx.stroke(allRoutesPath);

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
        if (rt >= 0.15 + (prepared.length - 1) * 0.03 + 0.45) {
          ctx.globalAlpha = 1;
          for (let i = 0; i < prepared.length; i++) {
            const r = prepared[i];
            ctx.drawImage(citySprite, r.x - 9, r.y - 9, 18, 18);
          }
        } else {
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
      }

      // 5. Hanoi marker, radial glow & expanding pulse rings
      if (rt >= 0.15) {
        const hProg = clamp01((rt - 0.15) / 0.6);
        const hEase = hProg >= 1 ? 1 : easeOutCubic(hProg);
        const hY = hy + (1 - hEase) * 14;

        ctx.globalAlpha = hEase;
        ctx.drawImage(hanoiGlowSprite, hx - 46, hY - 46, 92, 92);

        if (!reduced) {
          ctx.setLineDash(DASH_NONE);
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

        ctx.globalAlpha = hEase;
        ctx.setLineDash(DASH_NONE);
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
      ensureSize();
      const img = new Image();
      img.decoding = "async";
      img.src = landSrc;
      landImg = img;

      const onDecoded = () => {
        if (disposed) return;
        landLoaded = true;
        const finishBake = () => {
          if (disposed) return;
          ensureSize();
          paintBaseCanvas();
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
      ensureSize();
      revealed = true;
      if (instant || reduced) {
        revealStart = -10;
        baseHasRoutes = true;
        setBaseOpacity(1);
        paintBaseCanvas();
      } else {
        revealStart = performance.now() * 0.001;
      }
      sync();
    };

    const onRevealEvent = (e: Event) => {
      const instant = Boolean((e as CustomEvent<{ instant?: boolean }>).detail?.instant);
      startReveal(instant);
    };
    figureEl?.addEventListener("vaec:map-reveal", onRevealEvent);
    if (figureEl?.dataset.mapReveal) {
      startReveal(figureEl.dataset.mapReveal === "instant");
    }

    const cancelIdlePreload = scheduleIdle(startLandPreload, 450);

    const prepIO = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) {
          prepIO.disconnect();
          startLandPreload();
        }
      },
      { rootMargin: "350px 0px", threshold: 0 },
    );
    prepIO.observe(animCanvas);

    const viewIO = new IntersectionObserver(
      ([entry]) => {
        inView = Boolean(entry?.isIntersecting);
        if (inView && !revealed && !document.documentElement.classList.contains("js")) {
          startReveal(true);
        }
        sync();
      },
      { rootMargin: "60px 0px", threshold: 0 },
    );
    viewIO.observe(animCanvas);

    // ResizeObserver caches CSS dimensions so startReveal never forces a layout reflow
    const ro = new ResizeObserver((entries) => {
      const rect = entries[0]?.contentRect;
      if (rect && applySize(rect.width, rect.height) && inView && revealed) {
        draw(performance.now());
      }
    });
    ro.observe(animCanvas);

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

  return (
    <>
      <canvas ref={baseCanvasRef} aria-hidden className="pointer-events-none absolute inset-0 h-full w-full" style={{ opacity: 0 }} />
      <canvas ref={animCanvasRef} aria-hidden className="pointer-events-none absolute inset-0 h-full w-full" />
    </>
  );
}
