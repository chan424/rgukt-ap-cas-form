import { CAMPUSES, DEADLINE_LABEL, DEPARTMENTS, TRACKS, daysUntilDeadline } from "@/lib/cas/constants";
import { faqsFor } from "@/lib/cas/guide";
import { eligibility, formatDate, presentPayFor } from "@/lib/cas/rules";
import { useCas } from "@/lib/cas/store";
import type { Check, TrackId } from "@/lib/cas/types";
import { useState } from "react";
import { Callout, Field, SelectInput, TextInput } from "./ui";

function Checks({ checks }: { checks: Check[] }) {
  return (
    <ul className="space-y-2">
      {checks.map((check) => (
        <li key={check.id} className="rounded-lg border border-line bg-surface px-3 py-3">
          <p className={`text-sm font-semibold ${check.ok === true ? "text-good" : check.ok === false ? "text-bad" : "text-warn"}`}>
            {check.ok === true ? "Met on these entries" : check.ok === false ? "Not met on these entries" : "Still to fill"} — {check.label}
          </p>
          <p className="mt-1 text-xs leading-relaxed text-muted">{check.detail}</p>
        </li>
      ))}
    </ul>
  );
}

export function StepStart() {
  const form = useCas((s) => s.form);
  const update = useCas((s) => s.update);
  const loadExample = useCas((s) => s.loadExample);
  const [query, setQuery] = useState("");
  const days = daysUntilDeadline();
  const gmail = form.gmail.trim();
  const looksGmail = /@gmail\.com$/i.test(gmail) || /@googlemail\.com$/i.test(gmail);
  const setGmail = (value: string) =>
    update((current) => ({
      ...current,
      gmail: value,
      general: {
        ...current.general,
        email: !current.general.email || current.general.email === current.gmail ? value : current.general.email,
      },
    }));

  return (
    <div className="space-y-5">
      <div>
        <p className="text-xs font-semibold tracking-wide text-accent uppercase">Open to every faculty member</p>
        <h1 className="mt-1 font-serif text-3xl font-semibold text-ink">Fill the CAS proforma with the rules beside it</h1>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted">
          For the renewed Career Advancement Scheme at RGUKT Andhra Pradesh. The screen explains each part, checks the University conditions, and at the end builds a Word file and a PDF for the Gmail you enter.
        </p>
      </div>
      <div className="grid gap-3 sm:grid-cols-3">
        <Callout tone="info" title="Eligibility cut-off">
          On or before 31 December 2024. A later date is outside this notice.
        </Callout>
        <Callout tone={days === 0 ? "bad" : "warn"} title="Hard copies">
          {days === 0 ? "The notified last date has passed." : `${days} days left.`} Director of your campus, {DEADLINE_LABEL}. Three sets and a soft copy.
        </Callout>
        <Callout tone="info" title="Which rules">
          UGC only. Not AICTE. G.O.Ms.No.14, G.O.Ms.No.20 and the UGC note of 6 June 2024.
        </Callout>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Your Gmail" hint="The Word file and the PDF are sent here. A campus or other inbox also works, but the notice asked faculty to use mail they open.">
          <TextInput type="email" autoComplete="email" inputMode="email" placeholder="name@gmail.com" value={form.gmail} onChange={(event) => setGmail(event.target.value)} />
        </Field>
        <Field label="Mobile">
          <TextInput inputMode="tel" value={form.general.mobile} onChange={(event) => update((current) => ({ ...current, general: { ...current.general, mobile: event.target.value } }))} />
        </Field>
        <Field label="Name, as it should be printed">
          <TextInput
            value={form.general.name}
            onChange={(event) => update((current) => ({ ...current, general: { ...current.general, name: event.target.value.toUpperCase() } }))}
            placeholder="IN BLOCK LETTERS"
          />
        </Field>
        <Field label="Campus">
          <SelectInput value={form.general.campus} onChange={(event) => update((current) => ({ ...current, general: { ...current.general, campus: event.target.value } }))}>
            <option value="">Select campus</option>
            {CAMPUSES.map((campus) => (
              <option key={campus}>{campus}</option>
            ))}
          </SelectInput>
        </Field>
        <Field label="Department">
          <SelectInput value={form.general.department} onChange={(event) => update((current) => ({ ...current, general: { ...current.general, department: event.target.value } }))}>
            <option value="">Select department</option>
            {DEPARTMENTS.map((department) => (
              <option key={department}>{department}</option>
            ))}
          </SelectInput>
        </Field>
        <Field label="Regulation you want to be considered under" hint="The 6 June 2024 amendment allows the 2010 set only if you had qualified, or were likely to qualify, by 31 December 2024. Confirm the choice with the campus.">
          <SelectInput value={form.regulation} onChange={(event) => update((current) => ({ ...current, regulation: event.target.value as "2018" | "2010" }))}>
            <option value="2018">UGC 2018 — G.O.Ms.No.14, dated 13-02-2019</option>
            <option value="2010">UGC 2010 — G.O.Ms.No.38, dated 23-06-2016</option>
          </SelectInput>
        </Field>
      </div>
      {gmail && !looksGmail ? <Callout tone="warn">That address is not a Gmail address. The files can still be sent there. Use Gmail if that is the inbox you check.</Callout> : null}
      <div className="flex flex-wrap gap-3">
        <button type="button" className="inline-flex min-h-11 items-center rounded-lg border border-line bg-surface px-4 text-sm font-semibold text-ink" onClick={loadExample}>
          Load a labelled example
        </button>
        <p className="max-w-xl text-xs leading-relaxed text-muted">The example is fictional and marked so. Your Gmail is kept. Replace every line before you send a real application.</p>
      </div>
      <Field label="Search a written answer">
        <TextInput value={query} placeholder="past service, orientation, research score" onChange={(event) => setQuery(event.target.value)} />
      </Field>
      <div className="space-y-2">
        {faqsFor(query).slice(0, 4).map((item) => (
          <details key={item.q} className="rounded-lg border border-line bg-surface px-3 py-2">
            <summary className="cursor-pointer text-sm font-semibold">{item.q}</summary>
            <p className="mt-2 text-sm leading-relaxed text-muted">{item.a}</p>
          </details>
        ))}
      </div>
    </div>
  );
}

