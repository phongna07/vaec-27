"use client";

import { useEffect, useRef, useState } from "react";
import { hallOfFame, links } from "@/content/site";
import { asset } from "@/lib/asset";
import { External, Play } from "../Icons";

const MEDAL: Record<string, [string, string]> = {
  gold: ["medal-gold", "1"],
  silver: ["medal-silver", "2"],
  bronze: ["medal-bronze", "3"],
  rose: ["medal-rose", "♥"],
};

export function HallOfFame() {
  const [year, setYear] = useState(hallOfFame[0].year);
  const [playing, setPlaying] = useState<string | null>(null);
  const [lightbox, setLightbox] = useState<number | null>(null);
  const panel = useRef<HTMLDivElement>(null);
  const data = hallOfFame.find((y) => y.year === year)!;

  // cross-fade the panel when switching year
  useEffect(() => {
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
      className="band relative isolate overflow-hidden text-[#f3ead2]"
      aria-labelledby="hof-title"
      style={{
        background:
          "radial-gradient(ellipse 70% 60% at 50% 0%, rgba(246,196,69,.22), transparent 70%), radial-gradient(ellipse 50% 40% at 85% 100%, rgba(229,35,47,.18), transparent 70%), #070d24",
      }}
    >
      {/* spotlight beams */}
      <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 h-[70%] opacity-60" style={{ background: "conic-gradient(from 180deg at 50% -10%, transparent 160deg, rgba(255,224,138,.12) 172deg, transparent 180deg, rgba(255,224,138,.1) 188deg, transparent 200deg)" }} />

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
          <p className="lead mt-4 max-w-[46ch] !text-[#d9cfb3]" data-reveal="up">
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
                  sel ? "border-hof bg-hof text-[#1a1205] shadow-[0_0_22px_rgba(246,196,69,.55)]" : "border-[rgba(246,196,69,.55)] text-hof hover:border-hof"
                }`}
              >
                {y.year}
              </button>
            );
          })}
        </div>

        <div id="hof-panel" role="tabpanel" aria-labelledby={`hof-tab-${year}`} ref={panel} className="mt-8" data-reveal="up">
          <div className="grid items-center gap-6 tab:grid-cols-2">
            {/* recap video — iframe loads only after click */}
            <div className="relative aspect-video overflow-hidden rounded-[22px] border-2 border-[rgba(246,196,69,.6)] shadow-[0_0_40px_rgba(246,196,69,.18)]">
              {playing === year && data.video.youtubeId ? (
                <iframe
                  className="absolute inset-0 h-full w-full"
                  src={`https://www.youtube-nocookie.com/embed/${data.video.youtubeId}?autoplay=1&rel=0`}
                  title={data.video.title}
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                />
              ) : (
                <a
                  href={data.video.youtubeId ? `https://www.youtube.com/watch?v=${data.video.youtubeId}` : links.youtube}
                  target="_blank"
                  rel="noopener"
                  onClick={(e) => {
                    if (data.video.youtubeId) {
                      e.preventDefault();
                      setPlaying(year);
                    }
                  }}
                  className="group absolute inset-0 flex flex-col justify-end p-6 no-underline"
                  style={{
                    background: data.video.youtubeId
                      ? `linear-gradient(0deg, rgba(7,13,36,.85), transparent 60%), url(https://i.ytimg.com/vi/${data.video.youtubeId}/hqdefault.jpg) center/cover`
                      : "linear-gradient(135deg,#140f02,#3a2a07 55%,#0b2a7a)",
                  }}
                  aria-label={`Play ${data.video.title}`}
                >
                  <span className="absolute top-[40%] left-1/2 grid h-14 w-14 -translate-x-1/2 -translate-y-1/2 place-items-center sm:h-[76px] sm:w-[76px] rounded-full bg-hof text-[#1a1205] shadow-[0_0_30px_rgba(246,196,69,.7)] transition-transform duration-300 group-hover:scale-110">
                    <Play className="ml-1 h-8 w-8" />
                  </span>
                  <b className="relative font-display text-[18px] font-bold text-[#ffe08a] sm:text-[22px]">{data.video.title}</b>
                  <span className="relative text-[14px] text-[#e8dcc0] sm:text-base">{data.video.caption}</span>
                </a>
              )}
            </div>

            <ul className="grid gap-3">
              {data.winners.map((w) => {
                const [cls, label] = MEDAL[w.medal];
                return (
                  <li
                    key={w.place}
                    className="grid grid-cols-[52px_1fr] items-center gap-4 rounded-2xl border border-[rgba(246,196,69,.35)] bg-white/[.03] px-4 py-3 transition-[border-color,box-shadow,transform] duration-300 hover:-translate-y-0.5 hover:border-hof hover:shadow-[0_0_26px_rgba(246,196,69,.35)]"
                  >
                    {w.photo ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={asset(w.photo)} alt={`${w.team} team photo`} className={`h-[52px] w-[52px] rounded-full object-cover ring-2 ring-white/50`} loading="lazy" />
                    ) : (
                      <span className={`${cls} grid h-[52px] w-[52px] place-items-center rounded-full border-2 border-white/50 font-display text-[19px] font-extrabold text-[#1a1205]`} aria-hidden>
                        {label}
                      </span>
                    )}
                    <div>
                      <em className="block text-[14px] text-hof not-italic">
                        {year} · {w.place}
                      </em>
                      <b className="font-display text-[18px] font-bold text-white">{w.team}</b>
                      <div className="text-[14px] text-[#bfb59a]">
                        {w.school} · {w.project}
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          </div>

          <p className="mt-6 text-[15px] text-[#e8d9a8]">{data.facts}</p>

          <div className="mt-6 grid grid-cols-2 gap-3 md:grid-cols-4">
            {(data.photos.length ? data.photos : Array.from({ length: 4 }, () => null)).map((ph, i) =>
              ph ? (
                <button key={ph.src} type="button" onClick={() => setLightbox(i)} className="group relative aspect-[4/3] overflow-hidden rounded-xl border border-[rgba(246,196,69,.4)]" aria-label={`View larger: ${ph.alt}`}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={asset(ph.src)} alt={ph.alt} loading="lazy" className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105" />
                </button>
              ) : (
                <div key={i} className="grid aspect-[4/3] place-items-center rounded-xl border border-dashed border-[rgba(246,196,69,.4)] text-[13px] text-[#bfb59a]" style={{ background: "repeating-linear-gradient(135deg,rgba(246,196,69,.06) 0 10px,transparent 10px 20px)" }}>
                  Finals Day {year} photo
                </div>
              ),
            )}
          </div>
        </div>

        <div className="mt-8" data-reveal="up">
          <a className="btn btn-gold" href={links.youtube} target="_blank" rel="noopener">
            Watch more on YouTube <External />
          </a>
        </div>
      </div>

      {lightbox !== null && data.photos[lightbox] && (
        <div className="fixed inset-0 z-[60] grid place-items-center bg-[rgba(7,6,42,.88)] p-4 backdrop-blur-md" role="dialog" aria-modal="true" aria-label="Photo viewer" onClick={() => setLightbox(null)}>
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
