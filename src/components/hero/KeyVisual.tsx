"use client";

import { useEffect, useRef } from "react";
import { asset } from "@/lib/asset";

/**
 * Hero key visual built from the official identity-kit layers:
 * halo rays → Rubik cube → hand, plus four floating "bricks".
 * Each layer drifts by its own depth on pointer move (compositor-only transforms),
 * and the cube gently bobs. Reduced motion: everything stays still.
 */
const BRICKS = [
  // [file, left%, top%, width%, depth, float delay]
  ["brick-1", 4, 20, 13, 1.6, "-1.2s"],
  ["brick-3", 80, 6, 12, 2.2, "-3.4s"],
  ["brick-2", 9, 66, 6, 0.6, "-2.1s"],
  ["brick-4", 88, 52, 6, 0.8, "-4.6s"],
] as const;

export function KeyVisual() {
  const stage = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = stage.current;
    if (!el || matchMedia("(prefers-reduced-motion: reduce)").matches || !matchMedia("(pointer: fine)").matches) return;
    let raf = 0;
    let tx = 0, ty = 0, x = 0, y = 0;
    const loop = () => {
      x += (tx - x) * 0.08;
      y += (ty - y) * 0.08;
      el.style.setProperty("--px", x.toFixed(4));
      el.style.setProperty("--py", y.toFixed(4));
      raf = Math.abs(tx - x) + Math.abs(ty - y) > 0.001 ? requestAnimationFrame(loop) : 0;
    };
    const onMove = (e: PointerEvent) => {
      tx = (e.clientX / innerWidth - 0.5) * 2;
      ty = (e.clientY / innerHeight - 0.5) * 2;
      if (!raf) raf = requestAnimationFrame(loop);
    };
    addEventListener("pointermove", onMove, { passive: true });
    return () => {
      removeEventListener("pointermove", onMove);
      cancelAnimationFrame(raf);
    };
  }, []);

  /* eslint-disable @next/next/no-img-element */
  return (
    <div ref={stage} aria-hidden className="kv hero-enter relative aspect-square w-full max-w-[660px] justify-self-center select-none" style={{ animationDelay: "0.08s" }}>
      {/* halo rays behind the cube */}
      <div className="kv-layer absolute top-[-16%] left-[-14%] w-[128%] [--d:0.4]">
        <img src={asset("/brand/kv/halo.webp")} alt="" width={1200} height={1122} decoding="async" className="anim w-full opacity-90 [animation:spin_140s_linear_infinite]" />
      </div>
      {/* hand: palm under the cube, arm running off to the right like the cover */}
      <img src={asset("/brand/kv/hand.webp")} alt="" width={1200} height={393} decoding="async" className="kv-layer absolute top-[64%] left-[2%] w-[118%] max-w-none [--d:0.7]" />
      {/* cube */}
      <div className="kv-layer absolute top-[8%] left-[15%] w-[70%] [--d:1.2]">
        <img src={asset("/brand/kv/rubik.webp")} alt="" width={900} height={764} fetchPriority="high" decoding="async" className="anim w-full [animation:kv-float_7s_ease-in-out_infinite] drop-shadow-[0_30px_60px_rgba(252,47,77,0.35)]" />
      </div>
      {BRICKS.map(([f, l, t, w, d, delay]) => (
        <div key={f} className="kv-layer absolute" style={{ left: `${l}%`, top: `${t}%`, width: `${w}%`, ["--d" as string]: d }}>
          <img src={asset(`/brand/kv/${f}.webp`)} alt="" decoding="async" className="anim w-full [animation:kv-float_6s_ease-in-out_infinite]" style={{ animationDelay: delay }} />
        </div>
      ))}
    </div>
  );
}
