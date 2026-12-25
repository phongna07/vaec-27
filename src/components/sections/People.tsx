"use client";

import { useEffect, useRef, useState } from "react";
import { links, people, type Person } from "@/content/site";
import { asset } from "@/lib/asset";
import { Ribbon } from "../Decor";
import { External } from "../Icons";

function Avatar({ p, size = 96 }: { p: Person; size?: number }) {
  if (p.photo)
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={asset(p.photo)} alt={p.name ?? ""} width={size} height={size} loading="lazy" className="rounded-full object-cover ring-2 ring-white/30" style={{ width: size, height: size }} />;
  if (p.initials)
    return (
      <span className="grid place-items-center rounded-full font-display font-extrabold text-white ring-2 ring-white/20" style={{ width: size, height: size, fontSize: size * 0.32, background: "linear-gradient(140deg,#f47d29,#da3a41 60%,#5865f2)" }}>
        {p.initials}
      </span>
    );
  return (
    <span className="grid place-items-center rounded-full border-2 border-dashed border-[var(--line-strong)] font-display font-bold text-muted" style={{ width: size, height: size, fontSize: size * 0.3 }}>
      ?
    </span>
  );
}

function Card({ p, kind, onOpen, wide }: { p: Person; kind: string; onOpen: (p: Person, kind: string, el: HTMLButtonElement) => void; wide?: boolean }) {
  return (
    <button
      type="button"
      onClick={(e) => onOpen(p, kind, e.currentTarget)}
      className={`glass group relative w-full cursor-pointer px-3 py-5 text-inherit sm:p-6 transition-[transform,border-color,box-shadow] duration-300 hover:z-10 hover:-translate-y-1 hover:border-[rgba(188,193,251,.5)] hover:shadow-[0_24px_60px_-24px_rgba(20,66,209,.7)] focus-visible:-translate-y-1 ${
        wide ? "grid grid-cols-[auto_1fr] items-center gap-4 px-5 text-left sm:gap-5" : "flex flex-col items-center text-center"
      }`}
    >
      <Avatar p={p} />
      <div className={wide ? "" : "mt-4"}>
        <b className="block font-display text-[16px] font-bold text-white sm:text-[18px]">{p.name ?? "To be announced"}</b>
        <span className="mt-1 block text-[13px] text-mist sm:text-[14px]">{p.title}</span>
        <span className="mt-2 inline-flex items-center gap-1 text-[13px] font-semibold text-peach opacity-80 transition-opacity group-hover:opacity-100">View profile →</span>
      </div>
    </button>
  );
}

export function People() {
  const [sel, setSel] = useState<{ p: Person; kind: string } | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const opener = useRef<HTMLButtonElement | null>(null);

  const open = (p: Person, kind: string, el: HTMLButtonElement) => {
    opener.current = el;
    setSel({ p, kind });
  };
  useEffect(() => {
    const d = dialog.current;
    if (!d) return;
    if (sel && !d.open) {
      d.showModal();
      window.__lenis?.stop();
    }
  }, [sel]);
  const close = () => {
    dialog.current?.close();
  };
  const onClose = () => {
    setSel(null);
    window.__lenis?.start();
    opener.current?.focus();
  };

  return (
    <section id="judges" className="band relative isolate overflow-hidden bg-[var(--indigo-950)]" aria-labelledby="judges-title">
      <div aria-hidden className="blob -top-20 right-0 h-[380px] w-[380px] text-[#5865f2] opacity-25" />
      <Ribbon flip className="top-[18%] left-[-16%] w-[min(460px,55vw)] opacity-45" />
      <div className="wrap relative">
        <div>
          <p className="kicker" data-reveal="up">
            Judges &amp; mentors
          </p>
          <h2 id="judges-title" className="h-section chroma font-extrabold" data-reveal="split">
            {people.title}
          </h2>
          <p className="lead mt-5" data-reveal="up">
            {people.lead}
          </p>
        </div>

        {(
          [
            ["Mentors", "Mentor", people.mentors, false],
            ["Judges", "Judge", people.judges, true],
          ] as const
        ).map(([heading, kind, list, wide]) => (
          <div key={heading}>
            <h3 className="mt-14 mb-5 font-display text-[26px] font-bold" data-reveal="up">
              {heading}
            </h3>
            <div className={`grid gap-3 sm:gap-4 ${wide ? "md:grid-cols-2" : "grid-cols-2 lg:grid-cols-4"}`} data-reveal="blocks">
              {list.map((p, i) => (
                <Card key={i} p={p} kind={kind} onOpen={open} wide={wide} />
              ))}
            </div>
          </div>
        ))}

        <p className="glass mt-10 px-6 py-5 text-mist" data-reveal="up">
          Our 2027 judges and mentors will be announced soon. Follow our{" "}
          <a href={links.facebook} target="_blank" rel="noopener" className="font-semibold text-peach underline-offset-4 hover:underline">
            Facebook page
          </a>{" "}
          for updates.
        </p>
      </div>

      <dialog
        ref={dialog}
        onClose={onClose}
        onClick={(e) => e.target === dialog.current && close()}
        aria-labelledby="person-name"
        className="m-auto w-[min(460px,calc(100%-32px))] rounded-[26px] border border-[var(--line-strong)] bg-[#141552] p-0 text-white shadow-[0_40px_100px_-20px_rgba(0,0,0,.8)] backdrop:bg-[rgba(13,10,48,.7)] backdrop:backdrop-blur-sm"
      >
        {sel && (
          <div className="relative max-h-[90vh] overflow-auto p-8 text-center">
            <button type="button" onClick={close} className="absolute top-3 right-3 grid h-11 w-11 place-items-center rounded-full bg-white/10 text-2xl hover:bg-white/20" aria-label="Close profile">
              ×
            </button>
            <div className="flex justify-center">
              <Avatar p={sel.p} size={120} />
            </div>
            <p className="mt-5 font-display text-[14px] font-bold text-coral">{sel.p.role ?? sel.kind}</p>
            <h3 id="person-name" className="mt-1 font-display text-[26px] font-bold">
              {sel.p.name ?? "To be announced"}
            </h3>
            <p className="mt-2 text-muted">{sel.p.title}</p>
            <p className="mt-4 text-mist">{sel.p.bio ?? "Full profile, photo and background will be added when the 2027 panel is announced."}</p>
            {sel.p.link && (
              <a className="btn btn-ghost mt-6" href={sel.p.link} target="_blank" rel="noopener">
                Read more <External />
              </a>
            )}
          </div>
        )}
      </dialog>
    </section>
  );
}
