import { Motion } from "@/components/Motion";
import { Nav } from "@/components/Nav";
import { Footer } from "@/components/sections/Footer";
import { HallOfFame } from "@/components/sections/HallOfFame";
import { Hero } from "@/components/sections/Hero";
import { Overview } from "@/components/sections/Overview";
import { People } from "@/components/sections/People";
import { Register } from "@/components/sections/Register";
import { RouteMap } from "@/components/sections/RouteMap";
import { Rules } from "@/components/sections/Rules";
import { Stats } from "@/components/sections/Stats";
import { WhyJoin } from "@/components/sections/WhyJoin";

export default function Home() {
  return (
    <>
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[100] focus:rounded-full focus:bg-white focus:px-4 focus:py-2 focus:text-indigo-900">
        Skip to content
      </a>
      <Nav />
      <main id="main">
        <Hero />
        <RouteMap />
        <Register />
        <Stats />
        <HallOfFame />
        <WhyJoin />
        <Overview />
        <Rules />
        <People />
      </main>
      <Footer />
      <Motion />
    </>
  );
}
