import { landSvg } from "@/lib/map";

export const dynamic = "force-static";

/** Static land layer for the route map, generated at build time (kept out of the HTML payload). */
export function GET() {
  return new Response(landSvg(), { headers: { "Content-Type": "image/svg+xml" } });
}
