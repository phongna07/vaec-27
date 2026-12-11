"use client";

import dynamic from "next/dynamic";
import { useCallback, useState } from "react";
import { CubeMark } from "../CubeMark";

const CubeScene = dynamic(() => import("./CubeScene"), {
  ssr: false,
});

/** Hero stage: warm bloom + light rays behind the WebGL cube. */
export function HeroCube() {
  const [ready, setReady] = useState(false);
  const handleReady = useCallback(() => setReady(true), []);

  return (
    <div
      className="hero-enter relative aspect-square w-full max-w-[640px] justify-self-center select-none"
      style={{ animationDelay: "0.08s" }}
    >
      {/* soft radial bloom — natively smooth gradient stops, zero filter:blur(50px) cost */}
      <div
        aria-hidden
        className="anim pointer-events-none absolute inset-[-14%] rounded-full will-change-[transform,opacity]"
        style={{
          background:
            "radial-gradient(24% 24% at 64% 32%, rgba(255,255,255,0.65) 0%, rgba(255,235,205,0.28) 45%, transparent 100%), radial-gradient(circle, rgba(255,214,170,0.58) 0%, rgba(255,140,90,0.34) 26%, rgba(45,91,255,0.42) 48%, rgba(28,216,255,0.14) 62%, transparent 74%)",
          animation: "bloom 6s ease-in-out infinite",
        }}
      />
      {/* light rays — pure compositor rotation, no mix-blend-screen backdrop readback */}
      <div
        aria-hidden
        className="anim pointer-events-none absolute inset-[-10%] opacity-55 will-change-transform"
        style={{
          background:
            "repeating-conic-gradient(from 0deg at 50% 50%, rgba(182,178,255,0) 0deg 9deg, rgba(182,178,255,0.22) 10deg 11deg, rgba(182,178,255,0) 12deg 22deg)",
          maskImage: "radial-gradient(circle, #000 18%, transparent 62%)",
          WebkitMaskImage: "radial-gradient(circle, #000 18%, transparent 62%)",
          animation: "spin 80s linear infinite",
        }}
      />
      {/* instant placeholder that cross-fades cleanly once WebGL renders its first frame */}
      <div
        aria-hidden={ready}
        className={`pointer-events-none absolute inset-0 grid place-items-center transition-opacity duration-500 ${
          ready ? "opacity-0" : "opacity-100"
        }`}
      >
        <CubeMark className="anim h-40 w-40 opacity-85" />
      </div>
      <CubeScene onReady={handleReady} />
      <p className="pointer-events-none absolute bottom-[4%] left-1/2 -translate-x-1/2 rounded-full border border-white/15 bg-[rgba(11,9,56,0.72)] px-3 py-1 text-[12px] font-medium tracking-wide text-lavender">
        Drag to pivot
      </p>
    </div>
  );
}
