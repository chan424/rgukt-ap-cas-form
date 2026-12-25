import { APP_NAME, DEADLINE_LABEL } from "@/lib/cas/constants";
import { STEPS } from "@/lib/cas/guide";
import { useCas } from "@/lib/cas/store";
import { useEffect, useState } from "react";
import { Guide } from "./Guide";
import { StepLevel, StepPerson, StepStart } from "./steps-early";
import { StepSend, StepClose, StepScore } from "./steps-late";
import { StepResearch, StepService, StepTeaching } from "./steps-mid";

const PAGES = [StepStart, StepLevel, StepPerson, StepService, StepTeaching, StepResearch, StepScore, StepClose, StepSend];

export function Wizard() {
  const step = useCas((s) => s.step);
  useEffect(() => {
    void useCas.persist.rehydrate();
  }, []);
  return <Ready step={step} />;
}

function Ready({ step }: { step: number }) {
  const setStep = useCas((s) => s.setStep);
  const reset = useCas((s) => s.reset);
  const index = Math.min(Math.max(step, 0), PAGES.length - 1);
  const Page = PAGES[index];
  const [confirmClear, setConfirmClear] = useState(false);

  return (
    <div className="min-h-screen bg-bg text-ink">
      <header className="sticky top-0 z-20 border-b border-[#6d1420] bg-primary text-primary-fg">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3">
          <div>
            <p className="text-[11px] font-semibold tracking-[0.16em] uppercase text-primary-fg/75">Rajiv Gandhi University of Knowledge Technologies</p>
            <p className="font-serif text-xl leading-tight sm:text-2xl">{APP_NAME}</p>
          </div>
          <p className="hidden text-right text-xs leading-snug text-primary-fg/90 sm:block">
            Three sets to your Director
            <br />
            by {DEADLINE_LABEL}
          </p>
        </div>
        <nav className="flex gap-1 overflow-x-auto px-2 pb-2" aria-label="Sections of the form">
          {STEPS.map((item, itemIndex) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setStep(itemIndex)}
              className={`min-h-11 shrink-0 rounded-md px-3 text-sm ${itemIndex === index ? "bg-white/15 font-semibold" : "text-primary-fg/80"}`}
            >
              {itemIndex + 1}. {item.label}
            </button>
          ))}
        </nav>
      </header>

      <div className="mx-auto grid max-w-6xl gap-6 px-4 py-6 lg:grid-cols-[minmax(0,1fr)_320px]">
        <div className="min-w-0">
          <Page />
          <div className="mt-8 flex flex-wrap items-center gap-3 border-t border-line pt-4">
            <button type="button" disabled={index === 0} onClick={() => setStep(index - 1)} className="inline-flex min-h-11 items-center rounded-lg border border-line bg-surface px-4 text-sm font-semibold disabled:opacity-40">
              Back
            </button>
            {index < PAGES.length - 1 ? (
              <button type="button" onClick={() => setStep(index + 1)} className="inline-flex min-h-11 items-center rounded-lg bg-primary px-4 text-sm font-semibold text-primary-fg">
                Continue
              </button>
            ) : null}
            {confirmClear ? (
              <>
                <button type="button" className="inline-flex min-h-11 items-center rounded-lg bg-bad px-4 text-sm font-semibold text-white" onClick={() => { reset(); setConfirmClear(false); }}>
                  Clear the draft
                </button>
                <button type="button" className="inline-flex min-h-11 items-center px-3 text-sm" onClick={() => setConfirmClear(false)}>
                  Keep it
                </button>
              </>
            ) : (
              <button type="button" className="inline-flex min-h-11 items-center px-3 text-sm text-muted" onClick={() => setConfirmClear(true)}>
                Clear this draft
              </button>
            )}
          </div>
          <p className="mt-4 text-xs leading-relaxed text-muted">This page prepares your copies. It does not file them with the University or with the Campus Director.</p>
        </div>
        <aside className="min-w-0 lg:sticky lg:top-28 lg:self-start">
          <details open className="rounded-xl border border-line bg-surface/60 lg:border-0 lg:bg-transparent">
            <summary className="cursor-pointer px-4 py-3 text-sm font-semibold lg:hidden">Guide and written answers</summary>
            <div className="px-3 pb-3 lg:px-0 lg:pb-0">
              <Guide step={index} />
            </div>
          </details>
        </aside>
      </div>
    </div>
  );
}
