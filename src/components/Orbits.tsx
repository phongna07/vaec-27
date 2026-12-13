import { useId } from "react";

/**
 * Swirling orbit ribbons + "lens" field from the key visual.
 * Static layers and each rotating ring live in separate capped-size SVGs so
 * CSS rotation runs 100% on the GPU compositor (including Safari/iOS WebKit)
 * without blowing up texture sizes in tall sections.
 */
export function Orbits({ className = "", variant = "hero" }: { className?: string; variant?: "hero" | "soft" }) {
  const strong = variant === "hero";
  const uid = useId().replace(/:/g, "");
  const ribA = `rib-a-${uid}`;
  const ribB = `rib-b-${uid}`;
  const ribS = `rib-s-${uid}`;
  const lens = `lens-${uid}`;

  return (
    <div aria-hidden className={`pointer-events-none absolute inset-0 overflow-hidden ${className}`}>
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

      {/* capped-height orbit stage so tall sections never allocate oversized GPU textures */}
      <div className={`absolute inset-x-0 top-1/2 h-full -translate-y-1/2 ${strong ? "max-h-[1200px]" : "max-h-[1100px]"}`}>
        {/* Ring 1 — root SVG rotation is hardware-composited across Chromium & WebKit */}
        <svg
          className="anim absolute inset-0 h-full w-full overflow-visible will-change-transform"
          style={{ animation: "orbit 70s linear infinite" }}
          viewBox="0 0 1600 1000"
          preserveAspectRatio="xMidYMid slice"
        >
          <defs>
            <linearGradient id={ribA} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor="#1AEEFA" stopOpacity="0" />
              <stop offset=".35" stopColor="#1AEEFA" stopOpacity=".8" />
              <stop offset=".65" stopColor="#1442D1" stopOpacity=".9" />
              <stop offset="1" stopColor="#5865F2" stopOpacity="0" />
            </linearGradient>
          </defs>
          <ellipse cx="800" cy="500" rx="900" ry="420" transform="rotate(-18 800 500)" fill="none" stroke={`url(#${ribA})`} strokeWidth={strong ? 64 : 36} opacity={strong ? 0.14 : 0.08} />
          <ellipse cx="800" cy="500" rx="900" ry="420" transform="rotate(-18 800 500)" fill="none" stroke={`url(#${ribA})`} strokeWidth={strong ? 34 : 18} opacity={strong ? 0.24 : 0.12} />
          <ellipse cx="800" cy="500" rx="900" ry="420" transform="rotate(-18 800 500)" fill="none" stroke={`url(#${ribA})`} strokeWidth="2" opacity={strong ? 0.8 : 0.35} />
        </svg>

        {/* Ring 2 */}
        <svg
          className="anim absolute inset-0 h-full w-full overflow-visible will-change-transform"
          style={{ animation: "orbit 95s linear infinite reverse" }}
          viewBox="0 0 1600 1000"
          preserveAspectRatio="xMidYMid slice"
        >
          <defs>
            <linearGradient id={ribB} x1="1" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#BCC1FB" stopOpacity="0" />
              <stop offset=".5" stopColor="#52B5E9" stopOpacity=".8" />
              <stop offset="1" stopColor="#1AEEFA" stopOpacity="0" />
            </linearGradient>
          </defs>
          <ellipse cx="820" cy="520" rx="760" ry="560" transform="rotate(28 820 520)" fill="none" stroke={`url(#${ribB})`} strokeWidth={strong ? 92 : 42} opacity={strong ? 0.1 : 0.06} />
          <ellipse cx="820" cy="520" rx="760" ry="560" transform="rotate(28 820 520)" fill="none" stroke={`url(#${ribB})`} strokeWidth={strong ? 48 : 22} opacity={strong ? 0.16 : 0.09} />
          <ellipse cx="820" cy="520" rx="760" ry="560" transform="rotate(28 820 520)" fill="none" stroke={`url(#${ribB})`} strokeWidth="1.5" opacity={strong ? 0.6 : 0.3} />
        </svg>
      </div>

      {/* star dust */}
      <div
        className="absolute inset-0 opacity-40"
        style={{
          backgroundImage:
            "radial-gradient(1px 1px at 12% 22%, #fff, transparent), radial-gradient(1px 1px at 32% 72%, #d3d6f8, transparent), radial-gradient(1.5px 1.5px at 62% 12%, #fff, transparent), radial-gradient(1px 1px at 82% 62%, #d3d6f8, transparent), radial-gradient(1px 1px at 46% 46%, #fff, transparent), radial-gradient(1px 1px at 90% 88%, #fff, transparent), radial-gradient(1px 1px at 6% 80%, #d3d6f8, transparent)",
          backgroundSize: "520px 520px",
        }}
      />
    </div>
  );
}
