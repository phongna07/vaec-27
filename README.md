# VIEC 2027 — Landing page

One-page site for the **VinUniversity International Entrepreneurship Competition 2027** (theme: _PIVOT_).
Next.js 16 (App Router) · Tailwind CSS 4 · React Three Fiber · GSAP + Lenis · d3-geo. Fully static, no backend.

## Run

```bash
pnpm install
pnpm dev      # http://localhost:3000
pnpm build    # static site → out/
```

`out/` is plain HTML/CSS/JS and can be uploaded to any static host (Netlify, GitHub Pages, Vercel, VinUni hosting, an S3 bucket…).

| Env var | Purpose |
| --- | --- |
| `NEXT_PUBLIC_SITE_URL` | Public origin for canonical and social sharing URLs. Defaults to `https://vaec-27.pages.dev`. |
| `NEXT_PUBLIC_BASE_PATH` | Only if hosted in a sub-folder, e.g. `/vaec2027` (GitHub Pages project sites) |

## Updating content

**Everything editable is in [`src/content/site.ts`](src/content/site.ts)**: links (Google Form, booklet, socials), dates, countdown targets, stats, Hall of Fame winners/videos/photos, timeline, criteria, prizes, FAQ, judges & mentors, footer.

- **Registration link**: change `links.register`. The QR code and the "Submit via" link are generated from it at build time.
- **"To be announced"**: leave a value `undefined` (e.g. `rules.meta[].v`, a person's `name`) to show the red TBA pill.
- **Hall of Fame**: shows one season (`hallOfFame`). Set `video.url` to the recap link. Save each photo in `public/hof/<year>/` as `<n>.webp` (1440px wide) and `<n>-sm.webp` (720px), then point `src` at it without the extension, e.g. `/hof/2026/1`.
- **People**: put photos in `public/people/` and set `photo: "/people/name.webp"`.
- **Timeline "Now" tag**: computed automatically from `start`/`end` (GMT+7).
- **Countdown**: counts to `dates.earlyBird`, then shows the Finals month (`dates.finalsLabel`).

## Where things live

| Path | What |
| --- | --- |
| `src/components/hero/CubeScene.tsx` | Interactive 3D PIVOT cube: follows the mouse, drag to spin (inertia), layers twist every few seconds, explodes slightly on scroll |
| `src/lib/map.ts`, `src/app/map/asia.svg/route.ts` | Real Natural Earth map, projected at build time into a static `/map/asia.svg` |
| `src/components/sections/RouteMap.tsx` | Animated flight routes into Hanoi |
| `src/components/Motion.tsx` | Smooth scroll + all scroll reveals (`data-reveal="split" \| "up" \| "blocks" \| "scale"`, `data-count`, `data-bar`, `data-parallax`, `data-timeline`) |
| `src/app/globals.css` | Design tokens (colours from the key visual), buttons, glass cards, chroma headline effect |
| `public/brand/` | Vinnovation and VinUniversity logos, traced from the key visual (white SVG + PNG). Swap in the official files if you have them |

Visitors with "reduce motion" turned on get no smooth scroll, reveals, twisting or pulsing, and all content stays visible.
