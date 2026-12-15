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

function runIdle(fn: () => void, timeout = 300): () => void {
  const ric = window.requestIdleCallback as ((cb: IdleRequestCallback, opts?: IdleRequestOptions) => number) | undefined;
  if (typeof ric === "function") {
    const id = ric(fn, { timeout });
    return () => {
      if (typeof window.cancelIdleCallback === "function") window.cancelIdleCallback(id);
    };
  }
  const id = setTimeout(fn, 16);
  return () => clearTimeout(id);
}

export default function MotionEngine() {
  useGSAP(() => {
    window.__vaecReveal = true;
    const root = document.documentElement;
    const mm = gsap.matchMedia();

    // Pause offscreen infinite animations (CSS .anim, hanoi-ring) and release offscreen GPU layers
    const scopeIO = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          const el = entry.target as HTMLElement;
          if (el.dataset.animScope === "hero") {
            el.classList.toggle("is-offscreen", !entry.isIntersecting);
          } else {
            el.classList.toggle("is-inview", entry.isIntersecting);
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

        let alive = true;
        const cancelTasks = new Set<() => void>();
        const splits = new Map<HTMLElement, SplitText>();
        const revealedSplits = new WeakSet<HTMLElement>();

        /* --- One-shot reveals driven by off-main-thread IntersectionObserver + GSAP tweens ---
         * Keeps the exact same GSAP motion while cutting ~50 ScrollTrigger instances down to 0
         * (zero scroll-frame checks and zero resize reflows for static reveals). */
        const bars = gsap.utils.toArray<HTMLElement>("[data-bar]");
        const barIndex = new WeakMap<HTMLElement, number>();
        bars.forEach((el, i) => barIndex.set(el, i));
        if (bars.length) gsap.set(bars, { scaleX: 0 });

        const revealHandlers = new WeakMap<Element, (instant: boolean) => void>();

        const ensureSplit = (el: HTMLElement): SplitText | null => {
          if (!alive || revealedSplits.has(el)) return null;
          const existing = splits.get(el);
          if (existing) return existing;
          let created: SplitText | null = null;
          ctx.add(() => {
            gsap.set(el, { opacity: 1 });
            const split = SplitText.create(el, {
              type: "lines",
              mask: "lines",
              linesClass: "line",
            });
            split.masks.forEach((m) => m.classList.add("line-mask"));
            gsap.set(split.lines, { yPercent: 110, opacity: 0 });
            splits.set(el, split);
            created = split;
          });
          return created;
        };

        const animateSplit = (el: HTMLElement, instant: boolean) => {
          if (!alive || revealedSplits.has(el)) return;
          // The reveal can run before idle preparation. Prepare before marking it revealed.
          const split = instant ? splits.get(el) : ensureSplit(el);
          revealedSplits.add(el);
          if (instant || !split) {
            if (split) {
              split.revert();
              splits.delete(el);
            }
            gsap.set(el, { opacity: 1 });
            return;
          }
          ctx.add(() => {
            gsap.to(split.lines, {
              yPercent: 0,
              opacity: 1,
              duration: REVEAL.duration,
              ease: REVEAL.ease,
              stagger: REVEAL.stagger,
              delay: Number(el.dataset.delay || 0),
              force3D: true,
              onComplete: () => {
                // Defer DOM teardown to an idle slot so reverting never causes mid-scroll jank
                const cancel = runIdle(() => {
                  cancelTasks.delete(cancel);
                  if (alive && splits.get(el) === split) {
                    split.revert();
                    splits.delete(el);
                  }
                }, 600);
                cancelTasks.add(cancel);
              },
            });
          });
        };

        const revealIO = new IntersectionObserver(
          (entries) => {
            for (const entry of entries) {
              const passed = entry.boundingClientRect.bottom <= 0;
              if (!entry.isIntersecting && !passed) continue;
              const el = entry.target;
              revealIO.unobserve(el);
              const handler = revealHandlers.get(el);
              if (handler) {
                revealHandlers.delete(el);
                handler(passed && !entry.isIntersecting);
              }
            }
          },
          { rootMargin: "0px 0px -10% 0px", threshold: 0 },
        );

        const observeReveal = (el: Element, handler: (instant: boolean) => void) => {
          revealHandlers.set(el, handler);
          revealIO.observe(el);
        };

        /* --- fade + slide up --- */
        gsap.utils.toArray<HTMLElement>('[data-reveal="up"]').forEach((el) => {
          observeReveal(el, (instant) => {
            if (instant) {
              gsap.set(el, { opacity: 1, clearProps: "transform" });
              return;
            }
            ctx.add(() => {
              gsap.fromTo(
                el,
                { opacity: 0, y: REVEAL.y },
                {
                  opacity: 1,
                  y: 0,
                  duration: REVEAL.duration,
                  ease: REVEAL.ease,
                  delay: Number(el.dataset.delay || 0),
                  force3D: true,
                  clearProps: "transform",
                },
              );
            });
          });
        });

        /* --- staggered children: same fade + slide up --- */
        gsap.utils.toArray<HTMLElement>('[data-reveal="blocks"]').forEach((el) => {
          observeReveal(el, (instant) => {
            const kids = Array.from(el.children) as HTMLElement[];
            if (instant) {
              gsap.set(kids, { opacity: 1, clearProps: "transform" });
              return;
            }
            ctx.add(() => {
              gsap.fromTo(
                kids,
                { opacity: 0, y: REVEAL.y },
                {
                  opacity: 1,
                  y: 0,
                  duration: REVEAL.duration,
                  ease: REVEAL.ease,
                  stagger: { each: REVEAL.stagger, from: el.dataset.from === "center" ? "center" : "start" },
                  force3D: true,
                  clearProps: "transform",
                },
              );
            });
          });
        });

        /* --- counters (only write DOM when rounded integer changes) --- */
        gsap.utils.toArray<HTMLElement>("[data-count]").forEach((el) => {
          const end = Number(el.dataset.count);
          observeReveal(el, (instant) => {
            if (instant) {
              el.textContent = NUM_FMT.format(end);
              return;
            }
            const obj = { v: 0 };
            let last = -1;
            ctx.add(() => {
              gsap.to(obj, {
                v: end,
                duration: 2,
                ease: "power3.out",
                onUpdate: () => {
                  const cur = Math.round(obj.v);
                  if (cur !== last) {
                    last = cur;
                    el.textContent = NUM_FMT.format(cur);
                  }
                },
              });
            });
          });
        });

        /* --- bars --- */
        bars.forEach((el) => {
          const i = barIndex.get(el) ?? 0;
          observeReveal(el, (instant) => {
            if (instant) {
              gsap.set(el, { scaleX: 1 });
              return;
            }
            ctx.add(() => {
              gsap.to(el, { scaleX: 1, duration: 1.1, ease: "power3.out", delay: (i % 7) * 0.07, force3D: true });
            });
          });
        });

        /* --- route map (canvas handles land/routes/dots/rings; GSAP reveals HTML labels) --- */
        gsap.utils.toArray<HTMLElement>("[data-map]").forEach((el) => {
          observeReveal(el, (instant) => {
            el.dataset.mapReveal = instant ? "instant" : "play";
            el.dispatchEvent(new CustomEvent("vaec:map-reveal", { detail: { instant } }));
            if (instant) {
              gsap.set(el, { opacity: 1 });
              return;
            }
            ctx.add(() => {
              gsap.set(el, { opacity: 1 });
              gsap.from(el.querySelectorAll("[data-label]"), {
                opacity: 0,
                y: 10,
                duration: 0.45,
                stagger: 0.025,
                delay: 0.3,
                ease: REVEAL.ease,
                force3D: true,
                clearProps: "transform",
              });
            });
          });
        });

        /* --- split headlines: pre-split during idle well before viewport, reveal via revealIO --- */
        let splitPrepIO: IntersectionObserver | null = null;
        const observeSplitHeadlines = () => {
          if (!alive) return;
          const headings = gsap.utils.toArray<HTMLElement>('[data-reveal="split"]');
          if (!headings.length) return;

          splitPrepIO = new IntersectionObserver(
            (entries) => {
              for (const entry of entries) {
                if (!entry.isIntersecting) continue;
                const el = entry.target as HTMLElement;
                splitPrepIO?.unobserve(el);
                const cancel = runIdle(() => {
                  cancelTasks.delete(cancel);
                  ensureSplit(el);
                }, 400);
                cancelTasks.add(cancel);
              }
            },
            { rootMargin: "650px 0px", threshold: 0 },
          );

          headings.forEach((el) => {
            splitPrepIO!.observe(el);
            observeReveal(el, (instant) => animateSplit(el, instant));
          });
        };

        if (document.fonts?.ready) {
          document.fonts.ready.then(observeSplitHeadlines);
        } else {
          observeSplitHeadlines();
        }

        /* --- parallax (continuous scroll scrub via ScrollTrigger) --- */
        gsap.utils.toArray<HTMLElement>("[data-parallax]").forEach((el) => {
          const speed = Number(el.dataset.parallax);
          gsap.to(el, {
            yPercent: -speed * 100,
            ease: "none",
            force3D: true,
            scrollTrigger: { trigger: el.parentElement ?? el, start: "top bottom", end: "bottom top", scrub: true },
          });
        });

        /* --- timeline progress (continuous scroll scrub + bidirectional step lit state) --- */
        gsap.utils.toArray<HTMLElement>("[data-timeline]").forEach((el) => {
          const bar = el.querySelector<HTMLElement>("[data-timeline-bar]");
          if (bar)
            gsap.fromTo(
              bar,
              { scaleY: 0 },
              { scaleY: 1, ease: "none", force3D: true, scrollTrigger: { trigger: el, start: "top 70%", end: "bottom 60%", scrub: 0.6 } },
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

        let refreshTimer: ReturnType<typeof setTimeout> | null = null;
        const scheduleRefresh = () => {
          if (refreshTimer) clearTimeout(refreshTimer);
          refreshTimer = setTimeout(() => {
            if (alive) ScrollTrigger.refresh();
          }, 80);
        };
        window.addEventListener("load", scheduleRefresh, { once: true });

        /* honour a #hash on first load (sticky header offset) */
        if (location.hash) {
          const target = document.querySelector<HTMLElement>(location.hash);
          if (target) setTimeout(() => lenis.scrollTo(target, { offset: HEADER_OFFSET, immediate: true }), 60);
        }

        return () => {
          alive = false;
          if (refreshTimer) clearTimeout(refreshTimer);
          cancelTasks.forEach((cancel) => cancel());
          cancelTasks.clear();
          revealIO.disconnect();
          splitPrepIO?.disconnect();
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
