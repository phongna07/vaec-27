import { whyJoin } from "@/content/site";

export function WhyJoin() {
  return (
    <section id="why" className="band relative isolate overflow-hidden" aria-labelledby="why-title" style={{ background: "linear-gradient(120deg, #e5232f 0%, #ff3d3b 35%, #ff6a3d 70%, #ff9a4a 100%)" }}>
      {/* drifting cube outlines */}
      <svg aria-hidden className="pointer-events-none absolute -top-10 -right-10 h-[420px] w-[420px] opacity-25" viewBox="0 0 100 100" data-parallax="0.25">
        <g fill="none" stroke="#fff" strokeWidth=".6">
          <path d="M50 8 88 30 50 52 12 30Z" />
          <path d="M12 30v42l38 22V52M88 30v42L50 94" />
          <path d="M31 19l38 22M31 41v42M69 41v42M12 51l38 22 38-22" strokeOpacity=".6" />
        </g>
      </svg>
      <div className="wrap relative">
        <div className="max-w-[760px]">
          <p className="kicker !text-white before:![background:#fff]" data-reveal="up">
            The opportunity
          </p>
          <h2 id="why-title" className="h-section font-extrabold text-white [text-shadow:-0.04em_0.03em_0_rgba(17,13,74,0.45)]" data-reveal="split">
            {whyJoin.title}
          </h2>
          <p className="mt-5 max-w-[60ch] text-[18px] text-[#fff1ea]" data-reveal="up">
            {whyJoin.lead}
          </p>
        </div>
        <div className="mt-12 grid gap-4 md:grid-cols-3" data-reveal="blocks">
          {whyJoin.cards.map((c, i) => (
            <article key={c.title} className="group relative overflow-hidden rounded-[22px] bg-white p-7 text-[#0d1b3e] shadow-[0_30px_60px_-30px_rgba(80,0,20,0.6)] transition-transform duration-500 hover:-translate-y-1.5">
              <span className="absolute -right-2 -bottom-8 font-display text-[120px] leading-none font-extrabold text-[#ffe8e2] transition-colors duration-500 select-none group-hover:text-[#ffd5c8]" aria-hidden>
                0{i + 1}
              </span>
              <h3 className="relative font-display text-[22px] font-bold text-red">{c.title}</h3>
              <p className="relative mt-3 text-[15.5px] text-[#4a5878]">{c.text}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
