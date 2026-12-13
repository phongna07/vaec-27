import { asset } from "@/lib/asset";
import { MAP_H as H, MAP_W as W, routes as buildRoutes } from "@/lib/map";
import { Brick } from "../Decor";
import { SectionHead } from "../Icons";
import { Orbits } from "../Orbits";

/** Labels that should sit on the left of their dot to avoid collisions. */
const LEFT = new Set(["Bangkok", "Kuala Lumpur", "Tokyo", "Seoul"]);

export function RouteMap() {
  const { list: routes, hx, hy } = buildRoutes();
  const pct = (v: number, of: number) => `${((v / of) * 100).toFixed(2)}%`;

  return (
    <section id="routes" data-anim-scope="below" className="band relative isolate overflow-hidden" aria-labelledby="routes-title">
      <Orbits variant="soft" />
      <Brick n={4} speed={2.4} className="top-[12%] right-[3%] w-[54px] opacity-80 max-sm:hidden" />
      <Brick n={2} speed={1.6} className="bottom-[6%] left-[2%] w-[48px] opacity-70" />
      <div className="wrap relative grid items-center gap-10 tab:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)]">
        <div>
          <SectionHead
            id="routes-title"
            kicker="One stage for Asia"
            title="From across Asia to Hanoi"
            lead="Round 1 is fully online, so teams can join from anywhere in Vietnam and the Asia-Pacific. The Top 10 finalists come together for a live pitch on Finals Day at VinUniversity."
          />
          <div className="mt-8 grid grid-cols-3 gap-3" data-reveal="blocks">
            {[
              ["11", "cities flying in"],
              ["100%", "online Round 1"],
              ["Apr 10", "Finals in Hanoi"],
            ].map(([n, l]) => (
              <div key={l} className="glass p-4">
                <b className="block font-display text-[clamp(22px,2.4vw,30px)] leading-none font-extrabold text-white">{n}</b>
                <span className="mt-1.5 block text-[13px] leading-snug text-muted">{l}</span>
              </div>
            ))}
          </div>
          <p className="mt-5 text-[13px] text-muted" data-reveal="up">
            Shown: example cities. Students from every Asian economy are welcome.
          </p>
        </div>

        <figure
          className="relative m-0 -mx-[max(5vw,16px)] tab:mx-0"
          data-map
          role="img"
          aria-label="Map of Asia with flight routes from Ho Chi Minh City, Da Nang, Bangkok, Kuala Lumpur, Singapore, Jakarta, Manila, Hong Kong, Taipei, Seoul and Tokyo converging on Hanoi, where the Finals take place at VinUniversity on April 10."
        >
          <div className="relative" style={{ aspectRatio: `${W} / ${H}` }}>
            {/* real Natural Earth land layer, generated at build time → /map/asia.svg */}
            {/* Radial edge fade sits only on the static land image so animated SVG routes never re-composite the mask */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              data-land
              src={asset("/map/asia.svg")}
              alt=""
              width={W}
              height={H}
              decoding="async"
              className="absolute inset-0 h-full w-full"
              style={{
                maskImage: "radial-gradient(75% 70% at 50% 50%, #000 62%, transparent 100%)",
                WebkitMaskImage: "radial-gradient(75% 70% at 50% 50%, #000 62%, transparent 100%)",
              }}
            />
            <svg data-map-svg viewBox={`0 0 ${W} ${H}`} className="absolute inset-0 h-full w-full" aria-hidden>
              <defs>
                <linearGradient id="routeGrad" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2={W} y2="0">
                  <stop offset="0" stopColor="#52B5E9" />
                  <stop offset="1" stopColor="#1AEEFA" />
                </linearGradient>
                <radialGradient id="hanoiGlow">
                  <stop offset="0" stopColor="#FC2F4D" stopOpacity=".55" />
                  <stop offset="1" stopColor="#FC2F4D" stopOpacity="0" />
                </radialGradient>
                <radialGradient id="flightDot">
                  <stop offset="0" stopColor="#fff" stopOpacity="1" />
                  <stop offset="42%" stopColor="#fff" stopOpacity=".9" />
                  <stop offset="70%" stopColor="#8F99F6" stopOpacity=".35" />
                  <stop offset="100%" stopColor="#1AEEFA" stopOpacity="0" />
                </radialGradient>
              </defs>

              {/* routes: a faint solid trail that draws in, plus flowing dashes + "flights" */}
              {routes.map((r, i) => (
                <g key={r.name}>
                  <path id={`route-${i}`} d={r.d} data-route fill="none" stroke="#5865F2" strokeOpacity=".45" strokeWidth="1.1" />
                  <path d={r.d} data-flow className="route-flow" />
                  <circle r="6.5" fill="url(#flightDot)" data-flow>
                    <animateMotion dur={`${(2.2 + r.len / 260).toFixed(2)}s`} begin={`${(-i * 0.37).toFixed(2)}s`} repeatCount="indefinite" calcMode="spline" keyPoints="0;1" keyTimes="0;1" keySplines=".45 0 .55 1">
                      <mpath href={`#route-${i}`} />
                    </animateMotion>
                  </circle>
                </g>
              ))}

              {routes.map((r) => (
                <g key={`dot-${r.name}`} data-city>
                  <circle cx={r.x} cy={r.y} r="9" fill="#52B5E9" fillOpacity=".25" />
                  <circle cx={r.x} cy={r.y} r="4.6" fill="#fff" />
                </g>
              ))}

              <g data-hanoi>
                <circle cx={hx} cy={hy} r="46" fill="url(#hanoiGlow)" />
                <circle className="hanoi-ring" cx={hx} cy={hy} r="10" fill="none" stroke="#FC2F4D" strokeWidth="1.6" />
                <circle className="hanoi-ring r2" cx={hx} cy={hy} r="10" fill="none" stroke="#FC2F4D" strokeWidth="1.6" />
                <circle cx={hx} cy={hy} r="9.5" fill="#DA3A41" stroke="#fff" strokeWidth="3.2" />
              </g>
            </svg>

            {/* HTML labels keep a readable size at any map width */}
            {routes.map((r) => (
              <span
                key={`l-${r.name}`}
                data-label
                className={`city-label ${LEFT.has(r.name) ? "left" : ""} ${r.mobile ? "" : "max-sm:hidden"}`}
                style={{ left: pct(r.x, W), top: pct(r.y, H) }}
              >
                {r.name}
              </span>
            ))}
            <span data-label className="city-label hanoi left text-right" style={{ left: pct(hx - 12, W), top: pct(hy - 36, H) }}>
              <b className="block font-display text-[clamp(14px,1.4vw,17px)] font-bold text-white">Hanoi · VinUniversity</b>
              <span className="text-[12px] text-[#fdbcd2] sm:text-[13px]">Finals, April 10</span>
            </span>
          </div>
        </figure>
      </div>
    </section>
  );
}
