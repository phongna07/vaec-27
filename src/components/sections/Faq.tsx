"use client";

import { useId, useState } from "react";
import { faq } from "@/content/site";

/** Accordion: one answer open at a time, + / − indicator, animated height via CSS grid rows. */
export function Faq() {
  const [open, setOpen] = useState<number | null>(0);
  const uid = useId();
  return (
    <div className="divide-y divide-[var(--line)] border-y border-[var(--line)]">
      {faq.map((f, i) => {
        const isOpen = open === i;
        return (
          <div key={f.q}>
            <h4 className="m-0">
              <button
                type="button"
                id={`${uid}-q${i}`}
                aria-expanded={isOpen}
                aria-controls={`${uid}-a${i}`}
                onClick={() => setOpen(isOpen ? null : i)}
                className="flex w-full items-center justify-between gap-4 py-5 text-left font-sans text-[17px] font-semibold text-white transition-colors hover:text-peach"
              >
                {f.q}
                <span
                  aria-hidden
                  className={`relative grid h-8 w-8 shrink-0 place-items-center rounded-full border transition-all duration-300 ${isOpen ? "rotate-180 border-peach bg-peach/15" : "border-white/25"}`}
                >
                  <span className="absolute h-[2px] w-3 rounded bg-current" />
                  <span className={`absolute h-3 w-[2px] rounded bg-current transition-transform duration-300 ${isOpen ? "scale-y-0" : ""}`} />
                </span>
              </button>
            </h4>
            <div
              id={`${uid}-a${i}`}
              role="region"
              aria-labelledby={`${uid}-q${i}`}
              className={`grid transition-[grid-template-rows,opacity] duration-400 ease-[cubic-bezier(.2,.8,.2,1)] ${isOpen ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"}`}
            >
              <div className="overflow-hidden">
                <p className="pb-5 text-mist">
                  {f.a} {f.tba && <span className="tba">To be announced</span>}
                </p>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
