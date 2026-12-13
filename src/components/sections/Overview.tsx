import { overview } from "@/content/site";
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
            <span aria-hidden className="blob -top-20 -right-20 h-56 w-56 bg-[#1aeefa] opacity-20" />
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
            <span aria-hidden className="blob -top-20 -right-20 h-56 w-56 bg-[#f47d29] opacity-20" />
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
