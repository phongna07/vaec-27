import { useId } from "react";

const toSvgDataUri = (svg: string) => `data:image/svg+xml,${encodeURIComponent(svg)}`;

/**
 * Fixed-resolution (1200×750) SVG data-URI textures for the rotating orbit rings.
 * Rendering as <img> caps decoded texture size to ~3.6 MB (vs 25–35 MB for full-viewport
 * Retina inline <svg>s), eliminates mid-scroll vector re-rasterization spikes, and keeps
 * rotation 100% on the GPU compositor.
 */
const RING_1 = {
  hero: toSvgDataUri(
    `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="750" viewBox="0 0 1600 1000"><defs><linearGradient id="a" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#1AEEFA" stop-opacity="0"/><stop offset=".35" stop-color="#1AEEFA" stop-opacity=".8"/><stop offset=".65" stop-color="#1442D1" stop-opacity=".9"/><stop offset="1" stop-color="#5865F2" stop-opacity="0"/></linearGradient></defs><ellipse cx="800" cy="500" rx="900" ry="420" transform="rotate(-18 800 500)" fill="none" stroke="url(#a)" stroke-width="64" opacity=".14"/><ellipse cx="800" cy="500" rx="900" ry="420" transform="rotate(-18 800 500)" fill="none" stroke="url(#a)" stroke-width="34" opacity=".24"/><ellipse cx="800" cy="500" rx="900" ry="420" transform="rotate(-18 800 500)" fill="none" stroke="url(#a)" stroke-width="2" opacity=".8"/></svg>`,
  ),
  soft: toSvgDataUri(
    `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="750" viewBox="0 0 1600 1000"><defs><linearGradient id="a" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#1AEEFA" stop-opacity="0"/><stop offset=".35" stop-color="#1AEEFA" stop-opacity=".8"/><stop offset=".65" stop-color="#1442D1" stop-opacity=".9"/><stop offset="1" stop-color="#5865F2" stop-opacity="0"/></linearGradient></defs><ellipse cx="800" cy="500" rx="900" ry="420" transform="rotate(-18 800 500)" fill="none" stroke="url(#a)" stroke-width="36" opacity=".08"/><ellipse cx="800" cy="500" rx="900" ry="420" transform="rotate(-18 800 500)" fill="none" stroke="url(#a)" stroke-width="18" opacity=".12"/><ellipse cx="800" cy="500" rx="900" ry="420" transform="rotate(-18 800 500)" fill="none" stroke="url(#a)" stroke-width="2" opacity=".35"/></svg>`,
  ),
} as const;

const RING_2 = {
  hero: toSvgDataUri(
    `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="750" viewBox="0 0 1600 1000"><defs><linearGradient id="b" x1="1" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#BCC1FB" stop-opacity="0"/><stop offset=".5" stop-color="#52B5E9" stop-opacity=".8"/><stop offset="1" stop-color="#1AEEFA" stop-opacity="0"/></linearGradient></defs><ellipse cx="820" cy="520" rx="760" ry="560" transform="rotate(28 820 520)" fill="none" stroke="url(#b)" stroke-width="92" opacity=".1"/><ellipse cx="820" cy="520" rx="760" ry="560" transform="rotate(28 820 520)" fill="none" stroke="url(#b)" stroke-width="48" opacity=".16"/><ellipse cx="820" cy="520" rx="760" ry="560" transform="rotate(28 820 520)" fill="none" stroke="url(#b)" stroke-width="1.5" opacity=".6"/></svg>`,
  ),
  soft: toSvgDataUri(
    `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="750" viewBox="0 0 1600 1000"><defs><linearGradient id="b" x1="1" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#BCC1FB" stop-opacity="0"/><stop offset=".5" stop-color="#52B5E9" stop-opacity=".8"/><stop offset="1" stop-color="#1AEEFA" stop-opacity="0"/></linearGradient></defs><ellipse cx="820" cy="520" rx="760" ry="560" transform="rotate(28 820 520)" fill="none" stroke="url(#b)" stroke-width="42" opacity=".06"/><ellipse cx="820" cy="520" rx="760" ry="560" transform="rotate(28 820 520)" fill="none" stroke="url(#b)" stroke-width="22" opacity=".09"/><ellipse cx="820" cy="520" rx="760" ry="560" transform="rotate(28 820 520)" fill="none" stroke="url(#b)" stroke-width="1.5" opacity=".3"/></svg>`,
  ),
} as const;

