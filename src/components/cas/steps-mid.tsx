import type { ReactNode } from "react";
import { PAST_CHECKS } from "@/lib/cas/constants";
import { uid } from "@/lib/cas/defaults";
import { eligibility, formatDate, teachGrade, teachPercent } from "@/lib/cas/rules";
import { useCas } from "@/lib/cas/store";
import type { CasForm, ChecklistItem } from "@/lib/cas/types";
import { Checks } from "./steps-early";
import { Area, Callout, Field, RowTable, TextInput } from "./ui";

function Section({ title, hint, children }: { title: string; hint?: string; children: ReactNode }) {
  return (
    <section className="space-y-3">
      <div>
        <h2 className="font-serif text-xl font-semibold text-ink">{title}</h2>
        {hint ? <p className="mt-1 text-sm leading-relaxed text-muted">{hint}</p> : null}
      </div>
      {children}
    </section>
  );
}

export function StepService() {
  const form = useCas((s) => s.form);
  const update = useCas((s) => s.update);
  const set = (recipe: (form: CasForm) => CasForm) => update(recipe);
  const setCheck = (id: string, patch: Partial<ChecklistItem>) =>
    set((current) => ({
      ...current,
      pastChecklist: {
        ...current.pastChecklist,
        [id]: { ...(current.pastChecklist[id] ?? { yn: "", annexure: "", details: "" }), ...patch },
      },
    }));

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-serif text-3xl font-semibold">Qualifications and service</h1>
        <p className="mt-2 text-sm leading-relaxed text-muted">Items 12 to 19 of the proforma. Add a row only for a claim you can enclose a certificate for.</p>
      </div>

      <Section title="12. Academic qualifications" hint="Copies of the certificates go with the three sets.">
        <RowTable
          rows={form.qualifications}
          addLabel="Add a qualification"
          onAdd={() =>
            set((current) => ({
              ...current,
              qualifications: [...current.qualifications, { id: uid(), examination: "", board: "", monthYear: "", percentage: "", division: "", subject: "" }],
            }))
          }
          onChange={(rows) => set((current) => ({ ...current, qualifications: rows }))}
          columns={[
            { key: "examination", label: "Examination", wide: true },
            { key: "board", label: "Board / University", wide: true },
            { key: "monthYear", label: "Month and year" },
            { key: "percentage", label: "% / CGPA" },
            { key: "division", label: "Division" },
            { key: "subject", label: "Subject", wide: true },
          ]}
        />
      </Section>

      <Section title="13. Posts before RGUKT" hint="Fill this only if you are claiming past service. That claim is allowed only with the first promotion, Level 10 to 11.">
        <label className="flex min-h-11 items-start gap-3 rounded-lg border border-line bg-surface px-3 py-3 text-sm">
          <input
            type="checkbox"
            className="mt-1 size-4 accent-primary"
            checked={form.pastServiceClaim}
            onChange={(event) => set((current) => ({ ...current, pastServiceClaim: event.target.checked }))}
          />
          <span>
            <span className="font-semibold">I want to claim past service</span>
            <span className="mt-1 block text-xs leading-relaxed text-muted">G.O.Ms.No.20, clauses 4.3 to 4.11. Not hourly guest faculty. Not service before ratification. Not a way to skip a level.</span>
          </span>
        </label>
        {form.pastServiceClaim && form.track && form.track !== "10-11" ? (
          <Callout tone="bad" title="This stage cannot add past service">
            Clause 4.5 says a past-service claim is entertained only when the first CAS promotion is claimed. Later levels do not reopen it.
          </Callout>
        ) : null}
        <RowTable
          rows={form.priorPosts}
          addLabel="Add a prior post"
          onAdd={() =>
            set((current) => ({
              ...current,
              priorPosts: [...current.priorPosts, { id: uid(), designation: "", institution: "", ratified: "", nature: "", pay: "", joining: "", leaving: "" }],
            }))
          }
          onChange={(rows) => set((current) => ({ ...current, priorPosts: rows }))}
          columns={[
            { key: "designation", label: "Designation", wide: true },
            { key: "institution", label: "Institution", wide: true },
            { key: "ratified", label: "Ratified", type: "select", options: ["Yes", "No"] },
            { key: "nature", label: "Nature of duty" },
            { key: "pay", label: "Pay" },
            { key: "joining", label: "Joined", type: "date" },
            { key: "leaving", label: "Left", type: "date" },
          ]}
        />
        {form.pastServiceClaim ? (
          <div className="space-y-3">
            <h3 className="text-sm font-semibold">Checklist under clause 4.11</h3>
            {PAST_CHECKS.map((item, index) => {
              const row = form.pastChecklist[item.id] ?? { yn: "", annexure: "", details: "" };
              return (
                <div key={item.id} className="rounded-lg border border-line bg-surface p-3">
                  <p className="text-sm font-semibold">
                    {index + 1}. {item.title}
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-muted">{item.note}</p>
                  <div className="mt-3 grid gap-3 sm:grid-cols-3">
                    <Field label="Yes / No">
                      <select
                        className="min-h-11 w-full rounded-lg border border-line bg-surface px-3 text-sm"
                        value={row.yn}
                        onChange={(event) => setCheck(item.id, { yn: event.target.value as ChecklistItem["yn"] })}
                      >
                        <option value="">Not answered</option>
                        <option value="Yes">Yes</option>
                        <option value="No">No</option>
                      </select>
                    </Field>
                    <Field label="Annexure number">
                      <TextInput value={row.annexure} onChange={(event) => setCheck(item.id, { annexure: event.target.value })} />
                    </Field>
                    <Field label="Details">
                      <TextInput value={row.details} onChange={(event) => setCheck(item.id, { details: event.target.value })} />
                    </Field>
                  </div>
                </div>
              );
            })}
          </div>
        ) : null}
      </Section>

      <Section title="14. Posts held in RGUKT">
        <RowTable
          rows={form.rguktPosts}
          addLabel="Add an RGUKT post"
          onAdd={() =>
            set((current) => ({
              ...current,
              rguktPosts: [...current.rguktPosts, { id: uid(), designation: "", department: "", institute: "", nature: "", from: "", to: "", pay: "" }],
            }))
          }
          onChange={(rows) => set((current) => ({ ...current, rguktPosts: rows }))}
          columns={[
            { key: "designation", label: "Designation", wide: true },
            { key: "department", label: "Department" },
            { key: "institute", label: "Institute" },
            { key: "nature", label: "Nature" },
            { key: "from", label: "From", type: "date" },
            { key: "to", label: "To", type: "date" },
            { key: "pay", label: "Pay" },
          ]}
        />
      </Section>

      <Section title="15 to 19. Teaching, research and programmes">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="15. P.G. classes, in years">
            <TextInput value={form.pgYears} onChange={(event) => set((current) => ({ ...current, pgYears: event.target.value }))} />
          </Field>
          <Field label="15. U.G. classes, in years">
            <TextInput value={form.ugYears} onChange={(event) => set((current) => ({ ...current, ugYears: event.target.value }))} />
          </Field>
          <Field label="16. Courses taught at P.G.">
            <Area value={form.pgCourses} onChange={(event) => set((current) => ({ ...current, pgCourses: event.target.value }))} />
          </Field>
          <Field label="16. Courses taught at U.G.">
            <Area value={form.ugCourses} onChange={(event) => set((current) => ({ ...current, ugCourses: event.target.value }))} />
          </Field>
          <Field label="17. Research experience, in years">
            <TextInput value={form.researchYears} onChange={(event) => set((current) => ({ ...current, researchYears: event.target.value }))} />
          </Field>
          <Field label="18. Field of specialisation">
            <TextInput value={form.specialization} onChange={(event) => set((current) => ({ ...current, specialization: event.target.value }))} />
          </Field>
        </div>
      </Section>

      <Section
        title="19. Orientation, refresher and other programmes"
        hint="Level 10 to 11 needs one orientation of 21 days, and one further short course, MOOC with e-certificate, or four-quadrant e-content. Two courses of 5 to 9 days count as one block. A course of 10 days counts as one."
      >
        <RowTable
          rows={form.programmes}
          addLabel="Add a programme"
          onAdd={() =>
            set((current) => ({
              ...current,
              programmes: [...current.programmes, { id: uid(), name: "", kind: "Refresher", place: "", days: "", from: "", to: "", sponsor: "" }],
            }))
          }
          onChange={(rows) => set((current) => ({ ...current, programmes: rows }))}
          columns={[
            { key: "name", label: "Name", wide: true },
            {
              key: "kind",
              label: "Kind",
              type: "select",
              wide: true,
              options: ["Orientation", "Refresher", "Research Methodology", "Workshop", "Syllabus up-gradation", "FDP / TLE / Technology", "MOOC (e-certificate)", "E-content / MOOC development", "Other"],
            },
            { key: "place", label: "Place" },
            { key: "days", label: "Days", type: "number" },
            { key: "from", label: "From", type: "date" },
            { key: "to", label: "To", type: "date" },
            { key: "sponsor", label: "Sponsor" },
          ]}
        />
      </Section>
    </div>
  );
}

