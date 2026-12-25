"use client";

import dynamic from "next/dynamic";
import { useCallback, useEffect, useRef, useState } from "react";
import { asset } from "@/lib/asset";

const CubeScene = dynamic(() => import("./CubeScene"), { ssr: false });

/**
 * Hero key visual: official identity-kit layers (halo rays, hand, four floating
 * "bricks") around the interactive WebGL PIVOT cube. The official Rubik artwork
 * shows instantly and stays as the fallback if WebGL is unavailable.
 * Each layer drifts by its own depth on pointer move (compositor-only transforms).
 * Reduced motion: everything stays still.
 */
const BRICKS = [
  // [file, left%, top%, width%, depth, float delay, intrinsic w, intrinsic h]
  ["brick-1", 4, 20, 13, 1.6, "-1.2s", 152, 132],
  ["brick-3", 80, 6, 12, 2.2, "-3.4s", 182, 233],
  ["brick-2", 9, 66, 6, 0.6, "-2.1s", 75, 109],
  ["brick-4", 88, 52, 6, 0.8, "-4.6s", 77, 90],
] as const;

export function KeyVisual() {
  const stage = useRef<HTMLDivElement>(null);
  const [mountCube, setMountCube] = useState(false);
  const [ready, setReady] = useState(false);
  const [fallbackHidden, setFallbackHidden] = useState(false);
  const handleReady = useCallback(() => setReady(true), []);
  const wakeCube = useCallback(() => setMountCube(true), []);

  // Defer downloading & booting the 3D WebGL cube until initial Hero paint settles
  // and the stage is in view (or immediately when the user interacts with the cube).
  useEffect(() => {
    const el = stage.current;
    if (!el || mountCube) return;

    let idleId = 0;
    let timerId: ReturnType<typeof setTimeout> | null = null;
    const isMobile = matchMedia("(pointer: coarse)").matches || innerWidth < 768;

    const scheduleMount = () => {
      if (idleId || timerId) return;
      const run = () => setMountCube(true);
      const ric = window.requestIdleCallback as ((cb: IdleRequestCallback, opts?: IdleRequestOptions) => number) | undefined;
      if (typeof ric === "function") {
        idleId = ric(run, { timeout: isMobile ? 900 : 350 });
      } else {
        timerId = setTimeout(run, isMobile ? 500 : 180);
      }
    };

    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) {
          io.disconnect();
          scheduleMount();
        }
      },
      { rootMargin: "120px 0px", threshold: 0 },
    );
    io.observe(el);

    return () => {
      io.disconnect();
      if (idleId && typeof window.cancelIdleCallback === "function") window.cancelIdleCallback(idleId);
      if (timerId) clearTimeout(timerId);
    };
  }, [mountCube]);

  useEffect(() => {
    const el = stage.current;
    if (!el || matchMedia("(prefers-reduced-motion: reduce)").matches || !matchMedia("(pointer: fine)").matches) return;

    // Cache parallax layer nodes + numeric depths once; write transform directly (zero CSS var subtree recalc)
    const layers = Array.from(el.querySelectorAll<HTMLElement>("[data-depth]")).map((node) => ({
      node,
      d: Number(node.dataset.depth) || 1,
    }));

    let raf = 0;
    let inView = true;
    let tx = 0, ty = 0, x = 0, y = 0;
    let winW = innerWidth || 1;
    let winH = innerHeight || 1;

    const loop = () => {
      if (!inView) {
        raf = 0;
        return;
      }
      x += (tx - x) * 0.08;
      y += (ty - y) * 0.08;
      for (let i = 0; i < layers.length; i++) {
        const { node, d } = layers[i];
        node.style.transform = `translate3d(${(x * d * -14).toFixed(2)}px, ${(y * d * -10).toFixed(2)}px, 0)`;
      }
      raf = Math.abs(tx - x) + Math.abs(ty - y) > 0.001 ? requestAnimationFrame(loop) : 0;
    };
    const onMove = (e: PointerEvent) => {
      if (!inView) return;
      tx = (e.clientX / winW - 0.5) * 2;
      ty = (e.clientY / winH - 0.5) * 2;
      if (!raf) raf = requestAnimationFrame(loop);
    };
    const onResize = () => {
      winW = innerWidth || 1;
      winH = innerHeight || 1;
    };
    const io = new IntersectionObserver(
      ([entry]) => {
        inView = Boolean(entry?.isIntersecting);
        if (!inView && raf) {
          cancelAnimationFrame(raf);
          raf = 0;
        }
      },
      { threshold: 0 },
    );
    io.observe(el);
    addEventListener("pointermove", onMove, { passive: true });
    addEventListener("resize", onResize, { passive: true });
    return () => {
      io.disconnect();
      removeEventListener("pointermove", onMove);
      removeEventListener("resize", onResize);
      cancelAnimationFrame(raf);
    };
  }, []);

  /* eslint-disable @next/next/no-img-element */
  return (
    <div
      ref={stage}
      onPointerEnter={wakeCube}
      onPointerDown={wakeCube}
      className="kv hero-enter relative aspect-square w-full max-w-[660px] justify-self-center select-none"
      style={{ animationDelay: "0.08s" }}
    >
      {/* halo rays behind the cube */}
      <div aria-hidden data-depth="0.4" className="kv-layer pointer-events-none absolute top-[-16%] left-[-14%] w-[128%]">
        <img
          src={asset("/brand/kv/halo.webp")}
          srcSet={`${asset("/brand/kv/halo-sm.webp")} 640w, ${asset("/brand/kv/halo.webp")} 1200w`}
          sizes="(max-width: 900px) 540px, 845px"
          alt=""
          width={1200}
          height={1122}
          fetchPriority="low"
          decoding="async"
          className="anim w-full opacity-90 [animation:spin_140s_linear_infinite]"
        />
      </div>
      {/* interactive WebGL cube (drag to pivot); official artwork until the first frame renders */}
      <div data-depth="1.2" className="kv-layer absolute top-[-4%] left-[6%] aspect-square w-[88%]">
        {!fallbackHidden && (
          <img
            src={asset("/brand/kv/rubik.webp")}
            srcSet={`${asset("/brand/kv/rubik-sm.webp")} 560w, ${asset("/brand/kv/rubik.webp")} 900w`}
            sizes="(max-width: 900px) 340px, 535px"
            alt=""
            aria-hidden
            width={900}
            height={764}
            fetchPriority="high"
            decoding="async"
            onTransitionEnd={() => ready && setFallbackHidden(true)}
            className={`pointer-events-none absolute top-[10%] left-[4%] w-[92%] transition-opacity duration-500 ${ready ? "opacity-0" : "opacity-100"}`}
          />
        )}
        {mountCube && <CubeScene onReady={handleReady} satellites={false} distance={8.8} />}
      </div>
      {/* hand sits in front of the cube (pointer-transparent, so dragging still reaches the canvas);
          palm under the cube, arm running off to the right like the cover */}
      <img
        src={asset("/brand/kv/hand.webp")}
        srcSet={`${asset("/brand/kv/hand-sm.webp")} 640w, ${asset("/brand/kv/hand.webp")} 1200w`}
        sizes="(max-width: 900px) 495px, 780px"
        alt=""
        aria-hidden
        width={1200}
        height={393}
        decoding="async"
        data-depth="0.7"
        className="kv-layer pointer-events-none absolute top-[64%] left-[2%] w-[118%] max-w-none"
      />
      {BRICKS.map(([f, l, t, w, d, delay, iw, ih]) => (
        <div key={f} aria-hidden data-depth={d} className="kv-layer pointer-events-none absolute" style={{ left: `${l}%`, top: `${t}%`, width: `${w}%` }}>
          <img
            src={asset(`/brand/kv/${f}.webp`)}
            alt=""
            width={iw}
            height={ih}
            fetchPriority="low"
            decoding="async"
            className="anim w-full [animation:kv-float_6s_ease-in-out_infinite]"
            style={{ animationDelay: delay }}
          />
        </div>
      ))}
    </div>
  );
}
