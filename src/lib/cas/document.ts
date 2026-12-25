import { PAST_CHECKS, TRACKS, YEAR_COLS } from "./constants";
import type { CasForm } from "./types";
import { eligibility, formatDate, methodLabel, researchScore, abcExpected, teachGrade, teachPercent } from "./rules";

export type Block =
  | { kind: "h1"; text: string }
  | { kind: "h2"; text: string }
  | { kind: "p"; text: string }
  | { kind: "note"; text: string }
  | { kind: "kv"; rows: [string, string][] }
  | { kind: "table"; headers: string[]; rows: string[][] }
  | { kind: "break" };

const NIL = "Nil";

function t(value: string | boolean | undefined): string {
  if (typeof value === "boolean") return value ? "Yes" : "No";
  const text = (value ?? "").trim();
  return text || "-";
}

function rowsOrNil(headers: string[], rows: string[][]): string[][] {
  if (rows.length === 0) return [headers.map((_, i) => (i === 0 ? NIL : ""))];
  return rows;
}

function pctCell(taught: string, assigned: string): [string, string] {
  const pct = teachPercent(taught, assigned);
  if (pct == null) return ["-", "-"];
  const rounded = Math.round(pct * 10) / 10;
  return [`${rounded}%`, teachGrade(rounded)];
}

