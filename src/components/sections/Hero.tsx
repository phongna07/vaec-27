import { hero, links } from "@/content/site";
import { asset } from "@/lib/asset";
import { Countdown } from "../hero/Countdown";
import { KeyVisual } from "../hero/KeyVisual";
import { Arrow } from "../Icons";

export function Hero() {
  return (
    <section
      id="home"
      data-anim-scope="hero"
      className="relative isolate overflow-hidden px-[max(5vw,16px)] pt-[calc(var(--header-h)+clamp(24px,5vw,56px))] pb-[clamp(56px,7vw,96px)]"
    >
      {/* official key-visual background; the light burst sits behind the cube on desktop */}
      <div
        aria-hidden
        className="hero-bg pointer-events-none absolute inset-0 -z-10"
        style={
          {
            "--bg-sm": `url(${asset("/brand/kv/background-sm.webp")})`,
            "--bg-lg": `url(${asset("/brand/kv/background.webp")})`,
          } as React.CSSProperties
        }
      />
      <div aria-hidden className="pointer-events-none absolute inset-0 -z-10 bg-[linear-gradient(90deg,rgba(13,10,48,0.82)_0%,rgba(13,10,48,0.5)_42%,transparent_68%),linear-gradient(180deg,transparent_70%,var(--night)_100%)] max-tab:bg-[linear-gradient(180deg,transparent_25%,rgba(13,10,48,0.7)_55%,var(--night)_100%)]" />

      <div className="wrap relative grid items-center gap-x-8 gap-y-2 tab:min-h-[calc(100svh-var(--header-h)-80px)] tab:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)]">
        {/* cube first on mobile (like the square poster), right on desktop */}
        <div className="order-first tab:order-last max-tab:mx-auto max-tab:w-[min(100%,420px)]">
          <KeyVisual />
        </div>

        <div className="relative z-10 flex flex-col items-start">
          {/* logo chain, as in the identity kit: no divider, marks bottom-aligned */}
          <div className="hero-enter mb-5 flex items-end gap-5">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={asset("/brand/vinnovation.svg")} alt="Vinnovation" width={445} height={93} decoding="async" className="h-[24px] w-auto sm:h-[30px]" />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={asset("/brand/vinuniversity.svg")} alt="VinUniversity" width={175} height={108} decoding="async" className="h-[30px] w-auto sm:h-[38px]" />
          </div>
          <p className="sr-only">{hero.presenter}</p>

          <h1 className="hero-enter font-display" style={{ animationDelay: "0.06s" }}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={asset("/brand/kv/vaec.webp")}
              srcSet={`${asset("/brand/kv/vaec-sm.webp")} 480w, ${asset("/brand/kv/vaec.webp")} 820w`}
              sizes="(max-width: 900px) 240px, 300px"
              alt={hero.title}
              width={820}
              height={243}
              fetchPriority="high"
              decoding="async"
              className="-ml-[3%] h-auto w-[clamp(200px,22vw,300px)]"
            />
            <span className="chroma mt-2 block text-[clamp(22px,2.5vw,36px)] leading-[1.1] font-bold tracking-[-0.035em] text-white">
              {hero.titleLines[0]}
            </span>
            <span className="chroma block text-[clamp(18px,2vw,29px)] leading-[1.15] font-bold tracking-[-0.03em] text-white">{hero.titleLines[1]}</span>
          </h1>

          <p className="hero-enter mt-2 font-sans text-[clamp(18px,1.7vw,22px)] font-light text-lavender italic" style={{ animationDelay: "0.14s" }}>
            {hero.tagline}
          </p>

          <p className="hero-enter pivot-word mt-5 w-full max-w-[460px]" style={{ animationDelay: "0.2s" }} aria-label="Theme: PIVOT">
            {hero.theme}
          </p>

          <p className="hero-enter mt-5 max-w-[52ch] text-mist" style={{ animationDelay: "0.3s" }}>
            {hero.intro}
          </p>

          <div className="hero-enter mt-6 flex flex-wrap gap-3" style={{ animationDelay: "0.34s" }}>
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

          <div className="mt-7 w-full">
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
