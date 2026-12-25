import QRCode from "qrcode";
import { links, registration } from "@/content/site";
import { Brick } from "../Decor";
import { Check, External } from "../Icons";

/** QR code is generated at build time from the Google Form link — always in sync with `links.register`. */
export async function Register() {
  const qr = await QRCode.toString(links.register, { type: "svg", margin: 0, errorCorrectionLevel: "M", color: { dark: "#141552", light: "#ffffff" } });

  return (
    <section id="register" data-anim-scope="below" className="band relative isolate" aria-labelledby="register-title">
      <Brick n={3} speed={1.2} className="top-[4%] right-[max(2vw,8px)] z-10 w-[clamp(64px,7vw,104px)]" />
      <Brick n={1} speed={2} className="bottom-[2%] left-[max(1.5vw,6px)] z-10 w-[clamp(52px,5vw,84px)]" />
      <div className="wrap">
        <div
          className="edge relative isolate grid items-center gap-10 overflow-hidden rounded-[28px] p-[clamp(24px,5vw,64px)] md:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]"
          style={{ ["--edge-fill" as string]: "linear-gradient(135deg, #1436ac 0%, #1442d1 38%, #285fc0 72%, #52b5e9 100%)" }}
          data-reveal="up"
        >
          <div aria-hidden className="blob -top-24 -right-24 h-80 w-80 text-[#1aeefa] opacity-40" />
          <div aria-hidden className="blob -bottom-32 left-1/3 h-80 w-80 text-[#f47d29] opacity-25" />

          <div className="relative">
            <p className="kicker !text-white/90" data-reveal="up">
              Round 1 · open now
            </p>
            <h2 id="register-title" className="h-section chroma font-extrabold" data-reveal="split">
              {registration.title}
            </h2>
            <p className="mt-5 max-w-[56ch] text-[18px] text-white/90" data-reveal="up">
              {registration.text}
            </p>
            <p className="mt-7 font-display text-[17px] font-bold" data-reveal="up">
              Before you register, have ready:
            </p>
            <ul className="mt-4 grid gap-3" data-reveal="blocks">
              {registration.checklist.map((item) => (
                <li key={item} className="flex items-start gap-3 text-white/95">
                  <span className="mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-full bg-white text-electric">
                    <Check className="h-3.5 w-3.5" />
                  </span>
                  {item}
                </li>
              ))}
            </ul>
            <p className="mt-6 text-[14px] text-white/75" data-reveal="up">
              {registration.consent}{" "}
              <a href={links.rules} target="_blank" rel="noopener" className="font-semibold text-white underline underline-offset-4">
                Read the Rules &amp; Privacy
              </a>
            </p>
          </div>

          <div className="relative mx-auto w-full max-w-[340px] rounded-[24px] bg-white p-6 text-center text-indigo-900 shadow-[0_40px_80px_-30px_rgba(13,10,48,0.8)]" data-reveal="up" data-delay="0.2">
            <div className="relative mx-auto mb-4 w-full max-w-[220px]">
              <div className="aspect-square w-full [&>svg]:h-full [&>svg]:w-full" role="img" aria-label="QR code that opens the VIEC 2027 registration form" dangerouslySetInnerHTML={{ __html: qr }} />
              {/* scanning beam */}
              <span aria-hidden className="anim pointer-events-none absolute inset-x-0 top-0 h-10 bg-gradient-to-b from-transparent via-[rgba(244,125,41,0.35)] to-transparent [animation:scan_2.6s_ease-in-out_infinite]" />
            </div>
            <b className="block font-display text-[19px] font-bold">Scan to register</b>
            <span className="mt-1 block text-[14px] text-[#55598f]">Takes about 5 minutes</span>
            <a className="btn btn-primary mt-5 w-full" href={links.register} target="_blank" rel="noopener">
              Open the Google Form <External />
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
