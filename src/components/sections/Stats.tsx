import { stats } from "@/content/site";
import { SectionHead } from "../Icons";

export function Stats() {
  return (
    <section id="achievements" className="band" aria-labelledby="achievements-title">
      <div className="wrap">
        <SectionHead
          id="achievements-title"
          kicker="Since 2025"
          title="Built on a strong start"
          lead="VAEC began at VinUniversity in April 2025 with one goal: give high school students a real way to turn bold ideas into ventures, with guidance from experienced advisors."
        />
        <div className="mt-12 grid grid-cols-1 gap-px overflow-hidden rounded-[22px] border border-[var(--line)] bg-[var(--line)] sm:grid-cols-2 lg:grid-cols-6" data-reveal="blocks">
          {stats.map((s, i) => (
            <div
              key={s.label}
              className={`stat group relative bg-[var(--indigo-950)] p-6 transition-colors duration-300 hover:bg-[var(--indigo-900)] sm:p-8 ${i < 2 ? "lg:col-span-3" : "lg:col-span-2"} ${
                i === stats.length - 1 && stats.length % 2 ? "sm:max-lg:col-span-2" : ""
              }`}
            >
              <b className="stat-num block font-display text-[clamp(40px,4.6vw,64px)] leading-none font-extrabold tracking-[-0.02em] whitespace-nowrap">
                {s.prefix}
                {s.value !== undefined ? <span data-count={s.value}>{s.value.toLocaleString("en-US")}</span> : s.display}
                {s.suffix && <span className="text-[0.55em]">{s.suffix}</span>}
              </b>
              <span className="mt-4 block text-[15px] text-mist">{s.label}</span>
              <span aria-hidden className="absolute inset-x-6 bottom-0 h-[2px] origin-left scale-x-0 bg-[var(--warm)] transition-transform duration-500 group-hover:scale-x-100" style={{ background: "var(--warm)" }} />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
