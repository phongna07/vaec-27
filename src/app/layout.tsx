import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { hero } from "@/content/site";
import { asset } from "@/lib/asset";
import "./globals.css";

/**
 * Brand typefaces from the VAEC 2027 identity kit (subset to Latin + Vietnamese, woff2).
 * BD Lifeless Grotesk (CC BY-SA 4.0) for display, Google Sans Flex (OFL 1.1) for text.
 */
const display = localFont({
  variable: "--font-lifeless",
  display: "swap",
  preload: false,
  src: [
    { path: "./fonts/lifeless-semibold.woff2", weight: "600", style: "normal" },
    { path: "./fonts/lifeless-bold.woff2", weight: "700", style: "normal" },
    { path: "./fonts/lifeless-extrabold.woff2", weight: "800", style: "normal" },
  ],
  /* The font ships with ascent 720 / descent 200 against 700-unit caps, so caps sit
     ~0.09em high in their line box (numbers hug the top of tiles, buttons look off-centre).
     ascent − descent = cap height (900 − 200 = 700) centres caps in tight line boxes. */
  declarations: [
    { prop: "ascent-override", value: "90%" },
    { prop: "descent-override", value: "20%" },
    { prop: "line-gap-override", value: "0%" },
  ],
});
const text = localFont({
  variable: "--font-gsf",
  display: "swap",
  preload: false,
  src: [
    { path: "./fonts/gsf-light.woff2", weight: "300", style: "normal" },
    { path: "./fonts/gsf-regular.woff2", weight: "400", style: "normal" },
    { path: "./fonts/gsf-medium.woff2", weight: "500", style: "normal" },
    { path: "./fonts/gsf-semibold.woff2", weight: "600", style: "normal" },
    { path: "./fonts/gsf-bold.woff2", weight: "700", style: "normal" },
  ],
});

const siteUrl = new URL(asset("/"), process.env.NEXT_PUBLIC_SITE_URL || "https://vaec-27.pages.dev");
const title = `${hero.title} · ${hero.fullName}`;
const socialTitle = `${hero.title} | High School Entrepreneurship Competition`;
const description =
  "High school students across Asia-Pacific, from Grade 9 up, can take six free online classes and compete for a chance to pitch at VinUniversity.";

const shareImage = {
  url: new URL("brand/vaec-2027-share.png", siteUrl),
  alt: "VAEC 2027 — VinUniversity Asian High School Entrepreneurship Competition",
  width: 1200,
  height: 630,
  type: "image/png",
};

export const metadata: Metadata = {
  metadataBase: siteUrl,
  alternates: { canonical: siteUrl },
  title,
  description,
  openGraph: {
    title: socialTitle,
    description,
    url: siteUrl,
    images: [shareImage],
    type: "website",
    siteName: hero.title,
    locale: "en_US",
  },
  twitter: { card: "summary_large_image", title: socialTitle, description, images: [shareImage] },
};

export const viewport: Viewport = {
  themeColor: "#0d0a30",
  colorScheme: "dark",
};

/**
 * Runs before first paint: flags JS so reveal-on-scroll elements start hidden.
 * Safety net: if the animation layer never boots, content is shown after 3.5s.
 */
const bootScript = `(function(){var d=document.documentElement;d.classList.add('js');setTimeout(function(){if(!window.__vaecReveal){d.classList.remove('js')}},3500)})();`;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${display.variable} ${text.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: bootScript }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