export function StepLevel() {
  const form = useCas((s) => s.form);
  const update = useCas((s) => s.update);
  const report = eligibility(form);
  const choose = (track: TrackId) =>
    update((current) => ({
      ...current,
      track,
      includeScore: track === "12-13A" || track === "13A-14" ? true : current.includeScore,
      general: {
        ...current.general,
        positionApplied: TRACKS[track].toTitle,
        presentDesignation: current.general.presentDesignation || TRACKS[track].fromTitle,
        presentPay: current.general.presentPay || presentPayFor(track),
        lastStage: current.general.lastStage || TRACKS[track].fromTitle,
      },
    }));
  const applyDates = () =>
    update((current) => ({
      ...current,
      general: {
        ...current.general,
        eligibilityDate: report.suggestedEligibility,
        assessmentFrom: report.suggestedAssessmentFrom,
        assessmentTo: report.suggestedAssessmentTo,
      },
    }));

  return (
    <div className="space-y-5">
      <div>
        <h1 className="font-serif text-3xl font-semibold">Which promotion</h1>
        <p className="mt-2 text-sm leading-relaxed text-muted">Pick one. The checks underneath use the university-teacher rows of G.O.Ms.No.14. They read what you have typed. They do not replace the scrutiny committee.</p>
      </div>
      <div className="grid gap-3">
        {(Object.keys(TRACKS) as TrackId[]).map((id) => {
          const track = TRACKS[id];
          const on = form.track === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => choose(id)}
              className={`rounded-lg border px-4 py-3 text-left ${on ? "border-primary bg-chip" : "border-line bg-surface"}`}
            >
              <span className="block text-sm font-semibold text-ink">{track.short}</span>
              <span className="mt-1 block text-xs leading-relaxed text-muted">
                {track.toTitle}. {track.appliedPay}
              </span>
            </button>
          );
        })}
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Ph.D. awarded" hint="Required for every move from Level 11 upwards. For Level 10 to 11 it shortens the wait to 4 years.">
          <SelectInput value={form.hasPhd ? "yes" : "no"} onChange={(event) => update((current) => ({ ...current, hasPhd: event.target.value === "yes" }))}>
            <option value="no">No</option>
            <option value="yes">Yes</option>
          </SelectInput>
        </Field>
        <Field label="Date of Ph.D. award">
          <TextInput type="date" value={form.phdDate} onChange={(event) => update((current) => ({ ...current, phdDate: event.target.value }))} />
        </Field>
        <Field label="M.Phil. or professional P.G. (M.Tech., M.E., and the like)" hint="Without a Ph.D., this makes Level 10 to 11 a five-year wait instead of six. It does not replace the Ph.D. later.">
          <SelectInput value={form.hasProfessionalPg ? "yes" : "no"} onChange={(event) => update((current) => ({ ...current, hasProfessionalPg: event.target.value === "yes" }))}>
            <option value="no">No</option>
            <option value="yes">Yes</option>
          </SelectInput>
        </Field>
        <Field label="Name of that degree">
          <TextInput value={form.professionalPg} placeholder="M.Tech." onChange={(event) => update((current) => ({ ...current, professionalPg: event.target.value }))} />
        </Field>
        <Field label="Date you entered the present level" hint="For a first promotion this is the date of appointment in the University.">
          <TextInput
            type="date"
            value={form.general.lastPromotionDate}
            onChange={(event) => update((current) => ({ ...current, general: { ...current.general, lastPromotionDate: event.target.value } }))}
          />
        </Field>
        <Field label="Date of first appointment in RGUKT">
          <TextInput
            type="date"
            value={form.general.appointmentDate}
            onChange={(event) => update((current) => ({ ...current, general: { ...current.general, appointmentDate: event.target.value } }))}
          />
        </Field>
      </div>
      {report.suggestedEligibility ? (
        <Callout tone={report.beforeCutoff ? "good" : "bad"} title="Suggested dates">
          Eligibility {formatDate(report.suggestedEligibility)}. Assessment {formatDate(report.suggestedAssessmentFrom)} to {formatDate(report.suggestedAssessmentTo)}.
          {report.beforeCutoff ? " That eligibility date is on or before the cut-off." : " That eligibility date is after 31-12-2024, so this notification does not cover it."}
          <button type="button" className="mt-3 inline-flex min-h-11 items-center rounded-lg bg-primary px-4 text-sm font-semibold text-primary-fg" onClick={applyDates}>
            Use these dates on the form
          </button>
        </Callout>
      ) : null}
      <Checks checks={report.checks} />
    </div>
  );
}

