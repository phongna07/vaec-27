import { useId } from "react";

/** VAEC 2027 mark: an isometric "pivot" cube in the key-visual's warm glass palette. */
export function CubeMark({ className, title }: { className?: string; title?: string }) {
  const id = useId().replace(/:/g, "");
  return (
    <svg viewBox="0 0 32 32" className={className} role={title ? "img" : undefined} aria-hidden={title ? undefined : true} aria-label={title}>
      <defs>
        <linearGradient id={`t${id}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#FFF4E2" />
          <stop offset="1" stopColor="#FFB37A" />
        </linearGradient>
        <linearGradient id={`l${id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#FFC63A" />
          <stop offset="1" stopColor="#FF8A3D" />
        </linearGradient>
        <linearGradient id={`r${id}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#FF6A3D" />
          <stop offset="1" stopColor="#E5232F" />
        </linearGradient>
      </defs>
      <path d="M16 2.5 28.5 9.5 16 16.5 3.5 9.5Z" fill={`url(#t${id})`} />
      <path d="M3.5 9.5 16 16.5V30L3.5 23Z" fill={`url(#l${id})`} />
      <path d="M16 16.5 28.5 9.5V23L16 30Z" fill={`url(#r${id})`} />
      {/* puzzle seams */}
      <g fill="none" stroke="#fff" strokeOpacity=".75" strokeWidth=".7" strokeLinejoin="round">
        <path d="M9.75 6 22.25 13" />
        <path d="M9.75 13v13.5" />
        <path d="M3.5 16.25 9.75 19.75" />
        <path d="M22.25 13v13.5" />
        <path d="M22.25 19.75 28.5 16.25" />
      </g>
      <path d="M16 2.5 28.5 9.5 16 16.5 3.5 9.5Z" fill="none" stroke="#F2C4FF" strokeOpacity=".7" strokeWidth=".6" />
    </svg>
  );
}
