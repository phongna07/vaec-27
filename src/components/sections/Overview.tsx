import { organizers, overview } from "@/content/site";
import { SectionHead } from "../Icons";
import { Orbits } from "../Orbits";
import { Timeline } from "./Timeline";

const Sub = ({ children, kicker }: { children: React.ReactNode; kicker?: string }) => (
  <div className="mb-6">
    {kicker && (
      <p className="kicker" data-reveal="up">
        {kicker}
      </p>
    )}
    <h3 className="font-display text-[clamp(24px,2.8vw,34px)] font-bold" data-reveal="split">
      {children}
    </h3>
  </div>
);

export function Overview() {
  return (
    <section id="overview" data-anim-scope="below" className="band relative isolate overflow-hidden bg-[var(--indigo-950)]" aria-labelledby="overview-title">
      <Orbits variant="soft" />
      <div className="wrap relative">
        <SectionHead id="overview-title" kicker={overview.kicker} title={overview.title} lead={overview.lead} />

        {/* mission & vision */}
        <div className="mt-12 grid gap-4 md:grid-cols-2" data-reveal="blocks">
          {[
            ["Our mission", overview.mission],
            ["Our vision", overview.vision],
          ].map(([t, d], i) => (
            <article
              key={t}
              className="edge relative overflow-hidden rounded-[22px] p-8"
              style={{ background: i === 0 ? "linear-gradient(150deg,#1e3fe0,#18136a 70%)" : "linear-gradient(150deg,#3b2fc4,#18136a 70%)" }}
            >
              <span aria-hidden className="blob -top-16 -right-16 h-48 w-48 bg-[#1cd8ff] opacity-30" />
              <h3 className="relative font-display text-[24px] font-bold">{t}</h3>
              <p className="relative mt-3 text-[16.5px] text-[#dfe3ff]">{d}</p>
            </article>
          ))}
        </div>

        {/* values */}
        <div className="mt-20">
          <Sub kicker="Our values">What VAEC stands for</Sub>
          <div className="grid grid-cols-2 gap-3 tab:grid-cols-5" data-reveal="blocks">
            {overview.values.map((v) => (
              <div key={v.name} className="glass glass-hover relative overflow-hidden p-5 max-tab:last:col-span-2" style={{ borderTop: `3px solid ${v.color}` }}>
                <span
                  aria-hidden
                  className="pointer-events-none absolute -top-16 -right-16 h-40 w-40 rounded-full opacity-30"
                  style={{ background: `radial-gradient(circle, ${v.color} 0%, transparent 70%)` }}
                />
                <b className="relative block font-display text-[20px] font-bold" style={{ color: v.color }}>
                  {v.name}
                </b>
                <span className="relative mt-1.5 block text-[14.5px] text-mist">{v.text}</span>
              </div>
            ))}
          </div>
        </div>

        {/* momentum + why vietnam */}
        <div className="mt-20 grid gap-10 border-t border-[var(--line)] pt-16 md:grid-cols-2">
          <div data-reveal="up">
            <h3 className="font-display text-[26px] font-bold">Asia-Pacific momentum</h3>
            <p className="mt-3 text-mist">{overview.momentum}</p>
          </div>
          <div data-reveal="up" data-delay="0.1">
            <h3 className="font-display text-[26px] font-bold">Why Vietnam</h3>
            <p className="mt-3 text-mist">{overview.whyVietnam}</p>
          </div>
        </div>

        {/* timeline */}
        <div className="mt-20 border-t border-[var(--line)] pt-16">
          <Sub kicker="Key dates">Your timeline</Sub>
          <p className="-mt-3 text-muted" data-reveal="up">
            The current stage lights up with a &ldquo;Now&rdquo; label.
          </p>
          <Timeline />
        </div>

        {/* who + format */}
        <div className="mt-16 grid gap-4 md:grid-cols-2" data-reveal="blocks">
          <div className="glass p-7">
            <h3 className="font-display text-[24px] font-bold">Who can join</h3>
            <ul className="dots mt-4">
              {overview.whoCanJoin.map((x) => (
                <li key={x}>{x}</li>
              ))}
            </ul>
          </div>
          <div className="glass p-7">
            <h3 className="font-display text-[24px] font-bold">Format</h3>
            <ul className="dots mt-4">
              {overview.format.map((f) => (
                <li key={f.label}>
                  <b className="text-white">{f.label}:</b> {f.text} {f.tba && <span className="tba">To be announced</span>}
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* learning series */}
        <div className="mt-20 border-t border-[var(--line)] pt-16">
          <Sub kicker="Free for every team">{overview.learning.title}</Sub>
          <p className="-mt-3 max-w-[64ch] text-mist" data-reveal="up">
            {overview.learning.lead}
          </p>
          <div className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-3" data-reveal="blocks">
            {overview.learning.classes.map((c, i) => (
              <article key={c.title} className="glass glass-hover group flex gap-4 p-6">
                <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl font-display text-[18px] font-extrabold text-[#1a0b2e]" style={{ background: "var(--warm)" }}>
                  {String(i + 1).padStart(2, "0")}
                </span>
                <div>
                  <h4 className="font-display text-[19px] font-bold">{c.title}</h4>
                  <p className="mt-1 text-[15px] text-mist">{c.text}</p>
                </div>
              </article>
            ))}
          </div>
        </div>

        {/* who runs VAEC */}
        <div className="mt-20 border-t border-[var(--line)] pt-16">
          <Sub kicker="The team">Who runs VAEC</Sub>
          <p className="-mt-3 max-w-[70ch] text-mist" data-reveal="up">
            {organizers.text}
          </p>
          <div className="mt-8 grid gap-3 md:grid-cols-3" data-reveal="blocks">
            {organizers.people.map((p) => (
              <div key={p.name} className="glass glass-hover grid grid-cols-[56px_1fr] items-start gap-4 p-5">
                <span className="grid h-14 w-14 place-items-center rounded-full font-display text-[18px] font-extrabold" style={{ background: "linear-gradient(140deg,#2d5bff,#5a4fe6)" }}>
                  {p.initials}
                </span>
                <div>
                  <b className="block font-display text-[17px] font-bold">{p.name}</b>
                  <span className="mt-1 block text-[14.5px] text-mist">{p.text}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
