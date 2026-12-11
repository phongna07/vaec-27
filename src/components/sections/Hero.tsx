import { hero, links } from "@/content/site";
import { asset } from "@/lib/asset";
import { Countdown } from "../hero/Countdown";
import { HeroCube } from "../hero/HeroCube";
import { Arrow } from "../Icons";
import { Orbits } from "../Orbits";

export function Hero() {
  return (
    <section
      id="home"
      data-anim-scope="hero"
      className="relative isolate overflow-hidden px-[max(5vw,16px)] pt-[calc(var(--header-h)+clamp(24px,5vw,56px))] pb-[clamp(56px,7vw,96px)]"
    >
      <Orbits />
      <div className="wrap relative grid items-center gap-x-8 gap-y-6 tab:min-h-[calc(100svh-var(--header-h)-80px)] tab:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)]">
        {/* cube first on mobile (like the square poster), right on desktop */}
        <div className="order-first -mx-6 tab:order-last tab:mx-0 max-tab:mx-auto max-tab:w-[min(100%,440px)]">
          <HeroCube />
        </div>

        <div className="relative z-10 flex flex-col items-start">
          <div className="hero-enter mb-6 flex items-center gap-4">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={asset("/brand/vinnovation.svg")}
              alt="Vinnovation"
              width={445}
              height={93}
              fetchPriority="high"
              decoding="async"
              className="h-[22px] w-auto sm:h-[26px]"
            />
            <span className="h-7 w-px bg-white/25" aria-hidden />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={asset("/brand/vinuniversity.svg")}
              alt="VinUniversity"
              width={175}
              height={108}
              fetchPriority="high"
              decoding="async"
              className="h-[34px] w-auto sm:h-[40px]"
            />
          </div>
          <p className="sr-only">{hero.presenter}</p>

          <h1 className="hero-enter chroma font-display font-extrabold tracking-[-0.035em]" style={{ animationDelay: "0.06s" }}>
            <span className="block text-[clamp(38px,4.6vw,68px)] leading-[1.02]">{hero.titleTop}</span>
            <span className="mt-1 block text-[clamp(20px,2.7vw,40px)] leading-[1.1] tracking-[-0.02em]">{hero.titleBottom}</span>
          </h1>

          <p className="hero-enter mt-5 font-display text-[clamp(20px,2.2vw,28px)] font-light text-lavender italic" style={{ animationDelay: "0.14s" }}>
            {hero.tagline}
          </p>

          <p className="hero-enter pivot-word mt-6 w-full max-w-[520px]" style={{ animationDelay: "0.2s" }} aria-label="Theme: PIVOT">
            {hero.theme}
          </p>

          <p className="hero-enter mt-6 font-display text-[clamp(18px,1.7vw,21px)] font-bold" style={{ animationDelay: "0.26s" }}>
            <span className="warm-text">{hero.slogan}</span>
          </p>
          <p className="hero-enter mt-2 max-w-[52ch] text-mist" style={{ animationDelay: "0.3s" }}>
            {hero.intro}
          </p>

          <div className="hero-enter mt-7 flex flex-wrap gap-3" style={{ animationDelay: "0.34s" }}>
            <a className="btn btn-primary" href={links.register} target="_blank" rel="noopener">
              Register Now <Arrow />
            </a>
            <a className="btn btn-ghost" href="#rules">
              Read the Rules
            </a>
            <a className="btn btn-ghost" href={links.booklet} target="_blank" rel="noopener">
              Read the Booklet
            </a>
          </div>

          <div className="mt-8 w-full">
            <Countdown />
          </div>
        </div>
      </div>

      <a
        href="#routes"
        className="absolute bottom-5 left-1/2 hidden -translate-x-1/2 flex-col items-center gap-2 text-[11px] font-semibold tracking-[0.3em] text-lavender uppercase no-underline tab:flex"
        aria-label="Scroll to the route map"
      >
        Scroll
        <span className="relative h-10 w-[1.5px] overflow-hidden rounded bg-white/15">
          <span className="anim absolute inset-x-0 top-0 h-4 rounded bg-gradient-to-b from-transparent to-peach [animation:scrollcue_1.8s_ease-in-out_infinite]" />
        </span>
      </a>
    </section>
  );
}
