"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { hallOfFame } from "@/content/site";
import { asset } from "@/lib/asset";
import { Play } from "../Icons";

const MEDAL: Record<string, [string, string]> = {
  gold: ["medal-gold", "1"],
  silver: ["medal-silver", "2"],
  bronze: ["medal-bronze", "3"],
};

export function HallOfFame() {
  const [year, setYear] = useState(hallOfFame[0].year);
  const [lightbox, setLightbox] = useState<number | null>(null);
  const panel = useRef<HTMLDivElement>(null);
  const mounted = useRef(false);
  const data = hallOfFame.find((y) => y.year === year)!;

  // cross-fade the panel when switching year (skip initial mount while offscreen)
  useEffect(() => {
    if (!mounted.current) {
      mounted.current = true;
      return;
    }
    const el = panel.current;
    if (!el || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    el.animate(
      [
        { opacity: 0, transform: "translateY(32px)" },
        { opacity: 1, transform: "none" },
      ],
      { duration: 600, easing: "cubic-bezier(.215,.61,.355,1)" } // ≈ power3.out, matches Motion.tsx,
    );
  }, [year]);

  const onTabKey = (e: React.KeyboardEvent, i: number) => {
    const n = hallOfFame.length;
    const next = e.key === "ArrowRight" ? (i + 1) % n : e.key === "ArrowLeft" ? (i - 1 + n) % n : -1;
    if (next < 0) return;
    e.preventDefault();
    setYear(hallOfFame[next].year);
    (document.getElementById(`hof-tab-${hallOfFame[next].year}`) as HTMLButtonElement | null)?.focus();
  };

  return (
    <section
      id="hall-of-fame"
      className="band relative isolate overflow-hidden text-white"
      aria-labelledby="hof-title"
      style={{
        background:
          "radial-gradient(ellipse 70% 60% at 50% 0%, rgba(252,182,79,.2), transparent 70%), radial-gradient(ellipse 50% 40% at 85% 100%, rgba(252,47,77,.16), transparent 70%), var(--night)",
      }}
    >
      {/* spotlight beams */}
      <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 h-[70%] opacity-60" style={{ background: "conic-gradient(from 180deg at 50% -10%, transparent 160deg, rgba(255,228,171,.12) 172deg, transparent 180deg, rgba(255,228,171,.1) 188deg, transparent 200deg)" }} />

      <div className="wrap relative">
        <span aria-hidden className="hollow-year pointer-events-none absolute -top-6 right-[-1vw] max-sm:opacity-40 font-display text-[clamp(110px,19vw,250px)] leading-none font-extrabold tracking-[-0.04em] select-none" data-parallax="0.12">
          {year}
        </span>

        <div className="relative">
          <p className="mb-3 font-display text-[15px] font-bold tracking-[0.2em] text-hof uppercase" data-reveal="up">
            ★ Past champions
          </p>
          <h2 id="hof-title" className="hof-title font-display text-[clamp(44px,6.4vw,78px)] font-extrabold" data-reveal="split">
            Hall of Fame
          </h2>
          <p className="lead mt-4 max-w-[46ch]" data-reveal="up">
            Meet the teams who turned an idea into a winning pitch, and see what Finals Day looks like.
          </p>
        </div>

        <div role="tablist" aria-label="Competition year" className="mt-8 flex flex-wrap gap-2" data-reveal="up">
          {hallOfFame.map((y, i) => {
            const sel = y.year === year;
            return (
              <button
                key={y.year}
                id={`hof-tab-${y.year}`}
                role="tab"
                type="button"
                aria-selected={sel}
                aria-controls="hof-panel"
                tabIndex={sel ? 0 : -1}
                onClick={() => setYear(y.year)}
                onKeyDown={(e) => onTabKey(e, i)}
                className={`min-h-11 rounded-full border-2 px-6 font-display text-[16px] font-semibold transition-all duration-300 ${
                  sel ? "border-hof bg-hof text-[#141552] shadow-[0_0_22px_rgba(252,182,79,.55)]" : "border-[rgba(252,182,79,.55)] text-hof hover:border-hof"
                }`}
              >
                {y.year}
              </button>
            );
          })}
        </div>

        <div id="hof-panel" role="tabpanel" aria-labelledby={`hof-tab-${year}`} ref={panel} className="mt-8" data-reveal="up">
          <div className="grid gap-6 tab:grid-cols-2">
            <a
              href={data.video.url}
              target="_blank"
              rel="noopener"
              className="group relative flex aspect-video flex-col justify-end overflow-hidden rounded-[22px] border-2 border-[rgba(252,182,79,.6)] p-4 no-underline shadow-[0_0_40px_rgba(252,182,79,.18)] sm:p-6"
              style={{ background: "linear-gradient(135deg,#140f4a 0%,#1442d1 62%,#f47d29 130%)" }}
            >
              {data.video.thumbnail && (
                <>
                  <Image src={asset(data.video.thumbnail)} alt="" fill className="object-cover" />
                  <span aria-hidden className="absolute inset-0 bg-linear-to-t from-[#080821] via-[#080821]/15 to-transparent" />
                </>
              )}
              <div className={data.video.thumbnail ? "relative flex items-center gap-3 sm:gap-4" : "flex grow flex-col"}>
                <span className={`${data.video.thumbnail ? "h-11 w-11 sm:h-14 sm:w-14" : "m-auto h-14 w-14 sm:h-[76px] sm:w-[76px]"} grid shrink-0 place-items-center rounded-full bg-hof text-[#141552] shadow-[0_0_30px_rgba(252,182,79,.7)] transition-transform duration-300 group-hover:scale-110`}>
                  <Play className="ml-1 h-6 w-6 sm:h-8 sm:w-8" />
                </span>
                <div>
                  <b className="block font-display text-base font-bold text-[#ffe4ab] sm:text-[22px]">{data.video.title}</b>
                  <span className="block text-sm text-mist sm:text-base">{data.video.caption}</span>
                </div>
              </div>
            </a>

            <ul className="grid gap-3 tab:grid-rows-3">
              {data.winners.map((w) => {
                const [cls, label] = MEDAL[w.medal];
                return (
                  <li
                    key={w.place}
                    className="grid grid-cols-[52px_1fr] items-center gap-4 rounded-2xl border border-[rgba(252,182,79,.35)] bg-white/[.03] px-4 py-3.5 transition-[border-color,box-shadow,transform] duration-300 hover:-translate-y-0.5 hover:border-hof hover:shadow-[0_0_26px_rgba(252,182,79,.35)]"
                  >
                    {w.photo ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={asset(w.photo)} alt={`${w.team} team photo`} className={`h-[52px] w-[52px] rounded-full object-cover ring-2 ring-white/50`} loading="lazy" />
                    ) : (
                      <span className={`${cls} grid h-[52px] w-[52px] place-items-center rounded-full border-2 border-white/50 font-display text-[19px] font-extrabold text-[#141552]`} aria-hidden>
                        {label}
                      </span>
                    )}
                    <div>
                      <em className="block text-[14px] text-hof not-italic">
                        {year} · {w.place}
                      </em>
                      <b className="font-display text-[18px] font-bold text-white">{w.team}</b>
                      <div className="text-[14px] text-muted">
                        {w.school} · {w.project}
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          </div>

          {data.photos.length > 0 && (
            <div className="mt-6 grid grid-cols-2 gap-3 md:grid-cols-4">
              {data.photos.map((ph, i) => ph ? (
                <button key={ph.src} type="button" onClick={() => setLightbox(i)} className="group relative aspect-[4/3] overflow-hidden rounded-xl border border-[rgba(252,182,79,.4)]" aria-label={`View larger: ${ph.alt}`}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={asset(ph.src)} alt={ph.alt} loading="lazy" className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105" />
                </button>
              ) : (
                <div
                  key={i}
                  className="grid aspect-[4/3] place-items-center rounded-xl border border-dashed border-hof/40 p-2 text-center text-sm text-[#ffe4ab]"
                  style={{ background: "repeating-linear-gradient(135deg, transparent 0 12px, rgba(252,182,79,.05) 12px 24px)" }}
                >
                  Finals Day {year} photo
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {lightbox !== null && data.photos[lightbox] && (
        <div className="fixed inset-0 z-[60] grid place-items-center bg-[rgba(13,10,48,.88)] p-4 backdrop-blur-md" role="dialog" aria-modal="true" aria-label="Photo viewer" onClick={() => setLightbox(null)}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={asset(data.photos[lightbox].src)} alt={data.photos[lightbox].alt} className="max-h-[86vh] max-w-full rounded-2xl" />
          <button type="button" className="absolute top-4 right-4 grid h-11 w-11 place-items-center rounded-full bg-white/10 text-2xl" aria-label="Close photo" autoFocus>
            ×
          </button>
        </div>
      )}
    </section>
  );
}
