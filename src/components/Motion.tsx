"use client";

import dynamic from "next/dynamic";

const MotionEngine = dynamic(() => import("./MotionEngine"), { ssr: false });

/** Lazily loads GSAP, ScrollTrigger, SplitText and Lenis so initial Hero paint and hydration stay light. */
export function Motion() {
  return <MotionEngine />;
}
