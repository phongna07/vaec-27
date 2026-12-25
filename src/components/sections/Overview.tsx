import { overview, whyJoin } from "@/content/site";
import { Ribbon } from "../Decor";
import { SectionHead } from "../Icons";
import { Orbits } from "../Orbits";
import { Timeline } from "./Timeline";

const Tba = () => <span className="tba">To be announced</span>;

export function Overview() {
  return (
    <section id="overview" data-anim-scope="below" className="band relative isolate overflow-hidden bg-[var(--indigo-950)]" aria-labelledby="overview-title">
      <Orbits variant="soft" />
      <Ribbon className="top-[6%] right-[-14%] w-[min(520px,60vw)] opacity-50" />
      <div className="wrap relative">
        <div className="grid items-end gap-x-12 gap-y-5 tab:grid-cols-[minmax(0,1fr)_minmax(0,0.9fr)]">
          <SectionHead id="overview-title" kicker={overview.kicker} title={overview.title} />
          <p className="lead tab:pb-1.5" data-reveal="up">
            {overview.lead}
          </p>
        </div>

        <h3 className="kicker mt-14" data-reveal="up">About us</h3>
        <div className="mt-5 grid gap-4 md:grid-cols-2" data-reveal="blocks">
          {[
            ["Our mission", overview.mission],
            ["Our vision", overview.vision],
          ].map(([t, d], i) => (
            <article
              key={t}
              className="edge relative overflow-hidden rounded-[22px] p-8"
              style={{ ["--edge-fill" as string]: i === 0 ? "linear-gradient(150deg,#1e3fe0,#18136a 70%)" : "linear-gradient(150deg,#3b2fc4,#18136a 70%)" }}
            >
              <span aria-hidden className="blob -top-16 -right-16 h-48 w-48 text-[#1cd8ff] opacity-30" />
              <h4 className="relative font-display text-[24px] font-bold">{t}</h4>
              <p className="relative mt-3 text-[16.5px] text-[#dfe3ff]">{d}</p>
            </article>
          ))}
        </div>

        <div className="mt-14">
          <h3 className="kicker" data-reveal="up">{whyJoin.title}</h3>
          <p className="lead max-w-[65ch]" data-reveal="up">{whyJoin.lead}</p>
          <div className="mt-6 grid gap-4 md:grid-cols-3" data-reveal="blocks">
            {whyJoin.cards.map((card) => (
              <article key={card.title} className="glass edge p-7">
                <h4 className="font-display text-[22px] font-bold text-peach">{card.title}</h4>
                <p className="mt-3 text-mist">{card.text}</p>
              </article>
            ))}
          </div>
        </div>

        {/* timeline */}
        <div className="mt-14">
          <p className="kicker" data-reveal="up">
            Key dates
          </p>
          <h3 className="font-display text-[clamp(24px,2.8vw,34px)] font-bold" data-reveal="split">
            Your timeline
          </h3>
          <p className="mt-2 text-muted" data-reveal="up">
            The current stage lights up with a &ldquo;Now&rdquo; label.
          </p>
          <Timeline />
        </div>

        {/* who + format */}
        <div className="mt-14 grid gap-4 md:grid-cols-2" data-reveal="blocks">
          <div className="glass edge relative overflow-hidden p-7 sm:p-8">
            <span aria-hidden className="blob -top-20 -right-20 h-56 w-56 text-[#1aeefa] opacity-20" />
            <h3 className="relative font-display text-[24px] font-bold">Who can join</h3>
            <ul className="dots relative mt-5">
              {overview.whoCanJoin.map((x) => (
                <li key={x.text}>
                  {x.text} {x.tba && <Tba />}
                </li>
              ))}
            </ul>
          </div>
          <div className="glass edge relative overflow-hidden p-7 sm:p-8">
            <span aria-hidden className="blob -top-20 -right-20 h-56 w-56 text-[#f47d29] opacity-20" />
            <h3 className="relative font-display text-[24px] font-bold">Format</h3>
            <ol className="relative mt-5 grid gap-4">
              {overview.format.map((f, i) => (
                <li key={f.label} className="grid grid-cols-[34px_1fr] gap-3">
                  <span className="grid h-[30px] w-[30px] place-items-center rounded-lg border border-[var(--line-strong)] font-display text-[14px] font-bold text-peach">{i + 1}</span>
                  <p className="text-mist">
                    <b className="text-white">{f.label}:</b> {f.text} {f.tba && <Tba />}
                  </p>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </div>
    </section>
  );
}
