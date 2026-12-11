"use client";

import { useSyncExternalStore } from "react";
import { timeline } from "@/content/site";

/** Today's date in Vietnam (GMT+7) as YYYY-MM-DD. */
function todayVN() {
  const d = new Date(Date.now() + 7 * 3600 * 1000);
  return d.toISOString().slice(0, 10);
}

const noop = () => () => {};

export function Timeline() {
  // client-only value (static HTML has no "now"); null during SSR/hydration
  const today = useSyncExternalStore(noop, todayVN, () => null);

  return (
    <ol className="relative mt-10 grid gap-0 pl-0" data-timeline>
      {/* track + scroll-scrubbed progress */}
      <span aria-hidden className="absolute top-2 bottom-2 left-[11px] w-[2px] rounded bg-white/10 md:left-[251px]" />
      <span aria-hidden data-timeline-bar className="absolute top-2 bottom-2 left-[11px] w-[2px] origin-top rounded md:left-[251px]" style={{ background: "linear-gradient(180deg,#ffc63a,#ff8a3d,#ff2e3b)" }} />
      {timeline.map((s) => {
        const now = today !== null && today >= s.start && today < s.end;
        return (
          <li key={s.stage} data-step className={`group relative grid gap-1 py-5 pl-10 md:grid-cols-[220px_1fr] md:gap-16 md:pl-0 ${now ? "is-now" : ""}`}>
            <span
              aria-hidden
              className={`absolute top-[26px] left-[3px] h-[18px] w-[18px] rounded-full border-[3px] transition-all duration-500 md:left-[243px] ${
                now ? "border-coral bg-coral shadow-[0_0_0_6px_rgba(255,46,59,.25),0_0_24px_rgba(255,46,59,.8)]" : "border-sky bg-[var(--night)] group-[.is-lit]:border-peach group-[.is-lit]:shadow-[0_0_16px_rgba(255,179,122,.7)]"
              }`}
            />
            <time className="font-display text-[clamp(18px,1.8vw,22px)] font-bold text-white md:text-right">{s.date}</time>
            <div>
              <b className="flex flex-wrap items-center gap-2 font-display text-[18px] font-semibold text-white">
                {s.stage}
                {now && <span className="rounded-full bg-coral px-2.5 py-0.5 text-[12px] font-bold tracking-wide text-white uppercase">Now</span>}
              </b>
              <p className="mt-1 text-mist">{s.text}</p>
            </div>
          </li>
        );
      })}
    </ol>
  );
}
