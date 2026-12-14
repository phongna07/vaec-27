import { asset } from "@/lib/asset";

/* Decorative pieces from the identity kit, reused across sections so every band
   shares the hero's visual language. All are aria-hidden and pointer-transparent. */

const BRICK_SIZE: Record<1 | 2 | 3 | 4, [number, number]> = { 1: [152, 132], 2: [75, 109], 3: [182, 233], 4: [77, 90] };

/** A floating glass brick ("Cục gạch") that drifts on scroll via `data-parallax`. */
export function Brick({ n, className = "", speed = 1.5 }: { n: 1 | 2 | 3 | 4; className?: string; speed?: number }) {
  const [w, h] = BRICK_SIZE[n];
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={asset(`/brand/kv/brick-${n}.webp`)} alt="" aria-hidden width={w} height={h} loading="lazy" decoding="async" data-parallax={speed} className={`pointer-events-none absolute z-0 h-auto select-none ${className}`} />
  );
}

/** The stylised background ribbon ("Cách điệu nền"), faded into the section edge. */
export function Ribbon({ className = "", flip = false }: { className?: string; flip?: boolean }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={asset("/brand/kv/ribbon.webp")}
      srcSet={`${asset("/brand/kv/ribbon-sm.webp")} 480w, ${asset("/brand/kv/ribbon.webp")} 900w`}
      sizes="(max-width: 900px) 60vw, 520px"
      alt=""
      aria-hidden
      width={900}
      height={1464}
      loading="lazy"
      decoding="async"
      className={`pointer-events-none absolute z-0 h-auto max-w-none select-none ${flip ? "-scale-x-100" : ""} ${className}`}
      style={{ maskImage: "linear-gradient(180deg, transparent, #000 25%, #000 70%, transparent)", WebkitMaskImage: "linear-gradient(180deg, transparent, #000 25%, #000 70%, transparent)" }}
    />
  );
}