export function StepTeaching() {
  const form = useCas((s) => s.form);
  const update = useCas((s) => s.update);
  const report = eligibility(form);
  const grading = report.checks.find((check) => check.id === "grading");
  const years = new Map<string, { taught: number; assigned: number }>();
  form.teaching.forEach((row) => {
    const key = row.year.trim();
    if (!key) return;
    const cur = years.get(key) ?? { taught: 0, assigned: 0 };
    cur.taught += Number(row.taught) || 0;
    cur.assigned += Number(row.assigned) || 0;
    years.set(key, cur);
  });

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-serif text-3xl font-semibold">Teaching and duties</h1>
        <p className="mt-2 text-sm leading-relaxed text-muted">
          Use the same year label on every table, such as 2022-23. The grade for a year only sees rows that share that label. Include tutorials and laboratories in the class counts.
        </p>
      </div>
      <Callout tone="info" title="How a year is graded">
        Teaching is classes taught divided by classes assigned. 80% and above is Good. 70% up to below 80% is Satisfactory. Below 70% is Not satisfactory. Activity is Good if that year has at least three of: administration, examination duty, student activity, a seminar you organised, Ph.D. guidance, a sponsored project, or a qualifying paper. Sanctioned long leave is left out and the rest of the year is scaled up. Keep the sanction order. This screen does not compute that leave for you.
      </Callout>

      <Section title="Classes taught">
        <RowTable
          rows={form.teaching}
          addLabel="Add a course load"
          onAdd={() => update((current) => ({ ...current, teaching: [...current.teaching, { id: uid(), year: "", sem: "", course: "", taught: "", assigned: "" }] }))}
          onChange={(rows) => update((current) => ({ ...current, teaching: rows }))}
          columns={[
            { key: "year", label: "Year" },
            { key: "sem", label: "Semester" },
            { key: "course", label: "Course", wide: true },
            { key: "taught", label: "Taught", type: "number" },
            { key: "assigned", label: "Assigned", type: "number" },
          ]}
        />
        {years.size > 0 ? (
          <ul className="space-y-1 text-sm">
            {[...years.entries()].map(([year, load]) => {
              const pct = teachPercent(String(load.taught), String(load.assigned));
              return (
                <li key={year} className="text-muted">
                  <span className="font-semibold text-ink">{year}</span>
                  {pct == null ? " — assigned classes are missing." : ` — ${Math.round(pct * 10) / 10}% (${teachGrade(pct)}).`}
                </li>
              );
            })}
          </ul>
        ) : null}
      </Section>

      <Section title="Administrative responsibility">
        <RowTable
          rows={form.admin}
          addLabel="Add an administrative duty"
          onAdd={() => update((current) => ({ ...current, admin: [...current.admin, { id: uid(), year: "", responsibility: "", from: "", to: "", months: "" }] }))}
          onChange={(rows) => update((current) => ({ ...current, admin: rows }))}
          columns={[
            { key: "year", label: "Year" },
            { key: "responsibility", label: "Responsibility", wide: true },
            { key: "from", label: "From", type: "date" },
            { key: "to", label: "To", type: "date" },
            { key: "months", label: "Months" },
          ]}
        />
      </Section>

      <Section title="Examination duties">
        <RowTable
          rows={form.exams}
          addLabel="Add an examination duty"
          onAdd={() => update((current) => ({ ...current, exams: [...current.exams, { id: uid(), year: "", semester: "", qp: "", evaluation: "", invigilation: "", projects: "", labs: "" }] }))}
          onChange={(rows) => update((current) => ({ ...current, exams: rows }))}
          columns={[
            { key: "year", label: "Year" },
            { key: "semester", label: "Semester" },
            { key: "qp", label: "Question papers" },
            { key: "evaluation", label: "Evaluation" },
            { key: "invigilation", label: "Invigilation" },
            { key: "projects", label: "Projects" },
            { key: "labs", label: "Labs" },
          ]}
        />
      </Section>

      <Section title="Student-related activities">
        <RowTable
          rows={form.students}
          addLabel="Add a student activity"
          onAdd={() => update((current) => ({ ...current, students: [...current.students, { id: uid(), year: "", activity: "", role: "", hours: "" }] }))}
          onChange={(rows) => update((current) => ({ ...current, students: rows }))}
          columns={[
            { key: "year", label: "Year" },
            { key: "activity", label: "Activity", wide: true },
            { key: "role", label: "Role" },
            { key: "hours", label: "Hours" },
          ]}
        />
      </Section>

      <Section title="Seminars and programmes organised">
        <RowTable
          rows={form.seminars}
          addLabel="Add a seminar you organised"
          onAdd={() => update((current) => ({ ...current, seminars: [...current.seminars, { id: uid(), year: "", activity: "", role: "", from: "", to: "", days: "" }] }))}
          onChange={(rows) => update((current) => ({ ...current, seminars: rows }))}
          columns={[
            { key: "year", label: "Year" },
            { key: "activity", label: "Activity", wide: true },
            { key: "role", label: "Role" },
            { key: "from", label: "From", type: "date" },
            { key: "to", label: "To", type: "date" },
            { key: "days", label: "Days" },
          ]}
        />
      </Section>

      {grading ? <Checks checks={[grading]} /> : <Callout tone="info">Year-wise grading is not required on the move from Professor to Senior Professor.</Callout>}
    </div>
  );
}

