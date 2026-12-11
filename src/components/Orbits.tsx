/** Swirling orbit ribbons + "lens" field from the key visual, drawn in SVG (sharp at any size). */
export function Orbits({ className = "", variant = "hero" }: { className?: string; variant?: "hero" | "soft" }) {
  const strong = variant === "hero";
  return (
    <div aria-hidden className={`pointer-events-none absolute inset-0 overflow-hidden ${className}`}>
      {/* colour field */}
      <div
        className="absolute inset-0"
        style={{
          background: strong
            ? "radial-gradient(60% 55% at 72% 42%, rgba(45,91,255,0.55), transparent 70%), radial-gradient(45% 50% at 0% 100%, rgba(28,216,255,0.55), transparent 70%), radial-gradient(50% 40% at 55% 105%, rgba(90,79,230,0.7), transparent 70%), radial-gradient(40% 45% at 100% 0%, rgba(30,63,224,0.6), transparent 70%), linear-gradient(180deg, #0b0838 0%, #120d55 60%, #0d0a45 100%)"
            : "radial-gradient(50% 50% at 85% 20%, rgba(45,91,255,0.28), transparent 70%), radial-gradient(40% 40% at 5% 90%, rgba(28,216,255,0.18), transparent 70%)",
        }}
      />
      <svg className="absolute inset-0 h-full w-full" viewBox="0 0 1600 1000" preserveAspectRatio="xMidYMid slice">
        <defs>
          <linearGradient id={`rib-a-${variant}`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#1CD8FF" stopOpacity="0" />
            <stop offset=".35" stopColor="#1CD8FF" stopOpacity=".8" />
            <stop offset=".65" stopColor="#2D5BFF" stopOpacity=".9" />
            <stop offset="1" stopColor="#5A4FE6" stopOpacity="0" />
          </linearGradient>
          <linearGradient id={`rib-b-${variant}`} x1="1" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#B6B2FF" stopOpacity="0" />
            <stop offset=".5" stopColor="#5B8CFF" stopOpacity=".8" />
            <stop offset="1" stopColor="#1CD8FF" stopOpacity="0" />
          </linearGradient>
          <radialGradient id={`lens-${variant}`} cx=".5" cy=".5" r=".5">
            <stop offset="0" stopColor="#0b0838" stopOpacity=".95" />
            <stop offset=".7" stopColor="#120d55" stopOpacity=".75" />
            <stop offset="1" stopColor="#120d55" stopOpacity="0" />
          </radialGradient>
          <filter id={`glow-${variant}`} x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="6" />
          </filter>
        </defs>

        {strong && <ellipse cx="560" cy="430" rx="620" ry="380" transform="rotate(-14 560 430)" fill={`url(#lens-${variant})`} />}

        <g className="anim" style={{ transformOrigin: "800px 500px", animation: "orbit 70s linear infinite" }}>
          <ellipse cx="800" cy="500" rx="900" ry="420" transform="rotate(-18 800 500)" fill="none" stroke={`url(#rib-a-${variant})`} strokeWidth={strong ? 46 : 26} opacity={strong ? 0.35 : 0.18} filter={`url(#glow-${variant})`} />
          <ellipse cx="800" cy="500" rx="900" ry="420" transform="rotate(-18 800 500)" fill="none" stroke={`url(#rib-a-${variant})`} strokeWidth="2" opacity={strong ? 0.8 : 0.35} />
        </g>
        <g className="anim" style={{ transformOrigin: "800px 500px", animation: "orbit 95s linear infinite reverse" }}>
          <ellipse cx="820" cy="520" rx="760" ry="560" transform="rotate(28 820 520)" fill="none" stroke={`url(#rib-b-${variant})`} strokeWidth={strong ? 70 : 30} opacity={strong ? 0.22 : 0.12} filter={`url(#glow-${variant})`} />
          <ellipse cx="820" cy="520" rx="760" ry="560" transform="rotate(28 820 520)" fill="none" stroke={`url(#rib-b-${variant})`} strokeWidth="1.5" opacity={strong ? 0.6 : 0.3} />
        </g>
        {strong && (
          <path d="M-100 820 C 300 640, 700 980, 1100 760 S 1700 640, 1800 720" fill="none" stroke={`url(#rib-a-${variant})`} strokeWidth="90" opacity=".18" filter={`url(#glow-${variant})`} />
        )}
      </svg>
      {/* star dust */}
      <div
        className="absolute inset-0 opacity-40"
        style={{
          backgroundImage:
            "radial-gradient(1px 1px at 12% 22%, #fff, transparent), radial-gradient(1px 1px at 32% 72%, #cfd6ff, transparent), radial-gradient(1.5px 1.5px at 62% 12%, #fff, transparent), radial-gradient(1px 1px at 82% 62%, #cfd6ff, transparent), radial-gradient(1px 1px at 46% 46%, #fff, transparent), radial-gradient(1px 1px at 90% 88%, #fff, transparent), radial-gradient(1px 1px at 6% 80%, #cfd6ff, transparent)",
          backgroundSize: "520px 520px",
        }}
      />
    </div>
  );
}
