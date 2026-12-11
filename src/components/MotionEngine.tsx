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
 * The one entrance motion used across the site: fade + slide up.
 * Pure transform + opacity so animations stay on the GPU compositor.
 */
const REVEAL = { y: 32, duration: 0.85, ease: "power3.out", stagger: 0.08 } as const;

export default function MotionEngine() {
  useGSAP(() => {
    window.__vaecReveal = true;
    const root = document.documentElement;
    const mm = gsap.matchMedia();

    // Pause SMIL <animateMotion> on the route map until scrolled into view
    const mapSvgs = Array.from(document.querySelectorAll<SVGSVGElement>("[data-map-svg]"));
    mapSvgs.forEach((svg) => {
      try {
        svg.pauseAnimations?.();
      } catch {
        // ignore if unsupported
      }
    });

    // Pause offscreen infinite animations (CSS .anim, route-flow, hanoi-ring, and SMIL SVG)
    const scopeIO = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          const el = entry.target as HTMLElement;
          const kind = el.dataset.animScope;
          if (kind === "hero") {
            el.classList.toggle("is-offscreen", !entry.isIntersecting);
          } else {
            el.classList.toggle("is-inview", entry.isIntersecting);
          }
          const svg = el.querySelector<SVGSVGElement>("[data-map-svg]");
          if (svg) {
            try {
              if (entry.isIntersecting) svg.unpauseAnimations?.();
              else svg.pauseAnimations?.();
            } catch {
              // ignore
            }
          }
        }
      },
      { rootMargin: "120px 0px", threshold: 0 },
    );
    document.querySelectorAll<HTMLElement>("[data-anim-scope]").forEach((el) => scopeIO.observe(el));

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
        const raf = () => lenis.raf(performance.now());
        gsap.ticker.add(raf);
        gsap.ticker.lagSmoothing(500, 33);

        const once = (trigger: Element, start = "top 90%") => ({ trigger, start, once: true });

        /* --- fade + slide up --- */
        gsap.utils.toArray<HTMLElement>('[data-reveal="up"]').forEach((el) => {
          gsap.fromTo(
            el,
            { opacity: 0, y: REVEAL.y },
            {
              opacity: 1,
              y: 0,
              duration: REVEAL.duration,
              ease: REVEAL.ease,
              delay: Number(el.dataset.delay || 0),
              scrollTrigger: once(el),
              clearProps: "transform",
            },
          );
        });

        /* --- staggered children: same fade + slide up --- */
        gsap.utils.toArray<HTMLElement>('[data-reveal="blocks"]').forEach((el) => {
          const kids = Array.from(el.children) as HTMLElement[];
          gsap.fromTo(
            kids,
            { opacity: 0, y: REVEAL.y },
            {
              opacity: 1,
              y: 0,
              duration: REVEAL.duration,
              ease: REVEAL.ease,
              stagger: { each: REVEAL.stagger, from: el.dataset.from === "center" ? "center" : "start" },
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

        /* --- route map (measure paths lazily right before animating in) --- */
        gsap.utils.toArray<HTMLElement>("[data-map]").forEach((el) => {
          gsap.set(el, { opacity: 1 });
          const base = el.querySelectorAll<SVGPathElement>("[data-route]");
          base.forEach((p) => {
            const len = p.getTotalLength();
            gsap.set(p, { strokeDasharray: len, strokeDashoffset: len });
          });
          const tl = gsap.timeline({ scrollTrigger: once(el, "top 75%") });
          tl.from(el.querySelectorAll("[data-land]"), { opacity: 0, duration: 1.2, ease: "power2.out" })
            .from(el.querySelectorAll("[data-city]"), { opacity: 0, y: 10, duration: 0.5, stagger: 0.05, ease: REVEAL.ease }, "-=0.6")
            .to(base, { strokeDashoffset: 0, duration: 1.4, stagger: 0.06, ease: "power2.inOut" }, "-=0.4")
            .from(el.querySelectorAll("[data-label]"), { opacity: 0, y: 10, duration: 0.5, stagger: 0.04, ease: REVEAL.ease }, "-=1.2")
            .from(el.querySelectorAll("[data-hanoi]"), { opacity: 0, y: 14, duration: 0.8, ease: REVEAL.ease }, "-=0.8")
            .to(el.querySelectorAll("[data-flow]"), { opacity: 1, duration: 0.8 }, "-=0.3");
        });

        /* --- split headlines: run ONCE after fonts are ready (avoids double-split layout thrash & textShadow repaints) --- */
        let alive = true;
        const splits: SplitText[] = [];
        let refreshTimer: ReturnType<typeof setTimeout> | null = null;
        const scheduleRefresh = () => {
          if (refreshTimer) clearTimeout(refreshTimer);
          refreshTimer = setTimeout(() => {
            if (alive) ScrollTrigger.refresh();
          }, 80);
        };

        const initSplitHeadlines = () => {
          if (!alive) return;
          ctx.add(() => {
            gsap.utils.toArray<HTMLElement>('[data-reveal="split"]').forEach((el) => {
              gsap.set(el, { opacity: 1 });
              const split = SplitText.create(el, {
                type: "lines",
                mask: "lines",
                linesClass: "line",
                autoSplit: true,
                onSplit(self) {
                  self.masks.forEach((m) => m.classList.add("line-mask"));
                  return gsap.from(self.lines, {
                    yPercent: 110,
                    opacity: 0,
                    duration: REVEAL.duration,
                    ease: REVEAL.ease,
                    stagger: REVEAL.stagger,
                    delay: Number(el.dataset.delay || 0),
                    scrollTrigger: once(el, "top 88%"),
                  });
                },
              });
              splits.push(split);
            });
          });
          scheduleRefresh();
        };

        if (document.fonts?.ready) {
          document.fonts.ready.then(initSplitHeadlines);
        } else {
          initSplitHeadlines();
        }
        window.addEventListener("load", scheduleRefresh, { once: true });

        /* honour a #hash on first load (sticky header offset) */
        if (location.hash) {
          const target = document.querySelector<HTMLElement>(location.hash);
          if (target) setTimeout(() => lenis.scrollTo(target, { offset: HEADER_OFFSET, immediate: true }), 60);
        }

        return () => {
          alive = false;
          if (refreshTimer) clearTimeout(refreshTimer);
          splits.forEach((s) => s.revert());
          document.removeEventListener("click", onClick);
          window.removeEventListener("load", scheduleRefresh);
          gsap.ticker.remove(raf);
          lenis?.destroy();
          window.__lenis = undefined;
        };
      },
    );

    return () => {
      scopeIO.disconnect();
    };
  });

  return null;
}
