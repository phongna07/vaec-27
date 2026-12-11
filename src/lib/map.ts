import { geoBounds, geoGraticule10, geoMercator, geoPath } from "d3-geo";
import type { Feature, FeatureCollection, Geometry } from "geojson";
import { feature } from "topojson-client";
import type { GeometryCollection, Topology } from "topojson-specification";
import world from "world-atlas/countries-50m.json";
import { cities, hanoi } from "@/content/site";

/* Map frame (SVG user units). Used at build time only. */
export const MAP_W = 1000;
export const MAP_H = 940;
const VIEW: [[number, number], [number, number]] = [
  [91, -10.5],
  [146.5, 43.5],
];
const VIETNAM = "704";

const projection = () =>
  geoMercator()
    .fitExtent([[0, 0], [MAP_W, MAP_H]], { type: "MultiPoint", coordinates: [VIEW[0], VIEW[1]] })
    .clipExtent([[-2, -2], [MAP_W + 2, MAP_H + 2]]);

/** Deduplicate sub-pixel polygon vertices in integer SVG coordinates to shrink asia.svg ~70%. */
function simplifyPath(d: string, minDistSq: number): string {
  const rings = d.match(/M[^MZ]+Z/g);
  if (!rings) return d;
  const kept: string[] = [];
  for (const ring of rings) {
    const pts = ring
      .slice(1, -1)
      .split("L")
      .map((p) => {
        const [x, y] = p.split(",");
        return [Number(x), Number(y)] as const;
      });
    if (pts.length < 3) continue;
    const out: [number, number][] = [[pts[0][0], pts[0][1]]];
    for (let i = 1; i < pts.length; i++) {
      const prev = out[out.length - 1];
      const dx = pts[i][0] - prev[0];
      const dy = pts[i][1] - prev[1];
      if (dx * dx + dy * dy >= minDistSq) out.push([pts[i][0], pts[i][1]]);
    }
    if (out.length < 3) continue;
    kept.push(`M${out.map(([x, y]) => `${x},${y}`).join("L")}Z`);
  }
  return kept.join("");
}

/** Real Natural Earth (1:50m) country shapes for East & Southeast Asia, as a standalone SVG. */
export function landSvg() {
  const topo = world as unknown as Topology<{ countries: GeometryCollection<{ name: string }> }>;
  const all = feature(topo, topo.objects.countries) as FeatureCollection<Geometry, { name: string }>;
  const path = geoPath(projection()).digits(0);
  const inView = (f: Feature) => {
    const [[x0, y0], [x1, y1]] = geoBounds(f);
    return x1 >= VIEW[0][0] - 2 && x0 <= VIEW[1][0] + 2 && y1 >= VIEW[0][1] - 2 && y0 <= VIEW[1][1] + 2;
  };
  const shapes = all.features.filter(inView);
  const others = simplifyPath(
    shapes
      .filter((f) => String(f.id) !== VIETNAM)
      .map((f) => path(f))
      .join(""),
    6.25, // 2.5 map units (~1.2px on screen)
  );
  const vn = simplifyPath(
    shapes
      .filter((f) => String(f.id) === VIETNAM)
      .map((f) => path(f))
      .join(""),
    2.25, // 1.5 map units for crisp Vietnam border
  );
  const grat = path(geoGraticule10()) ?? "";

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${MAP_W} ${MAP_H}">
<defs>
<pattern id="d" width="7" height="7" patternUnits="userSpaceOnUse"><circle cx="3.5" cy="3.5" r="1.05" fill="#8FA6FF" fill-opacity=".55"/></pattern>
<linearGradient id="v" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFB37A" stop-opacity=".6"/><stop offset="1" stop-color="#FF2E3B" stop-opacity=".5"/></linearGradient>
<filter id="g" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="3.5" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
<path id="l" d="${others}"/>
</defs>
<path d="${grat}" fill="none" stroke="#6F86FF" stroke-opacity=".09" stroke-width=".8"/>
<use href="#l" fill="#18136a" fill-opacity=".55"/>
<use href="#l" fill="url(#d)" stroke="#7F97FF" stroke-opacity=".38" stroke-width=".7" stroke-linejoin="round"/>
<path d="${vn}" fill="url(#v)" stroke="#FFB37A" stroke-opacity=".95" stroke-width="1.4" stroke-linejoin="round" filter="url(#g)"/>
</svg>`;
}

/** Curved routes from each city to Hanoi, in map units. */
export function routes() {
  const p = projection();
  const pt = (lon: number, lat: number) => p([lon, lat]) as [number, number];
  const [hx, hy] = pt(hanoi.lon, hanoi.lat);
  const list = cities.map((c) => {
    const [x, y] = pt(c.lon, c.lat);
    const dx = hx - x;
    const dy = hy - y;
    const len = Math.hypot(dx, dy);
    // perpendicular, flipped so the arcs bow "upwards"
    let nx = -dy / len;
    let ny = dx / len;
    if (ny > 0) {
      nx = -nx;
      ny = -ny;
    }
    const bow = Math.min(160, len * 0.28);
    const cx = (x + hx) / 2 + nx * bow;
    const cy = (y + hy) / 2 + ny * bow;
    const f = (v: number) => v.toFixed(1);
    return { ...c, x, y, len, d: `M${f(x)},${f(y)} Q${f(cx)},${f(cy)} ${f(hx)},${f(hy)}` };
  });
  return { hx, hy, list };
}