export function StepResearch() {
  const form = useCas((s) => s.form);
  const update = useCas((s) => s.update);
  const report = eligibility(form);
  const relevant = report.checks.filter((check) => ["paper", "papers3", "pubs7", "pubs10", "pubs10b", "guide", "awarded", "two-phd", "phd"].includes(check.id));

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-serif text-3xl font-semibold">Papers, projects and guidance</h1>
        <p className="mt-2 text-sm leading-relaxed text-muted">
          Only a peer-reviewed or UGC-CARE paper counts toward the publication condition. Mark the ones that fall inside the assessment period ({formatDate(form.general.assessmentFrom) || "from"} to {formatDate(form.general.assessmentTo) || "to"}).
        </p>
      </div>

      <Section title="Ph.D. guidance" hint="Associate Professor needs evidence of having guided at least one candidate, including ongoing. Professor needs a degree awarded. Senior Professor needs two doctorates awarded in the assessment period.">
        <RowTable
          rows={form.phd}
          addLabel="Add a scholar"
          onAdd={() => update((current) => ({ ...current, phd: [...current.phd, { id: uid(), name: "", year: "", status: "", publications: "" }] }))}
          onChange={(rows) => update((current) => ({ ...current, phd: rows }))}
          columns={[
            { key: "name", label: "Scholar", wide: true },
            { key: "year", label: "Year" },
            { key: "status", label: "Status", type: "select", options: ["Awarded", "Submitted", "Ongoing"] },
            { key: "publications", label: "Publications", wide: true },
          ]}
        />
      </Section>

      <Section title="Sponsored projects, as claimed in the narrative">
        <RowTable
          rows={form.projects}
          addLabel="Add a project"
          onAdd={() => update((current) => ({ ...current, projects: [...current.projects, { id: uid(), title: "", agency: "", fund: "", from: "", to: "" }] }))}
          onChange={(rows) => update((current) => ({ ...current, projects: rows }))}
          columns={[
            { key: "title", label: "Title", wide: true },
            { key: "agency", label: "Agency" },
            { key: "fund", label: "Fund" },
            { key: "from", label: "From", type: "date" },
            { key: "to", label: "To", type: "date" },
          ]}
        />
      </Section>

      <Section title="Publications" hint="Use the year of publication. Tick 'In period' only when the paper falls inside the assessment period.">
        <RowTable
          rows={form.publications}
          addLabel="Add a publication"
          onAdd={() => update((current) => ({ ...current, publications: [...current.publications, { id: uid(), year: "", title: "", journal: "", volume: "", listed: "", inAssessment: false }] }))}
          onChange={(rows) => update((current) => ({ ...current, publications: rows }))}
          columns={[
            { key: "year", label: "Year" },
            { key: "title", label: "Title", wide: true },
            { key: "journal", label: "Journal", wide: true },
            { key: "volume", label: "Vol. / pages" },
            { key: "listed", label: "Listing", type: "select", options: ["UGC-CARE", "Peer reviewed", "Other"] },
            { key: "inAssessment", label: "In period", type: "check" },
          ]}
        />
      </Section>

      <div className="grid gap-4">
        <Field label="Awards and honours, in words">
          <Area value={form.awards} onChange={(event) => update((current) => ({ ...current, awards: event.target.value }))} />
        </Field>
        <Field label="Literary, cultural or other contribution">
          <Area value={form.literary} onChange={(event) => update((current) => ({ ...current, literary: event.target.value }))} />
        </Field>
        <Field label="Any other information" hint="Two lines are printed. Add more if you need them.">
          <div className="space-y-2">
            {form.other.map((line, index) => (
              <TextInput
                key={index}
                value={line}
                onChange={(event) =>
                  update((current) => ({
                    ...current,
                    other: current.other.map((item, itemIndex) => (itemIndex === index ? event.target.value : item)),
                  }))
                }
              />
            ))}
            <button
              type="button"
              className="inline-flex min-h-11 items-center rounded-lg border border-line bg-surface px-3 text-sm font-semibold text-primary"
              onClick={() => update((current) => ({ ...current, other: [...current.other, ""] }))}
            >
              Add a line
            </button>
          </div>
        </Field>
      </div>

      {relevant.length > 0 ? <Checks checks={relevant} /> : null}
    </div>
  );
}