export function StepPerson() {
  const form = useCas((s) => s.form);
  const update = useCas((s) => s.update);
  const g = form.general;
  const set = (key: keyof typeof g, value: string) => update((current) => ({ ...current, general: { ...current.general, [key]: value } }));
  return (
    <div className="space-y-5">
      <div>
        <h1 className="font-serif text-3xl font-semibold">Part A — personal particulars</h1>
        <p className="mt-2 text-sm leading-relaxed text-muted">Items 1 to 11 of the University proforma. The name is printed in block letters.</p>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="1. Name">
          <TextInput value={g.name} onChange={(event) => set("name", event.target.value.toUpperCase())} />
        </Field>
        <Field label="4. Caste, if you are stating SC / ST / BC / PH">
          <TextInput value={g.caste} onChange={(event) => set("caste", event.target.value)} />
        </Field>
        <Field label="3. Date of birth">
          <TextInput type="date" value={g.dob} onChange={(event) => set("dob", event.target.value)} />
        </Field>
        <Field label="11. Address for communication">
          <TextInput value={g.address} onChange={(event) => set("address", event.target.value)} />
        </Field>
        <Field label="Land line">
          <TextInput value={g.landline} onChange={(event) => set("landline", event.target.value)} />
        </Field>
        <Field label="E-mail on the form">
          <TextInput type="email" value={g.email} onChange={(event) => set("email", event.target.value)} />
        </Field>
        <Field label="6. Present designation" hint="The post you hold today, not the one you are seeking.">
          <TextInput value={g.presentDesignation} onChange={(event) => set("presentDesignation", event.target.value)} />
        </Field>
        <Field label="Present pay / academic level">
          <TextInput value={g.presentPay} onChange={(event) => set("presentPay", event.target.value)} />
        </Field>
        <Field label="7. Stage of the last promotion or appointment">
          <TextInput value={g.lastStage} onChange={(event) => set("lastStage", event.target.value)} />
        </Field>
        <Field label="8. Position applied for">
          <TextInput value={g.positionApplied} onChange={(event) => set("positionApplied", event.target.value)} />
        </Field>
        <Field label="9. Date of eligibility">
          <TextInput type="date" value={g.eligibilityDate} onChange={(event) => set("eligibilityDate", event.target.value)} />
        </Field>
        <Field label="10. Assessment from">
          <TextInput type="date" value={g.assessmentFrom} onChange={(event) => set("assessmentFrom", event.target.value)} />
        </Field>
        <Field label="Assessment to">
          <TextInput type="date" value={g.assessmentTo} onChange={(event) => set("assessmentTo", event.target.value)} />
        </Field>
      </div>
    </div>
  );
}

export { Checks };
