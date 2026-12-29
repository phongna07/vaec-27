import { dates } from "@/content/site";
import { asset } from "@/lib/asset";
import { MAP_H as H, MAP_W as W, routes as buildRoutes } from "@/lib/map";
import { Brick } from "../Decor";
import { SectionHead } from "../Icons";
import { Orbits } from "../Orbits";
import { RouteMapCanvas } from "./RouteMapCanvas";

/** Labels that should sit on the left of their dot to avoid collisions. */
const LEFT = new Set(["Bangkok", "Kuala Lumpur", "Tokyo", "Seoul"]);

export function RouteMap() {
  const { list: routes, hx, hy } = buildRoutes();
  const pct = (v: number, of: number) => `${((v / of) * 100).toFixed(2)}%`;
  const flowRoutes = routes.map(({ x, y, cx, cy, len }) => ({ x, y, cx, cy, len }));

  return (
    <section id="routes" data-anim-scope="below" className="band relative isolate overflow-hidden" aria-labelledby="routes-title">
      <Orbits variant="soft" />
      <Brick n={4} speed={2.4} className="top-[12%] right-[3%] w-[54px] opacity-80 max-sm:hidden" />
      <Brick n={2} speed={1.6} className="bottom-[6%] left-[2%] w-[48px] opacity-70" />
      <div className="wrap relative grid items-center gap-10 tab:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)]">
        <div>
          <SectionHead
            id="routes-title"
            kicker="One stage for the world"
            title="From around the world to Hanoi"
            lead="Round 1 is fully online, so teams can join from anywhere in Vietnam or around the world. The Top 10 finalists come together for a live pitch on Finals Day at VinUniversity."
          />
          <div className="mt-8 grid grid-cols-2 gap-3" data-reveal="blocks">
            {[
              ["100%", "online Round 1"],
              [dates.finalsLabel, "Finals in Hanoi"],
            ].map(([n, l]) => (
              <div key={l} className="glass p-4">
                <b className="block font-display text-[clamp(22px,2.4vw,30px)] leading-none font-extrabold text-white">{n}</b>
                <span className="mt-1.5 block text-[13px] leading-snug text-muted">{l}</span>
              </div>
            ))}
          </div>
          <p className="mt-5 text-[13px] text-muted" data-reveal="up">
            Shown: example cities. International students from every country are welcome.
          </p>
        </div>

        <figure
          className="relative m-0 -mx-[max(5vw,16px)] tab:mx-0"
          data-map
          role="img"
          aria-label={`Map of Asia with flight routes from Ho Chi Minh City, Da Nang, Bangkok, Kuala Lumpur, Singapore, Jakarta, Manila, Hong Kong, Taipei, Seoul and Tokyo converging on Hanoi, where the Finals take place at VinUniversity in ${dates.finalsLabel}.`}
        >
          <div className="relative" style={{ aspectRatio: `${W} / ${H}` }}>
            {/* Unified GPU-backed 2D canvas: pre-bakes /map/asia.svg + radial mask offscreen
                during idle, then renders land fade, route draw-in, city dots, Hanoi rings,
                flowing dashes and flight orbs in a single pass with zero SVG repaints. */}
            <RouteMapCanvas landSrc={asset("/map/asia.svg")} routes={flowRoutes} hx={hx} hy={hy} width={W} height={H} />
            <noscript>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={asset("/map/asia.svg")}
                alt=""
                width={W}
                height={H}
                className="absolute inset-0 h-full w-full"
                style={{
                  maskImage: "radial-gradient(75% 70% at 50% 50%, #000 62%, transparent 100%)",
                  WebkitMaskImage: "radial-gradient(75% 70% at 50% 50%, #000 62%, transparent 100%)",
                }}
              />
            </noscript>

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
              <span className="text-[12px] text-[#fdbcd2] sm:text-[13px]">Finals, {dates.finalsLabel}</span>
            </span>
          </div>
        </figure>
      </div>
    </section>
  );
}
