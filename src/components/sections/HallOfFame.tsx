"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { hallOfFame, type Photo } from "@/content/site";
import { asset } from "@/lib/asset";
import { Play } from "../Icons";

const MEDAL: Record<string, [string, string]> = {
  gold: ["medal-gold", "1"],
  silver: ["medal-silver", "2"],
  bronze: ["medal-bronze", "3"],
};

function PhotoButton({ photo, sizes, className = "", onOpen, children }: { photo: Photo; sizes: string; className?: string; onOpen: (p: Photo) => void; children?: React.ReactNode }) {
  return (
    <button type="button" onClick={() => onOpen(photo)} className={`group relative block w-full cursor-zoom-in overflow-hidden ${className}`} aria-label={`View larger: ${photo.alt}`}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={asset(`${photo.src}-sm.webp`)}
        srcSet={`${asset(`${photo.src}-sm.webp`)} 720w, ${asset(`${photo.src}.webp`)} 1440w`}
        sizes={sizes}
        alt={photo.alt}
        width={1440}
        height={960}
        loading="lazy"
        decoding="async"
        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
      />
      {children}
    </button>
  );
}

export function HallOfFame() {
  const { year, video, groupPhoto, winners } = hallOfFame;
  const [lightbox, setLightbox] = useState<Photo | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);

  // native modal: sits in the top layer, closes on Esc and returns focus to the photo
  useEffect(() => {
    if (lightbox) dialog.current?.showModal();
  }, [lightbox]);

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

        <div className="relative mt-8 grid gap-6 tab:grid-cols-2" data-reveal="up">
          <a
            href={video.url}
            target="_blank"
            rel="noopener"
            className="group relative flex aspect-video flex-col justify-end overflow-hidden rounded-[22px] border-2 border-[rgba(252,182,79,.6)] p-4 no-underline shadow-[0_0_40px_rgba(252,182,79,.18)] sm:p-6"
          >
            <Image src={asset(video.thumbnail)} alt="" fill className="object-cover" />
            <span aria-hidden className="absolute inset-0 bg-linear-to-t from-[#080821] via-[#080821]/15 to-transparent" />
            <div className="relative flex items-center gap-3 sm:gap-4">
              <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-hof text-[#141552] shadow-[0_0_30px_rgba(252,182,79,.7)] transition-transform duration-300 group-hover:scale-110 sm:h-14 sm:w-14">
                <Play className="ml-1 h-6 w-6 sm:h-8 sm:w-8" />
              </span>
              <div>
                <b className="block font-display text-base font-bold text-[#ffe4ab] sm:text-[22px]">{video.title}</b>
                <span className="block text-sm text-mist sm:text-base">{video.caption}</span>
              </div>
            </div>
          </a>

          <PhotoButton photo={groupPhoto} sizes="(max-width: 900px) 90vw, 600px" onOpen={setLightbox} className="aspect-video rounded-[22px] border-2 border-[rgba(252,182,79,.35)]">
            <span aria-hidden className="absolute inset-x-0 bottom-0 bg-linear-to-t from-[#080821] to-transparent px-4 pt-12 pb-4 text-left text-sm font-semibold text-white sm:px-6 sm:pb-5 sm:text-base">
              {groupPhoto.caption}
            </span>
          </PhotoButton>
        </div>

        <ul className="relative mt-6 grid gap-6 md:grid-cols-3" data-reveal="blocks">
          {winners.map((w) => {
            const [cls, label] = MEDAL[w.medal];
            return (
              <li key={w.place} className="overflow-hidden rounded-[22px] border border-[rgba(252,182,79,.35)] bg-white/[.03] transition-[border-color,box-shadow] duration-300 hover:border-hof hover:shadow-[0_0_26px_rgba(252,182,79,.35)]">
                <PhotoButton photo={w.photo} sizes="(max-width: 768px) 90vw, 400px" onOpen={setLightbox} className="aspect-[3/2]" />
                <div className="p-5 lg:p-6">
                  <div className="flex items-center gap-3">
                    <span className={`${cls} grid h-11 w-11 shrink-0 place-items-center rounded-full border-2 border-white/50 font-display text-[17px] font-extrabold text-[#141552]`} aria-hidden>
                      {label}
                    </span>
                    <div>
                      <em className="block text-[14px] text-hof not-italic">
                        {year} · {w.place}
                      </em>
                      <h3 className="font-display text-[20px] leading-tight font-bold text-white">{w.team}</h3>
                    </div>
                  </div>
                  <p className="mt-3 text-[14px] text-muted">{w.school}</p>
                  <p className="mt-4 border-t border-[rgba(252,182,79,.2)] pt-4 text-[15px] leading-relaxed text-mist">
                    <b className="mb-1 block font-display text-[17px] text-[#ffe4ab]">{w.project}</b>
                    {w.text}
                  </p>
                </div>
              </li>
            );
          })}
        </ul>
      </div>

      <dialog
        ref={dialog}
        aria-label="Photo viewer"
        data-lenis-prevent
        onClose={() => setLightbox(null)}
        onClick={() => dialog.current?.close()}
        className="m-0 h-dvh max-h-none w-screen max-w-none place-items-center bg-[rgba(13,10,48,.88)] p-4 backdrop-blur-md open:grid"
      >
        {lightbox && (
          <>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={asset(`${lightbox.src}.webp`)} alt={lightbox.alt} width={1440} height={960} className="h-auto max-h-[86vh] w-auto max-w-full rounded-2xl" />
            <button type="button" className="absolute top-4 right-4 grid h-11 w-11 place-items-center rounded-full bg-white/10 text-2xl text-white" aria-label="Close photo">
              ×
            </button>
          </>
        )}
      </dialog>
    </section>
  );
}
