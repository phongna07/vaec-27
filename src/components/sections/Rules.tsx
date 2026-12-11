import { dates, links, rules } from "@/content/site";
import { External, SectionHead } from "../Icons";
import { Faq } from "./Faq";

export function Rules() {
  const criteria = [...rules.criteria].sort((a, b) => b.weight - a.weight);
  const max = Math.max(...criteria.map((c) => c.weight));

  return (
    <section id="rules" className="band relative isolate overflow-hidden" aria-labelledby="rules-title">
      <div aria-hidden className="blob top-40 -left-40 h-[420px] w-[420px] bg-[#2d5bff] opacity-20" />
      <div className="wrap relative">
        <SectionHead id="rules-title" kicker="Rules & criteria" title={rules.title} />

        {/* the challenge */}
        <blockquote className="relative mt-10 max-w-[78ch] border-l-4 py-1 pl-6 text-[clamp(18px,1.7vw,22px)] leading-relaxed text-white" style={{ borderImage: "linear-gradient(180deg,#ffc63a,#ff2e3b) 1" }} data-reveal="up">
          <b className="font-display">The challenge:</b> {rules.challenge}
        </blockquote>

        <div className="mt-16 grid gap-12 tab:grid-cols-2">
          {/* what to submit */}
          <div data-reveal="up">
            <h3 className="font-display text-[clamp(24px,2.6vw,32px)] font-bold">What to submit</h3>
            <p className="mt-2 text-mist">One pitch deck in English that covers:</p>
            <ol className="mt-5 grid gap-2.5">
              {rules.deck.map((d, i) => (
                <li key={d.name} className="grid grid-cols-[34px_1fr] gap-3">
                  <span className="grid h-[30px] w-[30px] place-items-center rounded-lg border border-[var(--line-strong)] font-display text-[14px] font-bold text-peach">{i + 1}</span>
                  <p className="text-mist">
                    <b className="text-white">{d.name}:</b> {d.text}
                  </p>
                </li>
              ))}
            </ol>
            <dl className="glass mt-6 grid grid-cols-[auto_1fr] gap-x-6 gap-y-2.5 p-5 text-[15px]">
              {rules.meta.map((m) => (
                <div key={m.k} className="contents">
                  <dt className="text-muted">{m.k}</dt>
                  <dd className="m-0 font-semibold text-white">
                    {m.k === "Submit via" && links.submit ? (
                      <a href={links.submit} target="_blank" rel="noopener" className="text-peach">
                        Submission form
                      </a>
                    ) : m.v ? (
                      m.k === "Deadline" ? dates.round1DeadlineLabel : m.v
                    ) : (
                      <span className="tba">To be announced</span>
                    )}
                  </dd>
                </div>
              ))}
            </dl>
            <div className="mt-6 flex flex-wrap gap-3">
              <a className="btn btn-primary" href={links.booklet} target="_blank" rel="noopener">
                Read the Booklet <External />
              </a>
              <a className="btn btn-ghost" href={links.examples} target="_blank" rel="noopener">
                See past examples
              </a>
              <a className="btn btn-ghost" href={links.guide} target="_blank" rel="noopener">
                Watch the guide
              </a>
            </div>
          </div>

          {/* judging criteria */}
          <div data-reveal="up" data-delay="0.1">
            <h3 className="font-display text-[clamp(24px,2.6vw,32px)] font-bold">Judging criteria</h3>
            <p className="mt-2 text-mist">{rules.criteriaNote}</p>
            <ul className="mt-6 grid gap-4">
              {criteria.map((c) => (
                <li key={c.name}>
                  <div className="mb-1.5 flex items-baseline justify-between gap-4">
                    <span className="text-[15.5px] text-white">{c.name}</span>
                    <b className="font-display text-[18px] font-bold text-white tabular-nums">
                      <span data-count={c.weight}>{c.weight}</span>%
                    </b>
                  </div>
                  <div className="h-2.5 overflow-hidden rounded-full bg-white/8">
                    <div
                      data-bar={c.weight}
                      className="h-full origin-left rounded-full"
                      style={{ width: `${(c.weight / max) * 100}%`, background: "linear-gradient(90deg,#2d5bff,#5b8cff 60%,#1cd8ff)", boxShadow: "0 0 18px rgba(45,91,255,.6)" }}
                    />
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* prize tiers */}
        <div className="mt-24">
          <p className="kicker" data-reveal="up">
            The further you go, the more you get
          </p>
          <h3 className="font-display text-[clamp(28px,3.4vw,42px)] font-extrabold" data-reveal="split">
            Prizes &amp; benefits
          </h3>
          <p className="mt-3 text-mist" data-reveal="up">
            Every tier includes everything in the tiers before it.
          </p>
          <div className="mt-10 grid items-end gap-4 md:grid-cols-3" data-reveal="blocks">
            {rules.tiers.map((t, i) => (
              <article
                key={t.label}
                className={`relative overflow-hidden rounded-[24px] p-7 ${
                  i === 0 ? "glass md:min-h-[240px]" : i === 1 ? "glass edge md:min-h-[300px]" : "md:min-h-[370px]"
                }`}
                style={i === 2 ? { background: "linear-gradient(160deg,#ff8a3d 0%,#e5232f 55%,#8a1240 100%)", boxShadow: "0 30px 70px -30px rgba(255,80,50,.75)" } : undefined}
              >
                {i === 2 && <span aria-hidden className="blob -top-20 -right-10 h-56 w-56 bg-[#ffe08a] opacity-40" />}
                <span className={`relative inline-block rounded-full px-3.5 py-1 font-display text-[13px] font-extrabold ${i === 2 ? "bg-white text-red" : i === 1 ? "bg-electric text-white" : "bg-white/10 text-lavender"}`}>{t.label}</span>
                <h4 className="relative mt-4 font-display text-[22px] font-bold">{t.title}</h4>
                <ul className="relative mt-4 grid gap-2.5">
                  {t.items.map((it) => (
                    <li key={it.b} className={`flex flex-wrap items-center gap-x-1.5 gap-y-1 ${i === 2 ? "text-white" : "text-mist"}`}>
                      <b className="text-white">{it.b}</b> {it.t} {it.tba && <span className={`tba ${i === 2 ? "!border-white/40 !bg-white/15 !text-white" : ""}`}>{it.tba}</span>}
                    </li>
                  ))}
                </ul>
              </article>
            ))}
          </div>
        </div>

        {/* rules + faq */}
        <div className="mt-24 grid gap-12 tab:grid-cols-2">
          <div data-reveal="up">
            <h3 className="font-display text-[clamp(24px,2.6vw,32px)] font-bold">Rules</h3>
            <ul className="dots mt-5">
              {rules.list.map((r) => (
                <li key={r}>{r}</li>
              ))}
            </ul>
          </div>
          <div data-reveal="up" data-delay="0.1">
            <h3 className="mb-3 font-display text-[clamp(24px,2.6vw,32px)] font-bold">FAQ</h3>
            <Faq />
          </div>
        </div>
      </div>
    </section>
  );
}
