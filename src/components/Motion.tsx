"use client";

import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import Lenis from "lenis";

gsap.registerPlugin(ScrollTrigger, SplitText, useGSAP);

declare global {
  interface Window {
    __vaecReveal?: boolean;
    __lenis?: Lenis;
  }
}

const HEADER_OFFSET = -72;

/**
 * Site-wide motion layer.
 *  - Lenis smooth scrolling (synced to GSAP's ticker) + smooth in-page anchor links
 *  - Declarative scroll reveals driven by data attributes:
 *      data-reveal="split"   headline lines rise out of a mask, chroma offset settles
 *      data-reveal="up"      fade + rise + de-blur
 *      data-reveal="blocks"  children assemble like cube blocks (3D flip, stagger)
 *      data-reveal="scale"   fade + scale up
 *      data-count="131"      number counts up
 *      data-bar="20"         bar grows to N% of its track
 *      data-parallax="0.15"  drifts on scroll
 *      data-timeline         progress line scrubs with scroll, items light up
 *      data-map              route map draws in
 *  - Everything is skipped for prefers-reduced-motion.
 */
export function Motion() {
  useGSAP(() => {
    window.__vaecReveal = true;
    const root = document.documentElement;
    const mm = gsap.matchMedia();

    mm.add(
      { motion: "(prefers-reduced-motion: no-preference)", reduce: "(prefers-reduced-motion: reduce)" },
      (ctx) => {
        const { motion } = ctx.conditions as { motion: boolean };

        /* --- Lenis smooth scroll (motion only) --- */
        const lenis = motion ? new Lenis({ lerp: 0.11, smoothWheel: true, autoRaf: false }) : undefined;

        /* --- in-page anchors (works with or without Lenis) --- */
        const onClick = (e: MouseEvent) => {
          const a = (e.target as HTMLElement).closest<HTMLAnchorElement>('a[href^="#"]');
          if (!a || e.defaultPrevented || e.metaKey || e.ctrlKey) return;
          const hash = a.getAttribute("href")!;
          const el = hash === "#" ? document.body : document.querySelector<HTMLElement>(hash);
          if (!el) return;
          e.preventDefault();
          history.pushState(null, "", hash);
          if (lenis) lenis.scrollTo(el, { offset: hash === "#home" ? -200 : HEADER_OFFSET, duration: 1.4 });
          else el.scrollIntoView({ behavior: motion ? "smooth" : "auto" });
        };
        document.addEventListener("click", onClick);

        if (!motion) {
          root.classList.remove("js");
          return () => document.removeEventListener("click", onClick);
        }

        if (!lenis) return;
        window.__lenis = lenis;
        lenis.on("scroll", ScrollTrigger.update);
        const raf = (t: number) => lenis.raf(t * 1000);
        gsap.ticker.add(raf);
        gsap.ticker.lagSmoothing(0);

        const once = (trigger: Element, start = "top 90%") => ({ trigger, start, once: true });

        /* --- split headlines --- */
        gsap.utils.toArray<HTMLElement>('[data-reveal="split"]').forEach((el) => {
          gsap.set(el, { opacity: 1 });
          const chroma = el.classList.contains("chroma") || !!el.querySelector(".chroma");
          SplitText.create(el, {
            type: "lines",
            mask: "lines",
            linesClass: "line",
            autoSplit: true,
            onSplit(self) {
              self.masks.forEach((m) => m.classList.add("line-mask"));
              const tl = gsap.timeline({ scrollTrigger: once(el, "top 88%") });
              tl.from(self.lines, {
                yPercent: 115,
                rotate: 2.5,
                duration: 1.15,
                ease: "expo.out",
                stagger: 0.09,
                delay: Number(el.dataset.delay || 0),
              });
              if (chroma) {
                tl.fromTo(
                  self.lines,
                  { textShadow: "-0.32em 0.06em 0 rgba(255,46,59,0), 0.28em -0.04em 0 rgba(28,216,255,0.55)" },
                  {
                    textShadow: "-0.045em 0.035em 0 rgba(255,46,59,0.78), 0.02em -0.01em 0 rgba(28,216,255,0.18)",
                    duration: 1.3,
                    ease: "expo.out",
                    stagger: 0.09,
                  },
                  "<0.05",
                );
              }
              return tl;
            },
          });
        });

        /* --- fade up --- */
        gsap.utils.toArray<HTMLElement>('[data-reveal="up"]').forEach((el) => {
          gsap.fromTo(
            el,
            { opacity: 0, y: 40, filter: "blur(10px)" },
            {
              opacity: 1,
              y: 0,
              filter: "blur(0px)",
              duration: 1.1,
              ease: "power3.out",
              delay: Number(el.dataset.delay || 0),
              scrollTrigger: once(el),
              clearProps: "filter",
            },
          );
        });

        /* --- scale --- */
        gsap.utils.toArray<HTMLElement>('[data-reveal="scale"]').forEach((el) => {
          gsap.fromTo(
            el,
            { opacity: 0, scale: 0.9 },
            { opacity: 1, scale: 1, duration: 1.3, ease: "expo.out", delay: Number(el.dataset.delay || 0), scrollTrigger: once(el) },
          );
        });

        /* --- cube-block assembly --- */
        gsap.utils.toArray<HTMLElement>('[data-reveal="blocks"]').forEach((el) => {
          const kids = Array.from(el.children) as HTMLElement[];
          gsap.fromTo(
            kids,
            { opacity: 0, y: 70, rotateX: -62, z: -120, transformPerspective: 1000, transformOrigin: "50% 0%" },
            {
              opacity: 1,
              y: 0,
              rotateX: 0,
              z: 0,
              duration: 1.1,
              ease: "power4.out",
              stagger: { each: 0.08, from: el.dataset.from === "center" ? "center" : "start" },
              scrollTrigger: once(el, "top 88%"),
              clearProps: "transform",
            },
          );
        });

        /* --- counters --- */
        gsap.utils.toArray<HTMLElement>("[data-count]").forEach((el) => {
          const end = Number(el.dataset.count);
          const obj = { v: 0 };
          gsap.to(obj, {
            v: end,
            duration: 2,
            ease: "power3.out",
            scrollTrigger: once(el),
            onUpdate: () => (el.textContent = Math.round(obj.v).toLocaleString("en-US")),
          });
        });

        /* --- bars --- */
        gsap.utils.toArray<HTMLElement>("[data-bar]").forEach((el, i) => {
          gsap.fromTo(
            el,
            { scaleX: 0 },
            { scaleX: 1, duration: 1.1, ease: "power3.out", delay: (i % 7) * 0.07, scrollTrigger: once(el, "top 95%") },
          );
        });

        /* --- parallax --- */
        gsap.utils.toArray<HTMLElement>("[data-parallax]").forEach((el) => {
          const speed = Number(el.dataset.parallax);
          gsap.to(el, {
            yPercent: -speed * 100,
            ease: "none",
            scrollTrigger: { trigger: el.parentElement ?? el, start: "top bottom", end: "bottom top", scrub: true },
          });
        });

        /* --- timeline progress --- */
        gsap.utils.toArray<HTMLElement>("[data-timeline]").forEach((el) => {
          const bar = el.querySelector<HTMLElement>("[data-timeline-bar]");
          if (bar)
            gsap.fromTo(
              bar,
              { scaleY: 0 },
              { scaleY: 1, ease: "none", scrollTrigger: { trigger: el, start: "top 70%", end: "bottom 60%", scrub: 0.6 } },
            );
          el.querySelectorAll<HTMLElement>("[data-step]").forEach((step) => {
            ScrollTrigger.create({
              trigger: step,
              start: "top 66%",
              onEnter: () => step.classList.add("is-lit"),
              onLeaveBack: () => step.classList.remove("is-lit"),
            });
          });
        });

        /* --- route map --- */
        gsap.utils.toArray<HTMLElement>("[data-map]").forEach((el) => {
          gsap.set(el, { opacity: 1 });
          const base = el.querySelectorAll<SVGPathElement>("[data-route]");
          base.forEach((p) => {
            const len = p.getTotalLength();
            gsap.set(p, { strokeDasharray: len, strokeDashoffset: len });
          });
          const tl = gsap.timeline({ scrollTrigger: once(el, "top 75%") });
          tl.from(el.querySelectorAll("[data-land]"), { opacity: 0, duration: 1.2, ease: "power2.out" })
            .from(el.querySelectorAll("[data-city]"), { scale: 0, transformOrigin: "50% 50%", duration: 0.5, stagger: 0.05, ease: "back.out(3)" }, "-=0.6")
            .to(base, { strokeDashoffset: 0, duration: 1.4, stagger: 0.06, ease: "power2.inOut" }, "-=0.4")
            .from(el.querySelectorAll("[data-label]"), { opacity: 0, y: 6, duration: 0.5, stagger: 0.04 }, "-=1.2")
            .from(el.querySelectorAll("[data-hanoi]"), { scale: 0, transformOrigin: "50% 50%", duration: 0.8, ease: "back.out(2.5)" }, "-=0.8")
            .to(el.querySelectorAll("[data-flow]"), { opacity: 1, duration: 0.8 }, "-=0.3");
        });

        const refresh = () => ScrollTrigger.refresh();
        document.fonts?.ready.then(refresh);
        window.addEventListener("load", refresh);

        /* honour a #hash on first load (sticky header offset) */
        if (location.hash) {
          const target = document.querySelector<HTMLElement>(location.hash);
          if (target) setTimeout(() => lenis.scrollTo(target, { offset: HEADER_OFFSET, immediate: true }), 60);
        }

        return () => {
          document.removeEventListener("click", onClick);
          window.removeEventListener("load", refresh);
          gsap.ticker.remove(raf);
          lenis?.destroy();
          window.__lenis = undefined;
        };
      },
    );
  });

  return null;
}
