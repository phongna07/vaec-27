"use client";

import dynamic from "next/dynamic";
import { CubeMark } from "../CubeMark";

const CubeScene = dynamic(() => import("./CubeScene"), {
  ssr: false,
  loading: () => (
    <div className="absolute inset-0 grid place-items-center">
      <CubeMark className="anim h-40 w-40 animate-pulse opacity-80 blur-[1px]" />
    </div>
  ),
});

/** Hero stage: warm bloom + light rays behind the WebGL cube. */
export function HeroCube() {
  return (
    <div className="relative aspect-square w-full max-w-[640px] justify-self-center select-none" data-reveal="scale" data-delay="0.15">
      {/* bloom */}
      <div
        aria-hidden
        className="anim absolute inset-[-6%] rounded-full opacity-90 blur-[50px]"
        style={{
          background:
            "radial-gradient(18% 18% at 66% 30%, rgba(255,255,255,0.95), transparent 70%), radial-gradient(circle, rgba(255,214,170,0.7) 0%, rgba(255,140,90,0.45) 30%, rgba(45,91,255,0.55) 52%, rgba(28,216,255,0.18) 64%, transparent 72%)",
          animation: "bloom 6s ease-in-out infinite",
        }}
      />
      {/* rays */}
      <div
        aria-hidden
        className="anim absolute inset-[-10%] opacity-50 mix-blend-screen"
        style={{
          background:
            "repeating-conic-gradient(from 0deg at 50% 50%, rgba(182,178,255,0.0) 0deg 9deg, rgba(182,178,255,0.18) 10deg 11deg, rgba(182,178,255,0) 12deg 22deg)",
          maskImage: "radial-gradient(circle, #000 18%, transparent 62%)",
          WebkitMaskImage: "radial-gradient(circle, #000 18%, transparent 62%)",
          animation: "spin 80s linear infinite",
        }}
      />
      <CubeScene />
      <p className="pointer-events-none absolute bottom-[4%] left-1/2 -translate-x-1/2 rounded-full border border-white/15 bg-white/5 px-3 py-1 text-[12px] font-medium tracking-wide text-lavender backdrop-blur-md">
        Drag to pivot
      </p>
    </div>
  );
}
