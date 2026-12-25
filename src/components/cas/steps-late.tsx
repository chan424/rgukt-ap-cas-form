import { DEADLINE_LABEL, TRACKS, YEAR_COLS } from "@/lib/cas/constants";
import { uid } from "@/lib/cas/defaults";
import { eligibility, methodLabel, researchScore, abcExpected, scoreIsRequired } from "@/lib/cas/rules";
import { useCas } from "@/lib/cas/store";
import type { PaperMethod } from "@/lib/cas/types";
import { useState } from "react";
import { Checks } from "./steps-early";
import { Callout, Field, RowTable, SelectInput, TextInput } from "./ui";

const USUAL = [
  "Appointment order in RGUKT",
  "UG, PG and Ph.D. or NET certificates, as applicable",
  "Order of the present academic level / last promotion",
  "Orientation, refresher, FDP or MOOC certificates",
  "First page of each publication that is claimed",
  "Teaching-load note from the department",
  "Service or experience certificates",
  "Caste or PH certificate, if it is claimed",
  "Past-service proofs and the G.O.Ms.No.20 checklist, if claimed",
  "Project sanction letter, if a project is claimed",
  "Evidence of Ph.D. guidance, if it is claimed",
  "Any other enclosure",
];

export function StepScore() {
  const form = useCas((s) => s.form);
  const update = useCas((s) => s.update);
  const score = researchScore(form);
  const abc = abcExpected(form);
  const required = scoreIsRequired(form.track);
  const setIct = (key: keyof typeof form.ict, value: string) => update((current) => ({ ...current, ict: { ...current.ict, [key]: value } }));

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-serif text-3xl font-semibold">Research score</h1>
        <p className="mt-2 text-sm leading-relaxed text-muted">
          Table 2 of Appendix II in G.O.Ms.No.14. University teachers need 70 to move from Level 12 to Associate Professor, and 110 to move from Level 13A to Professor. The Word file and the PDF include a separate sheet of the expected scores in Categories A, B and C.
        </p>
      </div>

      <label className="flex min-h-11 items-start gap-3 rounded-lg border border-line bg-surface px-3 py-3 text-sm">
        <input
          type="checkbox"
          className="mt-1 size-4 accent-primary"
          checked={form.includeScore}
          onChange={(event) => update((current) => ({ ...current, includeScore: event.target.checked }))}
        />
        <span>
          <span className="font-semibold">Attach Annexures I to X to the Word file and the PDF</span>
          <span className="mt-1 block text-xs leading-relaxed text-muted">
            {required ? "This level asks for the research score, so leave this on." : "Off by default for this level. Turn it on if the campus has asked for the sheet."}
          </span>
        </span>
      </label>
      {required && !form.includeScore ? <Callout tone="warn">The score annexures are switched off, but this promotion asks for a research score. Turn them back on before you send the file.</Callout> : null}

      <div className="grid gap-3">
        <p className="text-sm font-semibold">How papers are scored</p>
        {(
          [
            ["impact", "Impact-factor scale only (5, 10, 15, 20, 25 or 30), then the author share. This is the default."],
            ["flat", "Flat score only: 8 per paper in sciences and engineering, 10 in humanities, then the author share."],
            ["both", "Flat score plus the impact-factor points, then the author share."],
          ] as [PaperMethod, string][]
        ).map(([id, text]) => (
          <button
            key={id}
            type="button"
            onClick={() => update((current) => ({ ...current, paperMethod: id }))}
            className={`rounded-lg border px-4 py-3 text-left text-sm ${form.paperMethod === id ? "border-primary bg-chip" : "border-line bg-surface"}`}
          >
            <span className="font-semibold">{methodLabel(id).split(",")[0]}</span>
            <span className="mt-1 block text-xs leading-relaxed text-muted">{text}</span>
          </button>
        ))}
      </div>
      <Callout tone="info">
        The G.O. prints both the flat marks and the words "would be augmented as follows" with a scale that can be lower than 8. Campuses have not all read that the same way. The file uses the reading you pick, and it also prints the other two totals.
      </Callout>

      <Field label="Faculty group, for the flat paper score">
        <SelectInput value={form.facultyGroup} onChange={(event) => update((current) => ({ ...current, facultyGroup: event.target.value as "science" | "humanities" }))}>
          <option value="science">Sciences and engineering — 8 per paper on the flat reading</option>
          <option value="humanities">Languages, humanities, social sciences, commerce and management — 10 per paper</option>
        </SelectInput>
      </Field>

      <section className="space-y-3">
        <h2 className="font-serif text-xl font-semibold">I. Research papers</h2>
        <button
          type="button"
          className="inline-flex min-h-11 items-center rounded-lg border border-line bg-surface px-3 text-sm font-semibold text-primary"
          onClick={() =>
              update((current) => ({
                ...current,
                papers: [
                  ...current.papers,
                  ...current.publications
                    .filter((row) => row.title.trim())
                    .map((row) => ({
                      id: uid(),
                      title: row.title,
                      journal: row.journal,
                      year: row.year,
                      listed: row.listed,
                      impactFactor: "",
                      authors: "1",
                      role: "single" as const,
                    })),
                ],
              }))
            }
        >
          Copy papers from the research section
        </button>
        <p className="text-xs leading-relaxed text-muted">
          Author role codes: single (sole), two (one of two authors, 70%), first, corresponding (70% when there are more than two), coauthor (30%). Two authors take 70% each. A paper in a proceeding that was also presented is counted once.
        </p>
        <RowTable
          rows={form.papers}
          addLabel="Add a scored paper"
          onAdd={() =>
            update((current) => ({
              ...current,
              papers: [...current.papers, { id: uid(), title: "", journal: "", year: "", listed: "", impactFactor: "", authors: "1", role: "single" }],
            }))
          }
          onChange={(rows) => update((current) => ({ ...current, papers: rows }))}
          columns={[
            { key: "title", label: "Title", wide: true },
            { key: "journal", label: "Journal" },
            { key: "year", label: "Year" },
            { key: "listed", label: "Listing", type: "select", options: ["UGC-CARE", "Peer reviewed", "Other"] },
            { key: "impactFactor", label: "Impact factor" },
            { key: "authors", label: "Authors", type: "number" },
            { key: "role", label: "Role", type: "select", options: ["single", "two", "first", "corresponding", "coauthor"] },
          ]}
        />
      </section>

      <section className="space-y-3">
        <h2 className="font-serif text-xl font-semibold">II. Books and chapters</h2>
        <RowTable
          rows={form.books}
          addLabel="Add a book or chapter"
          onAdd={() => update((current) => ({ ...current, books: [...current.books, { id: uid(), title: "", role: "", publisher: "", isbn: "", scope: "", year: "" }] }))}
          onChange={(rows) => update((current) => ({ ...current, books: rows }))}
          columns={[
            { key: "title", label: "Title", wide: true },
            { key: "role", label: "Role" },
            { key: "publisher", label: "Publisher" },
            { key: "isbn", label: "ISBN" },
            { key: "scope", label: "Kind", type: "select", wide: true, options: ["International", "National", "Chapter", "Editor-International", "Editor-National", "Translation-book", "Translation-chapter"] },
            { key: "year", label: "Year" },
          ]}
        />
      </section>

      <section className="space-y-3">
        <h2 className="font-serif text-xl font-semibold">III. ICT and e-content</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Year">
            <TextInput value={form.ict.year} onChange={(event) => setIct("year", event.target.value)} />
          </Field>
          <Field label="Innovative pedagogy (enter 1 to claim 5 marks)">
            <TextInput value={form.ict.pedagogy} onChange={(event) => setIct("pedagogy", event.target.value)} />
          </Field>
          <Field label="New curricula or courses (2 marks each)">
            <TextInput value={form.ict.curricula} onChange={(event) => setIct("curricula", event.target.value)} />
          </Field>
          <Field label="MOOC credits developed in four quadrants (5 marks per credit)">
            <TextInput value={form.ict.moocCredits} onChange={(event) => setIct("moocCredits", event.target.value)} />
          </Field>
          <Field label="MOOC modules developed in four quadrants (5 each)">
            <TextInput value={form.ict.moocModules} onChange={(event) => setIct("moocModules", event.target.value)} />
          </Field>
          <Field label="MOOC modules written as content expert (2 each)">
            <TextInput value={form.ict.contentModules} onChange={(event) => setIct("contentModules", event.target.value)} />
          </Field>
          <Field label="MOOC credits coordinated (2 marks per credit)">
            <TextInput value={form.ict.coordinatorCredits} onChange={(event) => setIct("coordinatorCredits", event.target.value)} />
          </Field>
          <Field label="Complete e-content courses in four quadrants (12 each)">
            <TextInput value={form.ict.eContentCourse} onChange={(event) => setIct("eContentCourse", event.target.value)} />
          </Field>
          <Field label="E-content modules in four quadrants (5 each)">
            <TextInput value={form.ict.eContentModule} onChange={(event) => setIct("eContentModule", event.target.value)} />
          </Field>
          <Field label="Contributions to an e-content module (2 each)">
            <TextInput value={form.ict.eContentContribution} onChange={(event) => setIct("eContentContribution", event.target.value)} />
          </Field>
          <Field label="E-content courses edited (10 each)">
            <TextInput value={form.ict.eContentEditor} onChange={(event) => setIct("eContentEditor", event.target.value)} />
          </Field>
        </div>
        <p className="text-xs text-muted">Enter a number of items, or leave blank. The working multiplies by the marks printed in Table 2.</p>
      </section>

      <section className="space-y-3">
        <h2 className="font-serif text-xl font-semibold">IV. Sponsored projects</h2>
        <p className="text-xs leading-relaxed text-muted">A joint project is shared 50-50. Choose Joint PI when that applies.</p>
        <RowTable
          rows={form.sponsored}
          addLabel="Add a sponsored project"
          onAdd={() => update((current) => ({ ...current, sponsored: [...current.sponsored, { id: uid(), title: "", kind: "", role: "", period: "", grantLakhs: "", agency: "", scope: "", status: "", year: "" }] }))}
          onChange={(rows) => update((current) => ({ ...current, sponsored: rows }))}
          columns={[
            { key: "title", label: "Title", wide: true },
            { key: "kind", label: "Kind", type: "select", options: ["Major", "Minor"] },
            { key: "role", label: "Role", type: "select", options: ["PI", "Co-PI", "Joint PI"] },
            { key: "grantLakhs", label: "Grant, lakhs" },
            { key: "agency", label: "Agency" },
            { key: "scope", label: "Scope", type: "select", options: ["National", "International"] },
            { key: "status", label: "Status", type: "select", options: ["Completed", "Ongoing"] },
            { key: "year", label: "Year" },
            { key: "period", label: "Period" },
          ]}
        />
      </section>

      <section className="space-y-3">
        <h2 className="font-serif text-xl font-semibold">V. Consultancy</h2>
        <RowTable
          rows={form.consultancy}
          addLabel="Add a consultancy"
          onAdd={() => update((current) => ({ ...current, consultancy: [...current.consultancy, { id: uid(), title: "", period: "", amount: "", agency: "", scope: "", role: "", year: "" }] }))}
          onChange={(rows) => update((current) => ({ ...current, consultancy: rows }))}
          columns={[
            { key: "title", label: "Title", wide: true },
            { key: "amount", label: "Amount" },
            { key: "agency", label: "Agency" },
            { key: "scope", label: "Scope", type: "select", options: ["National", "International"] },
            { key: "role", label: "Role", type: "select", options: ["PI", "Co-PI"] },
            { key: "year", label: "Year" },
            { key: "period", label: "Period" },
          ]}
        />
      </section>

      <section className="space-y-3">
        <h2 className="font-serif text-xl font-semibold">VI. Research guidance, for the score</h2>
        <p className="text-xs text-muted">An awarded Ph.D. is 10, or 7 each if the supervision was joint. Submitted is 5. An awarded M.Phil. or P.G. dissertation is 2.</p>
        <RowTable
          rows={form.guidance}
          addLabel="Add guidance for the score"
          onAdd={() => update((current) => ({ ...current, guidance: [...current.guidance, { id: uid(), level: "", student: "", title: "", status: "", year: "", joint: false }] }))}
          onChange={(rows) => update((current) => ({ ...current, guidance: rows }))}
          columns={[
            { key: "student", label: "Student", wide: true },
            { key: "title", label: "Title", wide: true },
            { key: "level", label: "Level", type: "select", options: ["Ph.D.", "M.Phil. / P.G. dissertation"] },
            { key: "status", label: "Status", type: "select", options: ["Awarded", "Submitted"] },
            { key: "year", label: "Year" },
            { key: "joint", label: "Joint", type: "check" },
          ]}
        />
      </section>

      <section className="space-y-3">
        <h2 className="font-serif text-xl font-semibold">VII. Patents, policy, awards, lectures</h2>
        <p className="text-xs leading-relaxed text-muted">Policy documents and invited lectures together cannot be more than 30% of the total. State and university awards are recorded and score zero. A paper that is both presented and printed is not scored twice.</p>
        <RowTable
          rows={form.patents}
          addLabel="Add a patent"
          onAdd={() => update((current) => ({ ...current, patents: [...current.patents, { id: uid(), title: "", scope: "", year: "" }] }))}
          onChange={(rows) => update((current) => ({ ...current, patents: rows }))}
          columns={[
            { key: "title", label: "Patent", wide: true },
            { key: "scope", label: "Scope", type: "select", options: ["International", "National"] },
            { key: "year", label: "Year" },
          ]}
        />
        <RowTable
          rows={form.policies}
          addLabel="Add a policy document"
          onAdd={() => update((current) => ({ ...current, policies: [...current.policies, { id: uid(), title: "", submittedTo: "", scope: "", year: "" }] }))}
          onChange={(rows) => update((current) => ({ ...current, policies: rows }))}
          columns={[
            { key: "title", label: "Document", wide: true },
            { key: "submittedTo", label: "Submitted to" },
            { key: "scope", label: "Level", type: "select", options: ["International", "National", "State"] },
            { key: "year", label: "Year" },
          ]}
        />
        <RowTable
          rows={form.fellowships}
          addLabel="Add a fellowship or award"
          onAdd={() => update((current) => ({ ...current, fellowships: [...current.fellowships, { id: uid(), name: "", body: "", scope: "", date: "" }] }))}
          onChange={(rows) => update((current) => ({ ...current, fellowships: rows }))}
          columns={[
            { key: "name", label: "Award", wide: true },
            { key: "body", label: "Body" },
            { key: "scope", label: "Level", type: "select", options: ["International", "National", "State", "University"] },
            { key: "date", label: "Date", type: "date" },
          ]}
        />
        <RowTable
          rows={form.lectures}
          addLabel="Add an invited lecture"
          onAdd={() => update((current) => ({ ...current, lectures: [...current.lectures, { id: uid(), title: "", institution: "", scope: "", date: "", duration: "" }] }))}
          onChange={(rows) => update((current) => ({ ...current, lectures: rows }))}
          columns={[
            { key: "title", label: "Title", wide: true },
            { key: "institution", label: "Institution" },
            { key: "scope", label: "Level", type: "select", wide: true, options: ["International (abroad)", "International (India)", "National", "State/University"] },
            { key: "date", label: "Date", type: "date" },
            { key: "duration", label: "Duration" },
          ]}
        />
      </section>

      <section className="space-y-3 rounded-lg border border-line bg-surface p-4">
        <h2 className="font-serif text-xl font-semibold">Expected scores, Categories A, B and C</h2>
        <p className="text-sm text-muted">This is the separate sheet in the Word file and the PDF. A is papers, B is books and chapters, C is ICT, curricula and MOOCs. The marks already include the author share on papers.</p>
        <div className="grid gap-3 sm:grid-cols-4">
          <Callout tone="info" title="Category A">{abc.a}</Callout>
          <Callout tone="info" title="Category B">{abc.b}</Callout>
          <Callout tone="info" title="Category C">{abc.c}</Callout>
          <Callout tone="good" title="A + B + C">{abc.total}</Callout>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[720px] border-collapse text-left text-xs">
            <thead className="bg-chip text-muted">
              <tr>
                <th className="px-2 py-2 font-semibold">Claim</th>
                {YEAR_COLS.map((year) => (
                  <th key={year} className="px-2 py-2 font-semibold">{year}</th>
                ))}
                <th className="px-2 py-2 font-semibold">Expected</th>
              </tr>
            </thead>
            <tbody>
              {abc.rows.map((line) => (
                <tr key={`${line.group}-${line.label}`} className="border-t border-line">
                  <td className={`px-2 py-2 ${line.label.startsWith("Expected") ? "font-semibold" : ""}`}>
                    {line.group ? `${line.group}. ` : ""}
                    {line.label}
                  </td>
                  {line.scores.map((value, index) => (
                    <td key={YEAR_COLS[index]} className="px-2 py-2">{value || (line.label.startsWith("Expected") ? "0" : "—")}</td>
                  ))}
                  <td className="px-2 py-2 font-semibold">{line.total}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="space-y-3 rounded-lg border border-line bg-surface p-4">
        <h2 className="font-serif text-xl font-semibold">Working total</h2>
        <p className="text-sm text-muted">{methodLabel(form.paperMethod)}</p>
        <div className="grid gap-3 sm:grid-cols-3">
          <Callout tone={score.meetsMinimum === false ? "bad" : score.meetsMinimum === true ? "good" : "info"} title="Chosen reading">
            {score.total} marks
            {score.minimum != null ? `. The line for this level is ${score.minimum}.` : ". This level does not fix a minimum."}
          </Callout>
          <Callout tone="info" title="The other two readings">
            Impact scale {score.altImpact}. Flat score {score.altFlat}. Flat plus impact {score.altBoth}.
          </Callout>
          <Callout tone={score.categoriesUsed > 0 && score.categoriesUsed < 3 ? "warn" : "info"} title="Categories">
            {score.categoriesUsed} of 6. Table 2 asks for at least three. Policy and lectures used {score.policyLecturesUsed} of {score.policyLecturesRaw} raw marks.
          </Callout>
        </div>
        {score.warnings.map((warning) => (
          <Callout key={warning} tone="warn">
            {warning}
          </Callout>
        ))}
        {score.lines.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[720px] border-collapse text-left text-xs">
              <thead className="bg-chip text-muted">
                <tr>
                  <th className="px-2 py-2 font-semibold">Claim</th>
                  {YEAR_COLS.map((year) => (
                    <th key={year} className="px-2 py-2 font-semibold">
                      {year}
                    </th>
                  ))}
                  <th className="px-2 py-2 font-semibold">Total</th>
                </tr>
              </thead>
              <tbody>
                {score.lines.map((line) => (
                  <tr key={`${line.group}-${line.label}`} className="border-t border-line">
                    <td className="px-2 py-2">
                      {line.group}. {line.label}
                    </td>
                    {line.scores.map((value, index) => (
                      <td key={YEAR_COLS[index]} className="px-2 py-2">
                        {value || "—"}
                      </td>
                    ))}
                    <td className="px-2 py-2 font-semibold">{line.total}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="text-sm text-muted">Nothing scored yet. Papers marked Other, and blank rows, are left out.</p>
        )}
      </section>
    </div>
  );
}

export function StepClose() {
  const form = useCas((s) => s.form);
  const update = useCas((s) => s.update);
  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-3xl font-semibold">Enclosures and declaration</h1>
        <p className="mt-2 text-sm leading-relaxed text-muted">List only what you will actually attach. The campus is not responsible for a thin set of papers. The Head of the Institution signs after checking the office record. Leave that signature blank.</p>
      </div>
      <button
        type="button"
        className="inline-flex min-h-11 items-center rounded-lg border border-line bg-surface px-4 text-sm font-semibold text-primary"
        onClick={() =>
          update((current) => ({
            ...current,
            enclosures: USUAL.map((item, index) => current.enclosures[index]?.trim() || item),
          }))
        }
      >
        Fill the usual enclosure list
      </button>
      <div className="space-y-2">
        {form.enclosures.map((item, index) => (
          <Field key={index} label={`Enclosure ${index + 1}`}>
            <TextInput
              value={item}
              onChange={(event) =>
                update((current) => ({
                  ...current,
                  enclosures: current.enclosures.map((line, lineIndex) => (lineIndex === index ? event.target.value : line)),
                }))
              }
            />
          </Field>
        ))}
        <button type="button" className="inline-flex min-h-11 items-center rounded-lg border border-line bg-surface px-3 text-sm font-semibold" onClick={() => update((current) => ({ ...current, enclosures: [...current.enclosures, ""] }))}>
          Add an enclosure line
        </button>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Place of declaration">
          <TextInput value={form.declarationPlace} onChange={(event) => update((current) => ({ ...current, declarationPlace: event.target.value }))} />
        </Field>
        <Field label="Date of declaration">
          <TextInput type="date" value={form.declarationDate} onChange={(event) => update((current) => ({ ...current, declarationDate: event.target.value }))} />
        </Field>
        <Field label="Presently working as">
          <TextInput value={form.workingAs} onChange={(event) => update((current) => ({ ...current, workingAs: event.target.value }))} />
        </Field>
        <Field label="Department, for the declaration">
          <TextInput value={form.workingDept} onChange={(event) => update((current) => ({ ...current, workingDept: event.target.value }))} />
        </Field>
        <Field label="Working in that post since">
          <TextInput type="date" value={form.workingSince} onChange={(event) => update((current) => ({ ...current, workingSince: event.target.value }))} />
        </Field>
      </div>
      <Callout tone="info">The declaration says the information is true, and that you understand an incomplete set will not be processed. Read it on the generated file before you sign the hard copies.</Callout>
    </div>
  );
}

export function StepSend() {
  const form = useCas((s) => s.form);
  const report = eligibility(form);
  const score = researchScore(form);
  const [ack, setAck] = useState(false);
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState("");
  const [tone, setTone] = useState<"info" | "good" | "warn" | "bad">("info");
  const [files, setFiles] = useState<{ pdf: Blob; docx: Blob; base: string } | null>(null);
  const email = form.gmail.trim();
  const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  const missing = !form.general.name.trim() || !form.general.campus || !form.track || !emailOk;
  const track = form.track ? TRACKS[form.track].short : "Not chosen";
  const failed = report.checks.filter((check) => check.ok === false);

  const build = async () => {
    const [{ buildBlocks, fileBase }, { buildDocx }, { buildPdf }] = await Promise.all([
      import("@/lib/cas/document"),
      import("@/lib/cas/export-docx"),
      import("@/lib/cas/export-pdf"),
    ]);
    const blocks = buildBlocks(form);
    const base = fileBase(form);
    const [docx, pdf] = await Promise.all([buildDocx(blocks), Promise.resolve(buildPdf(blocks))]);
    return { pdf, docx, base };
  };

  const send = async () => {
    if (missing || !ack) return;
    setBusy(true);
    setNote("");
    try {
      const made = await build();
      setFiles(made);
      const { downloadBlob, emailFiles } = await import("@/lib/cas/deliver");
      downloadBlob(made.pdf, `${made.base}.pdf`);
      downloadBlob(made.docx, `${made.base}.docx`);
      const summary = [
        `${form.general.name} — ${track}`,
        `Campus: ${form.general.campus}`,
        `Regulation option recorded: UGC ${form.regulation}`,
        "These are the applicant's own copies.",
        "They are not a filing with the Campus Director.",
        `Three hard-copy sets and a soft copy are still due with the Director by ${DEADLINE_LABEL}.`,
      ].join("\n");
      const mail = await emailFiles(email, made.pdf, made.docx, `${made.base}.pdf`, `${made.base}.docx`, summary);
      if (mail.status === "sent") {
        setTone("good");
        setNote(`${mail.detail} The campus has not received anything from this page. Take three sets to the Director yourself.`);
      } else if (mail.status === "confirm") {
        setTone("warn");
        setNote(mail.detail);
      } else {
        setTone("warn");
        setNote(mail.detail);
      }
    } catch {
      setTone("bad");
      setNote("The files could not be built. Check the entries and try again. Nothing was sent.");
    } finally {
      setBusy(false);
    }
  };

  const again = async (kind: "pdf" | "docx") => {
    const { downloadBlob } = await import("@/lib/cas/deliver");
    const made = files ?? (await build());
    setFiles(made);
    downloadBlob(kind === "pdf" ? made.pdf : made.docx, `${made.base}.${kind}`);
  };

  const share = async () => {
    const made = files;
    if (!made) return;
    const { shareFiles } = await import("@/lib/cas/deliver");
    const pdfFile = new File([made.pdf], `${made.base}.pdf`, { type: "application/pdf" });
    const docxFile = new File([made.docx], `${made.base}.docx`, { type: "application/vnd.openxmlformats-officedocument.wordprocessingml.document" });
    const result = await shareFiles([pdfFile, docxFile], "My CAS preparation copies. This is not a submission to the University.");
    if (result === "unsupported") {
      setTone("info");
      setNote("This browser cannot attach files to a share sheet. Use the downloaded Word file and PDF, and attach them in Gmail yourself.");
    }
  };

  return (
    <div className="space-y-5">
      <div>
        <h1 className="font-serif text-3xl font-semibold">Review, then take your copies</h1>
        <p className="mt-2 text-sm leading-relaxed text-muted">Pressing the button downloads the Word file and the PDF on this device, and tries to mail both to the address below. It does not file the application with the Director.</p>
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        <Callout tone="info" title="Applicant">
          {form.general.name || "Name not entered"}. {form.general.campus || "Campus not chosen"}. {track}.
        </Callout>
        <Callout tone="info" title="Where the files go">
          {email || "No mail address"}. Regulation option: UGC {form.regulation}.
        </Callout>
        <Callout tone={report.beforeCutoff === false ? "bad" : "info"} title="Eligibility date">
          {form.general.eligibilityDate || "Not entered"}. Cut-off remains 31 December 2024.
        </Callout>
        <Callout tone={score.meetsMinimum === false ? "bad" : "info"} title="Research score on the chosen reading">
          {form.includeScore ? `${score.total}${score.minimum != null ? ` (minimum ${score.minimum})` : ""}` : "Score annexures will not be attached."}
        </Callout>
      </div>
      {failed.length > 0 ? (
        <div className="space-y-2">
          <p className="text-sm font-semibold">Lines that are not met on these entries</p>
          <Checks checks={failed} />
        </div>
      ) : (
        <Callout tone="good">No line is marked unmet. Lines still marked "to fill" are simply blank. The scrutiny committee decides.</Callout>
      )}
      {missing ? <Callout tone="bad">Before the files can be made, enter a name, choose a campus, choose the promotion, and give a usable mail address on the first screen.</Callout> : null}
      <label className="flex items-start gap-3 rounded-lg border border-line bg-surface px-3 py-3 text-sm">
        <input type="checkbox" className="mt-1 size-4 accent-primary" checked={ack} onChange={(event) => setAck(event.target.checked)} />
        <span>I understand this page prepares my copies and mails them to me. It does not submit them to RGUKT. I will give three hard-copy sets and a soft copy to the Director of my campus by {DEADLINE_LABEL}.</span>
      </label>
      <div className="flex flex-wrap gap-3">
        <button type="button" disabled={missing || !ack || busy} onClick={send} className="inline-flex min-h-11 items-center rounded-lg bg-primary px-4 text-sm font-semibold text-primary-fg disabled:opacity-50">
          {busy ? "Preparing the files…" : "Download and mail my copies"}
        </button>
        <button type="button" className="inline-flex min-h-11 items-center rounded-lg border border-line bg-surface px-4 text-sm font-semibold" onClick={() => again("pdf")}>
          Download the PDF
        </button>
        <button type="button" className="inline-flex min-h-11 items-center rounded-lg border border-line bg-surface px-4 text-sm font-semibold" onClick={() => again("docx")}>
          Download the Word file
        </button>
        <button type="button" disabled={!files} className="inline-flex min-h-11 items-center rounded-lg border border-line bg-surface px-4 text-sm font-semibold disabled:opacity-50" onClick={share}>
          Share the files to Gmail
        </button>
      </div>
      {note ? <Callout tone={tone}>{note}</Callout> : null}
      <p className="text-xs leading-relaxed text-muted">The first time the mail service is used for an address, it may ask that inbox to confirm. Open the confirmation, then press the button again. The download does not wait for the mail. Check spam. Keep your own copy. The draft stays in this browser until you clear it.</p>
    </div>
  );
}
