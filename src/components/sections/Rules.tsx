import { links, rules } from "@/content/site";
import { Brick } from "../Decor";
import { External, SectionHead } from "../Icons";
import { Faq } from "./Faq";

export function Rules() {
  return (
    <section id="rules" className="band relative isolate overflow-hidden" aria-labelledby="rules-title">
      <div aria-hidden className="blob top-40 -left-40 h-[420px] w-[420px] text-[#1442d1] opacity-20" />
      <Brick n={3} speed={1.4} className="top-[44%] right-[2%] w-[clamp(56px,6vw,92px)] opacity-90" />
      <Brick n={2} speed={2} className="top-[16%] right-[8%] w-[44px] opacity-60 max-sm:hidden" />
      <div className="wrap relative">
        <SectionHead id="rules-title" kicker="Rules & criteria" title={rules.title} />

        {/* the challenge */}
        <blockquote className="relative mt-10 max-w-[78ch] border-l-4 py-1 pl-6 text-[clamp(18px,1.7vw,22px)] leading-relaxed text-white" style={{ borderImage: "linear-gradient(180deg,#fcb64f,#fc2f4d) 1" }} data-reveal="up">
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
          </div>

          {/* judging criteria */}
          <div data-reveal="up" data-delay="0.1">
            <h3 className="font-display text-[clamp(24px,2.6vw,32px)] font-bold">Judging criteria</h3>
            <p className="mt-2 text-mist">{rules.criteriaNote}</p>
            <ul className="mt-6 grid gap-4">
              {rules.criteria.map((c, i) => (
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
                      /* each bar starts where the previous one ends, so together they fill 100% */
                      style={{ width: `${c.weight}%`, marginLeft: `${rules.criteria.slice(0, i).reduce((sum, x) => sum + x.weight, 0)}%`, background: "var(--g-sky)", boxShadow: "0 0 18px rgba(40,95,192,.6)" }}
                    />
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* submission details + resources */}
        <div className="glass edge mt-12 p-6 sm:p-8" data-reveal="up">
          <dl className="m-0 flex flex-wrap gap-x-12 gap-y-5">
            {rules.meta.map((m) => (
              <div key={m.k}>
                <dt className="text-[13px] font-semibold tracking-[0.08em] text-muted uppercase">{m.k}</dt>
                <dd className="m-0 mt-1.5 text-[15px] font-semibold text-white">
                  {m.href ? (
                    <a href={m.href} target="_blank" rel="noopener" className="text-peach">
                      {m.v}
                    </a>
                  ) : (
                    m.v ?? <span className="tba">To be announced</span>
                  )}
                </dd>
              </div>
            ))}
          </dl>
          <div className="mt-6 flex flex-wrap gap-3 border-t border-[var(--line)] pt-6">
            <a className="btn btn-primary" href={links.booklet} target="_blank" rel="noopener">
              Read the Booklet <External />
            </a>
            <a className="btn btn-ghost" href={links.rules} target="_blank" rel="noopener">
              Rules &amp; Privacy
            </a>
            <a className="btn btn-ghost" href={links.guide} target="_blank" rel="noopener">
              Watch the guide
            </a>
          </div>
        </div>

        {/* prizes & benefits */}
        <div className="mt-24">
          <p className="kicker" data-reveal="up">
            What you get
          </p>
          <h3 className="font-display text-[clamp(28px,3.4vw,42px)] font-extrabold" data-reveal="split">
            Prizes &amp; benefits
          </h3>
          <p className="mt-3 text-mist" data-reveal="up">
            The further you go, the more you get. Every tier includes everything in the tiers before it.
          </p>
          <div className="mt-10 grid items-end gap-4 md:grid-cols-3" data-reveal="blocks">
            {rules.tiers.map((t, i) => {
              const hot = i === rules.tiers.length - 1;
              return (
                <article
                  key={t.label}
                  className={`group relative overflow-hidden rounded-[22px] p-7 ${hot ? "md:min-h-[370px]" : `glass glass-hover ${i === 0 ? "md:min-h-[240px]" : "md:min-h-[300px]"}`}`}
                  style={hot ? { background: "linear-gradient(160deg,#ffb43e 0%,#f47d29 38%,#fc6c40 64%,#da3a41 100%)", boxShadow: "0 30px 70px -30px rgba(252,108,64,.75)" } : undefined}
                >
                  {hot && <span aria-hidden className="blob -top-20 -right-10 h-56 w-56 text-[#ffe4ab] opacity-40" />}
                  <span
                    aria-hidden
                    className={`absolute -right-1 -bottom-7 font-display text-[104px] leading-none font-extrabold select-none transition-colors duration-500 ${
                      hot ? "text-white/15" : "text-white/[.05] group-hover:text-white/[.09]"
                    }`}
                  >
                    0{i + 1}
                  </span>
                  <span className={`relative inline-block rounded-full px-3.5 py-1 font-display text-[13px] font-extrabold ${hot ? "bg-white text-red" : "bg-white/10 text-peach"}`}>{t.label}</span>
                  <h4 className="relative mt-4 font-display text-[22px] font-bold">{t.title}</h4>
                  <ul className="relative mt-4 grid gap-2.5 text-[15.5px]">
                    {t.items.map((it) => (
                      <li key={it.b} className={hot ? "text-white/90" : "text-mist"}>
                        <b className="text-white">{it.b}</b> {it.t} {it.tba && <span className={`tba ml-1 ${hot ? "!border-white/40 !bg-white/15 !text-white" : ""}`}>{it.tba}</span>}
                      </li>
                    ))}
                  </ul>
                </article>
              );
            })}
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
            <a href={links.rules} target="_blank" rel="noopener" className="mt-6 inline-flex items-center gap-2 font-semibold text-peach underline-offset-4 hover:underline">
              Read the full Rules &amp; Privacy <External />
            </a>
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