/** Single pre-rasterized 520×520 star tile instead of 7 stacked CSS radial-gradients per tile. */
const STAR_TILE = `url("${toSvgDataUri(
  `<svg xmlns="http://www.w3.org/2000/svg" width="520" height="520" viewBox="0 0 520 520"><circle cx="62" cy="114" r="1" fill="#fff"/><circle cx="166" cy="374" r="1" fill="#d3d6f8"/><circle cx="322" cy="62" r="1.5" fill="#fff"/><circle cx="426" cy="322" r="1" fill="#d3d6f8"/><circle cx="239" cy="239" r="1" fill="#fff"/><circle cx="468" cy="458" r="1" fill="#fff"/><circle cx="31" cy="416" r="1" fill="#d3d6f8"/></svg>`,
)}")`;

/**
 * Swirling orbit ribbons + "lens" field from the key visual.
 * Static layers and each rotating ring use fixed-size pre-rasterized SVG textures so
 * CSS rotation runs 100% on the GPU compositor with minimal VRAM and zero raster spikes.
 */
export function Orbits({ className = "", variant = "hero" }: { className?: string; variant?: "hero" | "soft" }) {
  const strong = variant === "hero";
  const uid = useId().replace(/:/g, "");
  const ribS = `rib-s-${uid}`;
  const lens = `lens-${uid}`;

  return (
    <div aria-hidden className={`pointer-events-none absolute inset-0 overflow-hidden [contain:strict] ${className}`}>
      {/* colour field */}
      <div
        className="absolute inset-0"
        style={{
          background: strong
            ? "radial-gradient(60% 55% at 72% 42%, rgba(20,66,209,0.55), transparent 70%), radial-gradient(45% 50% at 0% 100%, rgba(26,238,250,0.55), transparent 70%), radial-gradient(50% 40% at 55% 105%, rgba(88,101,242,0.7), transparent 70%), radial-gradient(40% 45% at 100% 0%, rgba(20,54,172,0.6), transparent 70%), linear-gradient(180deg, #0d0a30 0%, #1a1361 60%, #140f4a 100%)"
            : "radial-gradient(50% 50% at 85% 20%, rgba(20,66,209,0.28), transparent 70%), radial-gradient(40% 40% at 5% 90%, rgba(26,238,250,0.18), transparent 70%)",
        }}
      />

      {/* static lens + bottom wave (hero/footer only) */}
      {strong && (
        <svg className="absolute inset-0 h-full w-full" viewBox="0 0 1600 1000" preserveAspectRatio="xMidYMid slice">
          <defs>
            <linearGradient id={ribS} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor="#1AEEFA" stopOpacity="0" />
              <stop offset=".35" stopColor="#1AEEFA" stopOpacity=".8" />
              <stop offset=".65" stopColor="#1442D1" stopOpacity=".9" />
              <stop offset="1" stopColor="#5865F2" stopOpacity="0" />
            </linearGradient>
            <radialGradient id={lens} cx=".5" cy=".5" r=".5">
              <stop offset="0" stopColor="#0d0a30" stopOpacity=".95" />
              <stop offset=".7" stopColor="#1a1361" stopOpacity=".75" />
              <stop offset="1" stopColor="#1a1361" stopOpacity="0" />
            </radialGradient>
          </defs>
          <ellipse cx="560" cy="430" rx="620" ry="380" transform="rotate(-14 560 430)" fill={`url(#${lens})`} />
          <path d="M-100 820 C 300 640, 700 980, 1100 760 S 1700 640, 1800 720" fill="none" stroke={`url(#${ribS})`} strokeWidth="112" opacity=".08" />
          <path d="M-100 820 C 300 640, 700 980, 1100 760 S 1700 640, 1800 720" fill="none" stroke={`url(#${ribS})`} strokeWidth="64" opacity=".12" />
        </svg>
      )}

      {/* capped-height orbit stage with fixed-size rasterized SVG ring images */}
      <div className={`absolute inset-x-0 top-1/2 h-full -translate-y-1/2 ${strong ? "max-h-[1200px]" : "max-h-[1100px]"}`}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={RING_1[variant]}
          alt=""
          width={1200}
          height={750}
          decoding="async"
          className="anim absolute inset-0 h-full w-full object-cover select-none"
          style={{ animation: "orbit 70s linear infinite" }}
        />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={RING_2[variant]}
          alt=""
          width={1200}
          height={750}
          decoding="async"
          className="anim absolute inset-0 h-full w-full object-cover select-none"
          style={{ animation: "orbit 95s linear infinite reverse" }}
        />
      </div>

      {/* star dust */}
      <div
        className="absolute inset-0 opacity-40"
        style={{
          backgroundImage: STAR_TILE,
          backgroundSize: "520px 520px",
        }}
      />
    </div>
  );
}
