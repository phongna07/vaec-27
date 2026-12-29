"use client";

import { useEffect, useRef, useState } from "react";
import { dates } from "@/content/site";

type Parts = { d: number; h: number; m: number; s: number; closed: boolean };

const EARLY_BIRD_MS = Date.parse(dates.earlyBird);

function compute(now: number): Parts {
  const t = Math.max(0, Math.floor((EARLY_BIRD_MS - now) / 1000));
  return { d: Math.floor(t / 86400), h: Math.floor((t % 86400) / 3600), m: Math.floor((t % 3600) / 60), s: t % 60, closed: now > EARLY_BIRD_MS };
}

const pad = (n: number) => String(n).padStart(2, "0");

/** Counts to the early bird deadline, then shows the month of the Finals (no exact day). Renders "--" on the server to avoid hydration drift. */
export function Countdown() {
  const [p, setP] = useState<Parts | null>(null);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    let id: ReturnType<typeof setInterval> | null = null;
    let inView = true;

    const tick = () => setP(compute(Date.now()));
    const sync = () => {
      if (inView && !document.hidden) {
        tick();
        if (!id) id = setInterval(tick, 1000);
      } else if (id) {
        clearInterval(id);
        id = null;
      }
    };

    const io = new IntersectionObserver(
      ([entry]) => {
        inView = entry.isIntersecting;
        sync();
      },
      { threshold: 0 },
    );
    if (el) io.observe(el);
    document.addEventListener("visibilitychange", sync);
    sync();

    return () => {
      if (id) clearInterval(id);
      io.disconnect();
      document.removeEventListener("visibilitychange", sync);
    };
  }, []);

  const tiles: [string, string][] = [
    [p ? String(p.d) : "--", "days"],
    [p ? pad(p.h) : "--", "hours"],
    [p ? pad(p.m) : "--", "minutes"],
    [p ? pad(p.s) : "--", "seconds"],
  ];

  return (
    <div ref={ref} className="hero-enter glass edge w-full max-w-[520px] p-4 sm:p-5" style={{ animationDelay: "0.38s" }}>
      <div className="mb-3 flex items-center justify-between gap-3">
        <p className="flex items-center gap-2 font-display text-[15px] font-semibold text-white">
          <span className="relative flex h-2.5 w-2.5">
            <span className="anim absolute inline-flex h-full w-full animate-ping rounded-full bg-coral opacity-75" />
            <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-coral" />
          </span>
          {p?.closed ? "Finals at VinUniversity" : "Early bird closes in"}
        </p>
      </div>
      {p?.closed ? (
        <p className="rounded-xl bg-white px-4 py-5 text-center font-display text-[clamp(26px,3vw,36px)] leading-none font-extrabold text-indigo-900">{dates.finalsLabel}</p>
      ) : (
        <>
          <div className="grid grid-cols-4 gap-2" role="timer" aria-live="off">
            {tiles.map(([v, l]) => (
              <div key={l} className="rounded-xl bg-white px-1 pt-4 pb-3 text-center text-indigo-900 shadow-[0_8px_24px_-12px_rgba(252,182,79,0.8)] [contain:layout_style]">
                <b key={v} className="block font-display text-[clamp(26px,3vw,36px)] leading-none font-extrabold tabular-nums [animation:tick_.45s_cubic-bezier(.2,.8,.2,1)]">
                  {v}
                </b>
                <span className="mt-1.5 block text-[12px] font-medium text-[#55598f]">{l}</span>
              </div>
            ))}
          </div>
          <p className="mt-3 text-[13px] text-mist">Early bird deadline: {dates.earlyBirdLabel} (GMT+7)</p>
        </>
      )}
    </div>
  );
}
