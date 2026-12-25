"use client";

import { useEffect, useRef, useState } from "react";
import { links, nav } from "@/content/site";
import { asset } from "@/lib/asset";
import { isLenisActive, subscribeScroll } from "@/lib/scrollBus";

/** Which nav item lights up for each section (scrollspy). */
const SPY: Record<string, string> = {
  home: "home",
  routes: "home",
  register: "home",
  achievements: "home",
  "hall-of-fame": "home",
  overview: "overview",
  rules: "rules",
  judges: "judges",
  contact: "judges",
};

export function Nav() {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState("home");
  const headerRef = useRef<HTMLElement>(null);
  const bar = useRef<HTMLDivElement>(null);
  const scrolledRef = useRef(false);
  const openRef = useRef(false);

  useEffect(() => {
    openRef.current = open;
    const header = headerRef.current;
    if (header) {
      if (scrolledRef.current || open) header.dataset.scrolled = "true";
      else delete header.dataset.scrolled;
    }
  }, [open]);

  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && setActive(SPY[e.target.id] ?? "home")),
      { rootMargin: "-45% 0px -50% 0px" },
    );
    Object.keys(SPY).forEach((id) => {
      const el = document.getElementById(id);
      if (el) io.observe(el);
    });
    let maxScroll = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
    let rafId = 0;

    const applyScroll = (y: number, limit: number) => {
      if (bar.current) bar.current.style.transform = `scaleX(${limit > 0 ? Math.min(1, Math.max(0, y / limit)) : 0})`;
      const next = y > 24;
      if (next !== scrolledRef.current) {
        scrolledRef.current = next;
        const header = headerRef.current;
        if (header) {
          if (next || openRef.current) header.dataset.scrolled = "true";
          else delete header.dataset.scrolled;
        }
      }
    };

    const measure = () => {
      maxScroll = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
    };
    const syncNative = () => {
      rafId = 0;
      applyScroll(window.scrollY, maxScroll);
    };
    const onNativeScroll = () => {
      // When Lenis drives scroll, subscribeScroll updates synchronously on the exact same rAF frame
      if (isLenisActive()) return;
      if (!rafId) rafId = requestAnimationFrame(syncNative);
    };

    const unsubScroll = subscribeScroll((scroll, limit) => {
      applyScroll(scroll, limit > 0 ? limit : maxScroll);
    });

    const ro = new ResizeObserver((entries) => {
      const entry = entries[0];
      const h = entry?.borderBoxSize?.[0]?.blockSize ?? entry?.contentRect.height;
      if (h) maxScroll = Math.max(0, h - window.innerHeight);
      else measure();
      if (!isLenisActive()) onNativeScroll();
    });
    ro.observe(document.documentElement);
    syncNative();
    window.addEventListener("scroll", onNativeScroll, { passive: true });
    window.addEventListener("resize", measure, { passive: true });
    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      unsubScroll();
      io.disconnect();
      ro.disconnect();
      window.removeEventListener("scroll", onNativeScroll);
      window.removeEventListener("resize", measure);
    };
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    addEventListener("keydown", onKey);
    return () => removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <header
      ref={headerRef}
      className="fixed inset-x-0 top-0 z-50 border-b border-transparent bg-transparent transition-[background-color,border-color,box-shadow] duration-300 [contain:layout_style] [transform:translateZ(0)] data-[scrolled=true]:border-white/10 data-[scrolled=true]:bg-[rgba(13,10,48,0.92)] data-[scrolled=true]:shadow-[0_10px_40px_-20px_rgba(0,0,0,0.8)]"
    >
      <nav aria-label="Main" className="mx-auto flex h-16 max-w-[1340px] items-center gap-4 px-[max(5vw,16px)]">
        <a href="#home" className="mr-auto flex items-center gap-3 no-underline" aria-label="VIEC 2027 home">
          <span className="relative grid h-10 w-10 shrink-0 place-items-center">
            <span aria-hidden className="pointer-events-none absolute -inset-1.5 rounded-full bg-[radial-gradient(circle,rgba(244,125,41,0.45)_0%,transparent_70%)]" />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={asset("/brand/kv/rubik-mark.webp")} alt="" width={128} height={128} decoding="async" className="relative h-10 w-10" />
          </span>
          <span className="flex flex-col leading-none">
            <span className="font-display text-[19px] font-extrabold tracking-[-0.01em]">VIEC</span>
            <span className="font-display text-[11px] font-semibold tracking-[0.32em] text-lavender">2027</span>
          </span>
          <span className="mx-1 hidden h-7 w-px bg-white/20 sm:block" aria-hidden />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={asset("/brand/vinnovation.svg")} alt="Vinnovation" width={445} height={93} decoding="async" className="hidden h-[18px] w-auto opacity-90 sm:block" />
        </a>

        <button
          type="button"
          className="relative grid h-11 w-11 place-items-center rounded-xl bg-white/10 nav:hidden"
          aria-label={open ? "Close menu" : "Open menu"}
          aria-expanded={open}
          aria-controls="nav-links"
          onClick={() => setOpen((o) => !o)}
        >
          <span className={`absolute h-0.5 w-5 bg-white transition-transform duration-300 ${open ? "rotate-45" : "-translate-y-1.5"}`} />
          <span className={`absolute h-0.5 w-5 bg-white transition-opacity duration-200 ${open ? "opacity-0" : ""}`} />
          <span className={`absolute h-0.5 w-5 bg-white transition-transform duration-300 ${open ? "-rotate-45" : "translate-y-1.5"}`} />
        </button>

        <div
          id="nav-links"
          className={`${
            open ? "flex" : "hidden"
          } absolute inset-x-0 top-16 flex-col gap-1 border-b border-white/10 bg-[rgba(13,10,48,0.96)] px-[max(5vw,16px)] pt-3 pb-6 backdrop-blur-xl nav:static nav:flex nav:flex-row nav:items-center nav:border-0 nav:bg-transparent nav:p-0 nav:backdrop-blur-none`}
          onClick={(e) => (e.target as HTMLElement).closest("a") && setOpen(false)}
        >
          {nav.map((n) => (
            <a
              key={n.id}
              href={n.href}
              aria-current={active === n.id ? "true" : undefined}
              className={`relative rounded-lg px-3.5 py-3 text-[15px] font-medium whitespace-nowrap no-underline transition-colors nav:py-2.5 ${
                active === n.id ? "bg-white/12 text-white" : "text-mist hover:text-white"
              }`}
            >
              {n.label}
            </a>
          ))}
          <a href={links.register} target="_blank" rel="noopener" className="btn btn-nav mt-3 nav:mt-0 nav:ml-3">
            Register Now
          </a>
        </div>
      </nav>
      <div
        ref={bar}
        aria-hidden
        className="absolute bottom-[-1px] left-0 h-[2px] w-full origin-left will-change-transform"
        style={{ background: "var(--warm)", transform: "scaleX(0)" }}
      />
    </header>
  );
}
