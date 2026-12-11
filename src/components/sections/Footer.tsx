import { contact, footer, links } from "@/content/site";
import { asset } from "@/lib/asset";
import { Arrow, Facebook, Mail, Phone, YouTube } from "../Icons";
import { Orbits } from "../Orbits";

export function Footer() {
  return (
    <footer id="contact" data-anim-scope="below" className="band relative isolate overflow-hidden !pb-10" style={{ background: "linear-gradient(180deg,#0b0838 0%,#120d55 100%)" }}>
      <Orbits />
      <div className="wrap relative">
        <div className="flex flex-col items-start justify-between gap-8 border-b border-white/15 pb-14 md:flex-row md:items-end">
          <div>
            <p className="pivot-word mb-6 max-w-[360px] !text-[18px]" data-reveal="up">
              PIVOT
            </p>
            <h2 className="chroma font-display text-[clamp(40px,6.4vw,84px)] leading-[1] font-extrabold tracking-[-0.035em]" data-reveal="split">
              {footer.headline}
            </h2>
          </div>
          <a className="btn btn-primary shrink-0 !min-h-[58px] !px-8 !text-[18px]" href={links.register} target="_blank" rel="noopener" data-reveal="up">
            Register Now <Arrow />
          </a>
        </div>

        <div className="grid gap-10 pt-12 sm:grid-cols-2 lg:grid-cols-[1.3fr_1fr_1fr_0.8fr]" data-reveal="blocks">
          <div>
            <div className="flex items-center gap-4">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={asset("/brand/vinnovation.svg")} alt="Vinnovation" width={445} height={93} className="h-6 w-auto" loading="lazy" />
              <span className="h-8 w-px bg-white/25" aria-hidden />
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={asset("/brand/vinuniversity.svg")} alt="VinUniversity" width={175} height={108} className="h-10 w-auto" loading="lazy" />
            </div>
            <p className="mt-5 max-w-[34ch] text-[15px] text-mist">VinUniversity Asian Entrepreneurship Competition 2027. Pivot the venture, brighten the future.</p>
          </div>

          <div>
            <h3 className="font-display text-[16px] font-bold tracking-wide text-[#ffb4b8]">Organized by</h3>
            <ul className="mt-4 grid gap-2 text-[15px] text-mist">
              {footer.organizedBy.map((o) => (
                <li key={o}>{o}</li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="font-display text-[16px] font-bold tracking-wide text-[#ffb4b8]">Contact</h3>
            <ul className="mt-4 grid gap-2.5 text-[15px] text-mist">
              <li>
                <a href={`mailto:${contact.email}`} className="inline-flex items-center gap-2 break-all no-underline hover:text-white">
                  <Mail className="h-4 w-4 shrink-0" /> {contact.email}
                </a>
              </li>
              {contact.phones.map((p) => (
                <li key={p.number}>
                  <a href={`tel:+84${p.number.replace(/\s/g, "").replace(/^0/, "")}`} className="inline-flex items-center gap-2 no-underline hover:text-white">
                    <Phone className="h-4 w-4 shrink-0" /> {p.number} ({p.name})
                  </a>
                </li>
              ))}
              <li>{contact.hours}</li>
              <li>{contact.languages}</li>
            </ul>
          </div>

          <div>
            <h3 className="font-display text-[16px] font-bold tracking-wide text-[#ffb4b8]">Follow us</h3>
            <div className="mt-4 flex gap-3">
              <a href={links.facebook} target="_blank" rel="noopener" aria-label="VAEC on Facebook" className="grid h-12 w-12 place-items-center rounded-full border border-white/20 transition-all hover:-translate-y-0.5 hover:border-white hover:bg-white hover:text-[#1877f2]">
                <Facebook />
              </a>
              <a href={links.youtube} target="_blank" rel="noopener" aria-label="VAEC on YouTube" className="grid h-12 w-12 place-items-center rounded-full border border-white/20 transition-all hover:-translate-y-0.5 hover:border-white hover:bg-white hover:text-[#ff0000]">
                <YouTube />
              </a>
            </div>
          </div>
        </div>

        <div className="mt-14 flex flex-wrap items-center justify-between gap-4 border-t border-white/10 pt-6 text-[14px] text-muted">
          <p>{footer.copyright}</p>
          <a href="#home" className="no-underline hover:text-white">
            Back to top ↑
          </a>
        </div>
      </div>
    </footer>
  );
}
