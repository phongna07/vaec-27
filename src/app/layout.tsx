import type { Metadata, Viewport } from "next";
import { Inter, Outfit } from "next/font/google";
import "./globals.css";

const outfit = Outfit({ variable: "--font-outfit", subsets: ["latin"], weight: ["500", "600", "700", "800"] });
const inter = Inter({ variable: "--font-inter", subsets: ["latin", "vietnamese"], weight: ["400", "500", "600"] });

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
const title = "VAEC 2027 · VinUniversity Asian Entrepreneurship Competition";
const description =
  "Pivot the venture, brighten the future. A free entrepreneurship learning and pitching competition for high school students from Grade 9 upward across Vietnam and the Asia-Pacific. Finals at VinUniversity, April 10, 2027.";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title,
  description,
  openGraph: { title, description, type: "website", siteName: "VAEC 2027", locale: "en_US" },
  twitter: { card: "summary_large_image", title, description },
};

export const viewport: Viewport = {
  themeColor: "#07062a",
  colorScheme: "dark",
};

/**
 * Runs before first paint: flags JS so reveal-on-scroll elements start hidden.
 * Safety net: if the animation layer never boots, content is shown after 3.5s.
 */
const bootScript = `(function(){var d=document.documentElement;d.classList.add('js');setTimeout(function(){if(!window.__vaecReveal){d.classList.remove('js')}},3500)})();`;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${outfit.variable} ${inter.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: bootScript }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