export function fileBase(form: CasForm): string {
  const name = (form.general.name || "applicant")
    .toUpperCase()
    .replace(/[^A-Z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 48);
  return `RGUKT-AP-CAS_${name || "APPLICANT"}_${form.track || "DRAFT"}`;
}

export function buildBlocks(form: CasForm): Block[] {
  const g = form.general;
  const track = form.track ? TRACKS[form.track] : null;
  const report = eligibility(form);
  const score = researchScore(form);
  const blocks: Block[] = [];

  blocks.push({ kind: "h1", text: "RAJIV GANDHI UNIVERSITY OF KNOWLEDGE TECHNOLOGIES, ANDHRA PRADESH" });
  blocks.push({
    kind: "p",
    text: "Performa for promotion under the Career Advancement Scheme, as per UGC Regulations. Accredited by NAAC with B+ grade. Established through Act No.18 of 2008. Recognised under Section 2(f) and 12(B) of the UGC Act, 1956.",
  });
  blocks.push({
    kind: "note",
    text: "Renewed CAS notification dated 24-12-2026. Eligibility must fall on or before 31-12-2024. Three hard-copy sets and a soft copy must reach the Director of the campus on or before 13-01-2027, 5:00 PM. Promotions are under UGC Regulations only, not AICTE. This file is a preparation copy. It is not an acknowledgement by the University.",
  });
  blocks.push({
    kind: "p",
    text:
      form.regulation === "2010"
        ? "Regulation option: I ask to be considered under the UGC Regulations, 2010 (G.O.Ms.No.38, Higher Education (UE) Department, dated 23-06-2016), using the choice in the UGC 4th Amendment notified on 06-06-2024, because my eligibility falls on or before 31-12-2024. The particulars below follow the University's prescribed proforma."
        : "Regulation option: I ask to be considered under the UGC Regulations, 2018, adopted by G.O.Ms.No.14, Higher Education (UE) Department, dated 13-02-2019, read with G.O.Ms.No.20 dated 28-06-2023 and the UGC notification dated 06-06-2024.",
  });

  blocks.push({ kind: "h2", text: "Application for promotion" });
  blocks.push({
    kind: "p",
    text: track
      ? `From Academic Level ${track.fromLevel} to Academic Level ${track.toLevel}: ${track.fromTitle} to ${track.toTitle}. Pay scale sought: ${track.appliedPay}. The campus circular prints the Associate Professor scale (Rs.1,31,400 - Rs.2,17,100) as Academic Level 13; under the UGC pay matrix that scale is Academic Level 13A.`
      : "Promotion level not chosen.",
  });

  blocks.push({ kind: "h2", text: "Part A - General information" });
  blocks.push({
    kind: "kv",
    rows: [
      ["1. Name of the teacher (block letters)", t(g.name.toUpperCase())],
      ["2. Department and college", t([g.department, g.campus].filter(Boolean).join(", "))],
      ["3. Date of birth", t(formatDate(g.dob))],
      ["4. Caste (SC / ST / BC / PH)", t(g.caste)],
      ["5. Date of appointment in University service", t(formatDate(g.appointmentDate))],
      ["6. Present designation and pay", t([g.presentDesignation, g.presentPay].filter(Boolean).join(" - "))],
      ["7. Date of last promotion / appointment, with stage", t([formatDate(g.lastPromotionDate), g.lastStage].filter(Boolean).join(" - "))],
      ["8. Position / level applied for", t(g.positionApplied)],
      ["9. Date of eligibility for promotion", t(formatDate(g.eligibilityDate))],
      ["10. Assessment period", t([formatDate(g.assessmentFrom), formatDate(g.assessmentTo)].filter(Boolean).join(" to "))],
      ["11. Address", t(g.address)],
      ["Mobile", t(g.mobile)],
      ["Land line", t(g.landline)],
      ["E-mail", t(g.email || form.gmail)],
    ],
  });

  blocks.push({ kind: "h2", text: "12. Academic qualifications" });
  blocks.push({
    kind: "table",
    headers: ["Examination", "Board / University", "Month and year", "Percentage", "Division", "Subject"],
    rows: rowsOrNil(
      ["Examination", "Board / University", "Month and year", "Percentage", "Division", "Subject"],
      form.qualifications.map((row) => [t(row.examination), t(row.board), t(row.monthYear), t(row.percentage), t(row.division), t(row.subject)]),
    ),
  });

  blocks.push({
    kind: "h2",
    text: "13. Positions held before joining RGUKT (past service: G.O.Ms.No.20, clause 4.11)",
  });
  blocks.push({
    kind: "table",
    headers: ["Designation", "Institution", "Ratified", "Nature of duty", "Pay", "Joined", "Left"],
    rows: rowsOrNil(
      ["Designation"],
      form.priorPosts.map((row) => [t(row.designation), t(row.institution), t(row.ratified), t(row.nature), t(row.pay), t(formatDate(row.joining)), t(formatDate(row.leaving))]),
    ),
  });

  blocks.push({ kind: "h2", text: "14. Posts held after appointment in RGUKT" });
  blocks.push({
    kind: "table",
    headers: ["Designation", "Department", "Institute", "Nature of duty", "From", "To", "Pay"],
    rows: rowsOrNil(
      ["Designation"],
      form.rguktPosts.map((row) => [t(row.designation), t(row.department), t(row.institute), t(row.nature), t(formatDate(row.from) || row.from), t(row.to === "Till date" ? row.to : formatDate(row.to) || row.to), t(row.pay)]),
    ),
  });

  blocks.push({ kind: "h2", text: "15 to 18. Experience and specialisation" });
  blocks.push({
    kind: "kv",
    rows: [
      ["P.G. classes (years)", t(form.pgYears)],
      ["U.G. classes (years)", t(form.ugYears)],
      ["Courses taught - Postgraduate", t(form.pgCourses)],
      ["Courses taught - Undergraduate", t(form.ugCourses)],
      ["Research experience, excluding M.Tech. / M.Phil. / Ph.D. study", t(form.researchYears)],
      ["Field of specialisation", t(form.specialization)],
    ],
  });

  blocks.push({ kind: "h2", text: "19. Orientation, refresher, research methodology, FDP, MOOC and e-content" });
  blocks.push({
    kind: "table",
    headers: ["Course", "Kind", "Place", "Days", "From", "To", "Sponsor"],
    rows: rowsOrNil(
      ["Course"],
      form.programmes.map((row) => [t(row.name), t(row.kind), t(row.place), t(row.days), t(formatDate(row.from)), t(formatDate(row.to)), t(row.sponsor)]),
    ),
  });

  blocks.push({ kind: "h2", text: "20. Teaching" });
  blocks.push({
    kind: "p",
    text: "Grade: 80% and above Good; below 80% but 70% and above Satisfactory; less than 70% Not satisfactory. Classes include tutorials, laboratories and other teaching.",
  });
  blocks.push({
    kind: "table",
    headers: ["Year", "Sem", "Course", "Taught (A)", "Assigned (B)", "A/B %", "Grade"],
    rows: rowsOrNil(
      ["Year"],
      form.teaching.map((row) => {
        const [pct, grade] = pctCell(row.taught, row.assigned);
        return [t(row.year), t(row.sem), t(row.course), t(row.taught), t(row.assigned), pct, grade];
      }),
    ),
  });

  blocks.push({ kind: "h2", text: "21. Administrative responsibilities" });
  blocks.push({
    kind: "table",
    headers: ["Year", "Responsibility", "From", "To", "Months"],
    rows: rowsOrNil(
      ["Year"],
      form.admin.map((row) => [t(row.year), t(row.responsibility), t(formatDate(row.from)), t(formatDate(row.to)), t(row.months)]),
    ),
  });

  blocks.push({ kind: "h2", text: "22. Examination and evaluation duties" });
  blocks.push({
    kind: "table",
    headers: ["Year", "Semester", "Question papers", "Evaluation", "Invigilation", "Projects / internships", "Lab exams"],
    rows: rowsOrNil(
      ["Year"],
      form.exams.map((row) => [t(row.year), t(row.semester), t(row.qp), t(row.evaluation), t(row.invigilation), t(row.projects), t(row.labs)]),
    ),
  });

  blocks.push({ kind: "h2", text: "23. Student co-curricular, extension and field activities" });
  blocks.push({
    kind: "table",
    headers: ["Year", "Activity", "Role", "Hours"],
    rows: rowsOrNil(
      ["Year"],
      form.students.map((row) => [t(row.year), t(row.activity), t(row.role), t(row.hours)]),
    ),
  });

  blocks.push({ kind: "h2", text: "24. Seminars, conferences and workshops organised" });
  blocks.push({
    kind: "table",
    headers: ["Year", "Activity", "Role", "From", "To", "Days"],
    rows: rowsOrNil(
      ["Year"],
      form.seminars.map((row) => [t(row.year), t(row.activity), t(row.role), t(formatDate(row.from)), t(formatDate(row.to)), t(row.days)]),
    ),
  });

  blocks.push({ kind: "h2", text: "25. Ph.D. guidance" });
  blocks.push({
    kind: "table",
    headers: ["Scholar", "Year of registration", "Status", "Publications"],
    rows: rowsOrNil(
      ["Scholar"],
      form.phd.map((row) => [t(row.name), t(row.year), t(row.status), t(row.publications)]),
    ),
  });

  blocks.push({ kind: "h2", text: "26. Sponsored major and minor research projects" });
  blocks.push({
    kind: "table",
    headers: ["Title", "Agency", "Fund sanctioned", "From", "To"],
    rows: rowsOrNil(
      ["Title"],
      form.projects.map((row) => [t(row.title), t(row.agency), t(row.fund), t(formatDate(row.from)), t(formatDate(row.to))]),
    ),
  });

  blocks.push({ kind: "h2", text: "27. Publications in peer-reviewed or UGC-CARE journals during the assessment period" });
  blocks.push({
    kind: "table",
    headers: ["Year", "Title", "Journal", "Volume / issue", "List", "In assessment period"],
    rows: rowsOrNil(
      ["Year"],
      form.publications.map((row) => [t(row.year), t(row.title), t(row.journal), t(row.volume), t(row.listed), row.inAssessment ? "Yes" : "No"]),
    ),
  });

  blocks.push({ kind: "h2", text: "Other relevant information" });
  blocks.push({ kind: "p", text: `Academic awards and distinctions: ${t(form.awards)}` });
  blocks.push({ kind: "p", text: `Literary, cultural or other activities: ${t(form.literary)}` });
  blocks.push({
    kind: "table",
    headers: ["Sl.", "Other credential, contribution or award"],
    rows: rowsOrNil(
      ["Sl."],
      form.other.filter((item) => item.trim()).map((item, index) => [String(index + 1), item.trim()]),
    ),
  });

  blocks.push({ kind: "h2", text: "List of enclosures" });
  blocks.push({
    kind: "p",
    text: "Self-certified copies of certificates, orders and papers, wherever necessary.",
  });
  blocks.push({
    kind: "table",
    headers: ["Sl.", "Enclosure"],
    rows: form.enclosures.map((item, index) => [String(index + 1), item.trim() || ""]),
  });

  blocks.push({ kind: "h2", text: "Declaration" });
  blocks.push({ kind: "p", text: "I certify that the information provided is correct as per records enclosed." });
  blocks.push({
    kind: "kv",
    rows: [
      ["Date", t(formatDate(form.declarationDate))],
      ["Place", t(form.declarationPlace)],
      ["Signature and designation of the applicant", ""],
    ],
  });
  blocks.push({
    kind: "p",
    text: `It is certified that he/she has been working as ${t(form.workingAs)} in the Department of ${t(form.workingDept)} since ${t(formatDate(form.workingSince))}.`,
  });
  blocks.push({
    kind: "p",
    text: "The particulars given in this application have been checked and verified from office records and documents enclosed are found to be correct.",
  });
  blocks.push({ kind: "p", text: "Head of the Institution: signature and date _______________________________" });

  if (form.includeScore) {
    blocks.push({ kind: "h1", text: "Research score" });
    blocks.push({
      kind: "note",
      text: "The printed University proforma asks for this score sheet for promotion from Associate Professor (Level 13A) to Professor (Level 14). G.O.Ms.No.14 also requires a research score of at least 70 for university teachers moving from Level 12 to Associate Professor (Level 13A), and at least 110 for Level 13A to Professor. Faculty group: " +
        (form.facultyGroup === "humanities" ? "Languages / Humanities / Arts / Social Sciences and related disciplines (10 marks as the flat paper score)." : "Sciences / Engineering / Agriculture / Medical / Veterinary Sciences (8 marks as the flat paper score)."),
    });
    blocks.push({ kind: "p", text: `Paper-score reading used: ${methodLabel(form.paperMethod)}.` });
    blocks.push({
      kind: "p",
      text: "Author share, from the note under Table 2: one author 100%; two authors 70% each; more than two authors, 70% to the first / corresponding author and 30% to each co-author. Joint projects: 50% each to PI and Co-PI (choose Joint PI or Co-PI on a joint project). Joint Ph.D. supervision: 70% of the score (7 marks each when the degree is awarded).",
    });

    blocks.push({ kind: "h2", text: "Annexure I - Research papers" });
    blocks.push({
      kind: "table",
      headers: ["Title", "Journal / ISSN", "Year", "List", "Impact factor", "Authors", "Role", "Score used"],
      rows: rowsOrNil(
        ["Title"],
        form.papers.map((row) => [t(row.title), t(row.journal), t(row.year), t(row.listed), t(row.impactFactor), t(row.authors), t(row.role), "See total"]),
      ),
    });

    blocks.push({ kind: "h2", text: "Annexure II - Books and chapters" });
    blocks.push({
      kind: "table",
      headers: ["Title", "Role", "Publisher", "ISBN", "Scope", "Year"],
      rows: rowsOrNil(
        ["Title"],
        form.books.map((row) => [t(row.title), t(row.role), t(row.publisher), t(row.isbn), t(row.scope), t(row.year)]),
      ),
    });

    blocks.push({ kind: "h2", text: "Annexure III - ICT, curricula, MOOCs and e-content" });
    blocks.push({
      kind: "kv",
      rows: [
        ["Year the claim is placed in", t(form.ict.year)],
        ["Innovative pedagogy (5 each)", t(form.ict.pedagogy)],
        ["New curricula / courses (2 each)", t(form.ict.curricula)],
        ["MOOC credits, complete course (5 per credit)", t(form.ict.moocCredits)],
        ["MOOC modules in four quadrants (5 each)", t(form.ict.moocModules)],
        ["Content-writer modules (2 each)", t(form.ict.contentModules)],
        ["Coordinator credits (2 per credit)", t(form.ict.coordinatorCredits)],
        ["E-content complete courses (12 each)", t(form.ict.eContentCourse)],
        ["E-content modules (5 each)", t(form.ict.eContentModule)],
        ["E-content contribution (2 each)", t(form.ict.eContentContribution)],
        ["Editor of e-content (10 each)", t(form.ict.eContentEditor)],
      ],
    });

    blocks.push({ kind: "h2", text: "Annexure IV - Sponsored projects" });
    blocks.push({
      kind: "table",
      headers: ["Title", "Major/Minor", "Role", "Period", "Grant (lakh)", "Agency", "Scope", "Status", "Year"],
      rows: rowsOrNil(
        ["Title"],
        form.sponsored.map((row) => [t(row.title), t(row.kind), t(row.role), t(row.period), t(row.grantLakhs), t(row.agency), t(row.scope), t(row.status), t(row.year)]),
      ),
    });

    blocks.push({ kind: "h2", text: "Annexure V - Consultancy" });
    blocks.push({
      kind: "table",
      headers: ["Title", "Period", "Amount (Rs.)", "Agency", "Scope", "Role", "Year"],
      rows: rowsOrNil(
        ["Title"],
        form.consultancy.map((row) => [t(row.title), t(row.period), t(row.amount), t(row.agency), t(row.scope), t(row.role), t(row.year)]),
      ),
    });

    blocks.push({ kind: "h2", text: "Annexure VI - Research guidance" });
    blocks.push({
      kind: "table",
      headers: ["Level", "Student", "Title", "Status", "Year", "Joint"],
      rows: rowsOrNil(
        ["Level"],
        form.guidance.map((row) => [t(row.level), t(row.student), t(row.title), t(row.status), t(row.year), row.joint ? "Yes" : "No"]),
      ),
    });

    blocks.push({ kind: "h2", text: "Annexure VII - Patents" });
    blocks.push({
      kind: "table",
      headers: ["Title", "Level", "Year"],
      rows: rowsOrNil(
        ["Title"],
        form.patents.map((row) => [t(row.title), t(row.scope), t(row.year)]),
      ),
    });

    blocks.push({ kind: "h2", text: "Annexure VIII - Policy documents" });
    blocks.push({
      kind: "table",
      headers: ["Title", "Submitted to", "Level", "Year"],
      rows: rowsOrNil(
        ["Title"],
        form.policies.map((row) => [t(row.title), t(row.submittedTo), t(row.scope), t(row.year)]),
      ),
    });

    blocks.push({ kind: "h2", text: "Annexure IX - Fellowships and awards" });
    blocks.push({
      kind: "table",
      headers: ["Name", "Body", "Level", "Date"],
      rows: rowsOrNil(
        ["Name"],
        form.fellowships.map((row) => [t(row.name), t(row.body), t(row.scope), t(formatDate(row.date) || row.date)]),
      ),
    });

    blocks.push({ kind: "h2", text: "Annexure X - Invited lectures, resource person and papers presented" });
    blocks.push({
      kind: "table",
      headers: ["Title", "Institution, city, country", "Level", "Date", "Duration"],
      rows: rowsOrNil(
        ["Title"],
        form.lectures.map((row) => [t(row.title), t(row.institution), t(row.scope), t(formatDate(row.date) || row.date), t(row.duration)]),
      ),
    });

    blocks.push({ kind: "h2", text: "Total research score" });
    blocks.push({
      kind: "table",
      headers: ["Group", "Activity", ...YEAR_COLS, "Total"],
      rows: [
        ...score.lines.map((line) => [line.group, line.label, ...line.scores.map((n) => (n ? String(n) : "")), String(line.total)]),
        ["", "Total under the reading used", "", "", "", "", "", "", String(score.total)],
      ],
    });
    blocks.push({
      kind: "p",
      text: `Paper subtotals before the cap, for comparison only: impact-factor scale ${score.paperImpact}; flat Table 2 score ${score.paperFlat}; flat plus impact-factor points ${score.paperBoth}. Whole-score alternatives (cap reapplied): impact reading ${score.altImpact}; flat reading ${score.altFlat}; added reading ${score.altBoth}. Categories with a score: ${score.categoriesUsed} of 6. Policy documents and invited lectures, raw ${score.policyLecturesRaw}, used after the 30% cap ${score.policyLecturesUsed}.`,
    });
    if (score.minimum != null) {
      blocks.push({
        kind: "p",
        text: `Minimum research score for this promotion under G.O.Ms.No.14: ${score.minimum}. Score used: ${score.total}. ${score.meetsMinimum === true ? "The working meets that minimum." : score.meetsMinimum === false ? "The working is short of that minimum." : "Not enough entries to judge."}`,
      });
    }
    score.warnings.forEach((warning) => blocks.push({ kind: "note", text: warning }));
  }

  const abc = abcExpected(form);
  const scoreCell = (value: number, keepZero: boolean) => (value || keepZero ? String(value) : "");
  blocks.push({ kind: "break" });
  blocks.push({ kind: "h1", text: "Sheet - expected scores, Categories A, B and C" });
  blocks.push({
    kind: "note",
    text: "Separate sheet for the applicant. Category A is research papers. Category B is books, chapters and editing. Category C is ICT, new curricula, MOOCs and e-content. Marks follow Table 2 of G.O.Ms.No.14 and the paper-score reading chosen above. Author share is already applied to papers. This is an expected working, not the University's assessment. Categories D to I, where claimed, remain on the full research-score sheet.",
  });
  blocks.push({ kind: "p", text: `Applicant: ${t(g.name)}. Paper-score reading: ${methodLabel(form.paperMethod)}.` });
  blocks.push({
    kind: "table",
    headers: ["Category", "Claim", ...YEAR_COLS, "Expected"],
    rows: abc.rows.map((row) => {
      const keepZero = row.label.startsWith("Expected");
      return [row.group, row.label, ...row.scores.map((value) => scoreCell(value, keepZero)), scoreCell(row.total, true)];
    }),
  });
  blocks.push({
    kind: "p",
    text: `Expected score: Category A ${abc.a}; Category B ${abc.b}; Category C ${abc.c}; A + B + C ${abc.total}.`,
  });

  if (form.pastServiceClaim) {
    blocks.push({ kind: "h1", text: "Annexure - past service checklist (G.O.Ms.No.20, clause 4.11)" });
    blocks.push({ kind: "p", text: `Candidate: ${t(g.name)}. This claim is for the first CAS promotion only.` });
    blocks.push({
      kind: "table",
      headers: ["Criterion", "Yes / No", "Annexure no.", "Details"],
      rows: PAST_CHECKS.map((item) => {
        const row = form.pastChecklist[item.id] ?? { yn: "", annexure: "", details: "" };
        return [item.title, t(row.yn), t(row.annexure), t(row.details)];
      }),
    });
  }

  blocks.push({ kind: "h1", text: "Preparation notes for the applicant" });
  blocks.push({
    kind: "note",
    text: "This last part is a working sheet so you can see gaps before you print. It is not a University order. Detach it if the campus asks only for the prescribed proforma. Where this sheet and a campus instruction differ, follow the campus and the G.O.",
  });
  blocks.push({
    kind: "table",
    headers: ["Check", "Status", "What the record shows"],
    rows: report.checks.map((check) => [check.label, check.ok === true ? "Met on these entries" : check.ok === false ? "Not met on these entries" : "Needs an entry", check.detail]),
  });

  return blocks;
}
