"use client";

import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import Lenis from "lenis";

gsap.registerPlugin(ScrollTrigger, SplitText, useGSAP);
ScrollTrigger.config({ ignoreMobileResize: true });

declare global {
  interface Window {
    __vaecReveal?: boolean;
    __lenis?: Lenis;
  }
}

const HEADER_OFFSET = -72;
const NUM_FMT = new Intl.NumberFormat("en-US");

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
      { rootMargin: "60px 0px", threshold: 0 },
    );
    document.querySelectorAll<HTMLElement>("[data-anim-scope]").forEach((el) => scopeIO.observe(el));

    mm.add(
      { motion: "(prefers-reduced-motion: no-preference)", reduce: "(prefers-reduced-motion: reduce)" },
      (ctx) => {
        const { motion } = ctx.conditions as { motion: boolean };

        /* --- Lenis smooth scroll (on-demand autoRaf sleeps at 0% CPU when idle) --- */
        const lenis = motion ? new Lenis({ lerp: 0.11, smoothWheel: true, autoRaf: true }) : undefined;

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

        /* --- counters (only write DOM when rounded integer changes) --- */
        gsap.utils.toArray<HTMLElement>("[data-count]").forEach((el) => {
          const end = Number(el.dataset.count);
          const obj = { v: 0 };
          let last = -1;
          gsap.to(obj, {
            v: end,
            duration: 2,
            ease: "power3.out",
            scrollTrigger: once(el),
            onUpdate: () => {
              const cur = Math.round(obj.v);
              if (cur !== last) {
                last = cur;
                el.textContent = NUM_FMT.format(cur);
              }
            },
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

        /* --- route map (batch getTotalLength reads before writes to avoid forced reflows) --- */
        gsap.utils.toArray<HTMLElement>("[data-map]").forEach((el) => {
          const base = Array.from(el.querySelectorAll<SVGPathElement>("[data-route]"));
          const lengths = base.map((p) => p.getTotalLength());
          gsap.set(el, { opacity: 1 });
          base.forEach((p, i) => {
            gsap.set(p, { strokeDasharray: lengths[i], strokeDashoffset: lengths[i] });
          });
          // Overlapping phases at absolute times so the whole map lands in ~1.4s, in step with the ~0.85s reveals elsewhere
          const tl = gsap.timeline({ scrollTrigger: once(el, "top 85%") });
          tl.from(el.querySelectorAll("[data-land]"), { opacity: 0, duration: 0.6, ease: "power2.out" }, 0)
            .from(el.querySelectorAll("[data-hanoi]"), { opacity: 0, y: 14, duration: 0.6, ease: REVEAL.ease }, 0.15)
            .from(el.querySelectorAll("[data-city]"), { opacity: 0, y: 10, duration: 0.45, stagger: 0.03, ease: REVEAL.ease }, 0.15)
            .to(base, { strokeDashoffset: 0, duration: 0.8, stagger: 0.03, ease: "power2.inOut" }, 0.25)
            .from(el.querySelectorAll("[data-label]"), { opacity: 0, y: 10, duration: 0.45, stagger: 0.025, ease: REVEAL.ease }, 0.3)
            .to(el.querySelectorAll("[data-flow]"), { opacity: 1, duration: 0.5 }, 0.9);
        });

        /* --- split headlines: split lazily as headings approach viewport, then revert once revealed --- */
        let alive = true;
        const splits = new Set<SplitText>();
        let splitIO: IntersectionObserver | null = null;
        let refreshTimer: ReturnType<typeof setTimeout> | null = null;
        const scheduleRefresh = () => {
          if (refreshTimer) clearTimeout(refreshTimer);
          refreshTimer = setTimeout(() => {
            if (alive) ScrollTrigger.refresh();
          }, 80);
        };

        const splitHeading = (el: HTMLElement) => {
          if (!alive) return;
          ctx.add(() => {
            gsap.set(el, { opacity: 1 });
            const split = SplitText.create(el, {
              type: "lines",
              mask: "lines",
              linesClass: "line",
            });
            split.masks.forEach((m) => m.classList.add("line-mask"));
            splits.add(split);
            gsap.from(split.lines, {
              yPercent: 110,
              opacity: 0,
              duration: REVEAL.duration,
              ease: REVEAL.ease,
              stagger: REVEAL.stagger,
              delay: Number(el.dataset.delay || 0),
              scrollTrigger: once(el, "top 88%"),
              onComplete: () => {
                if (alive && splits.has(split)) {
                  split.revert();
                  splits.delete(split);
                }
              },
            });
          });
        };

        const observeSplitHeadlines = () => {
          if (!alive) return;
          const headings = gsap.utils.toArray<HTMLElement>('[data-reveal="split"]');
          if (!headings.length) return;
          splitIO = new IntersectionObserver(
            (entries) => {
              for (const entry of entries) {
                if (!entry.isIntersecting) continue;
                const el = entry.target as HTMLElement;
                splitIO?.unobserve(el);
                splitHeading(el);
              }
            },
            { rootMargin: "500px 0px", threshold: 0 },
          );
          headings.forEach((el) => splitIO!.observe(el));
        };

        if (document.fonts?.ready) {
          document.fonts.ready.then(observeSplitHeadlines);
        } else {
          observeSplitHeadlines();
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
          splitIO?.disconnect();
          splits.forEach((s) => s.revert());
          splits.clear();
          document.removeEventListener("click", onClick);
          window.removeEventListener("load", scheduleRefresh);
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
