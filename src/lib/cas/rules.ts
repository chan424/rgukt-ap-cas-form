import { CUTOFF, PRESENT_PAY, TRACKS, YEAR_COLS } from "./constants";
import type {
  CasForm,
  Check,
  EligibilityReport,
  PaperMethod,
  ScoreLine,
  ScoreReport,
  TrackId,
} from "./types";

export function formatDate(iso: string): string {
  if (!iso) return "";
  const [y, m, d] = iso.split("-");
  if (!y || !m || !d) return iso;
  return `${d}-${m}-${y}`;
}

export function addYears(iso: string, years: number): string {
  if (!iso) return "";
  const date = new Date(`${iso}T00:00:00`);
  if (Number.isNaN(date.getTime())) return "";
  date.setFullYear(date.getFullYear() + years);
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function num(value: string): number {
  const n = Number(String(value).replace(/,/g, "").trim());
  return Number.isFinite(n) ? n : 0;
}

function yearOf(value: string): number | null {
  const match = value.match(/(19|20)\d{2}/);
  return match ? Number(match[0]) : null;
}

export function yearBucket(value: string): number {
  const year = yearOf(value);
  if (year == null) return 5;
  if (year >= 2025) return 0;
  if (year === 2024) return 1;
  if (year === 2023) return 2;
  if (year === 2022) return 3;
  if (year === 2021) return 4;
  return 5;
}

export function requiredYears(form: CasForm): number | null {
  if (!form.track) return null;
  if (form.track === "10-11") {
    if (form.hasPhd) return 4;
    if (form.hasProfessionalPg) return 5;
    return 6;
  }
  if (form.track === "11-12") return 5;
  if (form.track === "12-13A" || form.track === "13A-14") return 3;
  return 10;
}

export function serviceStart(form: CasForm): string {
  if (form.general.lastPromotionDate) return form.general.lastPromotionDate;
  if (form.track === "10-11") return form.general.appointmentDate;
  return "";
}

export function teachPercent(taught: string, assigned: string): number | null {
  const a = num(taught);
  const b = num(assigned);
  if (b <= 0) return null;
  return (a / b) * 100;
}

export function teachGrade(percent: number): "Good" | "Satisfactory" | "Not satisfactory" {
  if (percent >= 80) return "Good";
  if (percent >= 70) return "Satisfactory";
  return "Not satisfactory";
}

function impactPoints(factor: number): number {
  if (factor <= 0) return 5;
  if (factor < 1) return 10;
  if (factor < 2) return 15;
  if (factor < 5) return 20;
  if (factor <= 10) return 25;
  return 30;
}

function authorShare(authors: number, role: CasForm["papers"][number]["role"]): number {
  const count = Math.max(1, authors || 1);
  if (count === 1 || role === "single") return 1;
  if (count === 2 || role === "two") return 0.7;
  if (role === "first" || role === "corresponding") return 0.7;
  return 0.3;
}

function paperBase(form: CasForm): number {
  return form.facultyGroup === "humanities" ? 10 : 8;
}

function round1(n: number): number {
  return Math.round(n * 10) / 10;
}

interface Bit {
  group: string;
  label: string;
  points: number;
  bucket: number;
  category: number;
  cappedPool: boolean;
}

function emptyScores(): number[] {
  return [0, 0, 0, 0, 0, 0];
}

function programmeBlocks(form: CasForm): { orientation: boolean; blocks: number; detail: string } {
  const courses = form.programmes.filter((row) => row.kind !== "Orientation" && row.kind !== "Other");
  const orientation = form.programmes.some((row) => row.kind === "Orientation" && num(row.days) >= 21);
  const mooc = courses.filter((row) => row.kind === "MOOC (e-certificate)" || row.kind === "E-content / MOOC development").length;
  const long = courses.filter((row) => row.kind !== "MOOC (e-certificate)" && row.kind !== "E-content / MOOC development" && num(row.days) >= 10).length;
  const short = courses.filter(
    (row) =>
      row.kind !== "MOOC (e-certificate)" &&
      row.kind !== "E-content / MOOC development" &&
      num(row.days) >= 5 &&
      num(row.days) < 10,
  ).length;
  const blocks = long + Math.floor(short / 2) + mooc;
  const detail = `${long} course(s) of 10 days or more, ${short} course(s) of 5 to 9 days (two of these count as one), ${mooc} MOOC / e-content claim(s).`;
  return { orientation, blocks, detail };
}

function activityYears(form: CasForm): Map<string, Set<string>> {
  const map = new Map<string, Set<string>>();
  const add = (year: string, tag: string) => {
    const key = year.trim();
    if (!key) return;
    const set = map.get(key) ?? new Set<string>();
    set.add(tag);
    map.set(key, set);
  };
  form.admin.forEach((row) => row.responsibility.trim() && add(row.year, "admin"));
  form.exams.forEach((row) => {
    if ([row.qp, row.evaluation, row.invigilation, row.projects, row.labs].some((v) => v.trim())) add(row.year, "exam");
  });
  form.students.forEach((row) => row.activity.trim() && add(row.year, "student"));
  form.seminars.forEach((row) => row.activity.trim() && add(row.year, "seminar"));
  form.phd.forEach((row) => row.name.trim() && add(row.year, "phd"));
  form.projects.forEach((row) => row.title.trim() && add(row.from.slice(0, 4) || row.to.slice(0, 4), "project"));
  form.publications.forEach((row) => row.title.trim() && row.listed && row.listed !== "Other" && add(row.year, "paper"));
  return map;
}

export function eligibility(form: CasForm): EligibilityReport {
  const track = form.track ? TRACKS[form.track] : null;
  const years = requiredYears(form);
  const start = serviceStart(form);
  const suggestedEligibility = years && start ? addYears(start, years) : "";
  const suggestedAssessmentFrom = start;
  const suggestedAssessmentTo =
    suggestedEligibility && suggestedEligibility <= CUTOFF ? suggestedEligibility : suggestedEligibility ? CUTOFF : "";
  const serviceYears =
    start && (form.general.eligibilityDate || suggestedEligibility)
      ? round1(
          (new Date(`${form.general.eligibilityDate || suggestedEligibility}T00:00:00`).getTime() -
            new Date(`${start}T00:00:00`).getTime()) /
            (365.25 * 86_400_000),
        )
      : null;
  const eligibilityDate = form.general.eligibilityDate || suggestedEligibility;
  const beforeCutoff = eligibilityDate ? eligibilityDate <= CUTOFF : null;
  const checks: Check[] = [];
  const prog = programmeBlocks(form);
  const pubs = form.publications.filter((row) => row.title.trim() && row.listed && row.listed !== "Other");
  const during = pubs.filter((row) => row.inAssessment);
  const awarded = form.phd.filter((row) => row.status === "Awarded");
  const guided = form.phd.filter((row) => row.name.trim());

  if (!form.track || !track || years == null) {
    checks.push({
      id: "track",
      label: "Promotion applied for",
      ok: "unknown",
      detail: "Choose the academic level you are moving to. RGUKT is a university, so the university-teacher row of G.O.Ms.No.14 applies.",
    });
  } else {
    checks.push({
      id: "track",
      label: "Promotion applied for",
      ok: true,
      detail: `${track.fromTitle} to ${track.toTitle}. Pay on the next level: ${track.appliedPay}.`,
    });
    checks.push({
      id: "service",
      label: `Service of ${years} year(s) in the present level, completed on or before 31-12-2024`,
      ok: !start || !eligibilityDate ? "unknown" : beforeCutoff === true && (serviceYears ?? 0) + 0.02 >= years,
      detail: !start
        ? "Enter the date you joined this academic level (for Level 10, the date of appointment in the university)."
        : `Counted from ${formatDate(start)}. Suggested date of eligibility: ${formatDate(suggestedEligibility)}. The campus will not process an eligibility date after 31-12-2024.`,
    });
  }

  if (form.track === "10-11") {
    const route = form.hasPhd ? "4 years, because a Ph.D. is recorded" : form.hasProfessionalPg ? `5 years, because ${form.professionalPg || "a professional P.G."} is recorded and a Ph.D. is not` : "6 years, because neither a Ph.D. nor an M.Phil. / professional P.G. (M.Tech., M.E., and the like) is recorded";
    checks.push({
      id: "qual-years",
      label: "Which service length applies",
      ok: true,
      detail: `${route}. M.Tech. is named in G.O.Ms.No.14 as a professional postgraduate degree. It shortens Level 10 to Level 11 from 6 years to 5. It does not remove the Ph.D. condition on later levels.`,
    });
    checks.push({
      id: "orientation",
      label: "One orientation course of 21 days on teaching methodology",
      ok: form.programmes.length === 0 ? "unknown" : prog.orientation,
      detail: prog.orientation
        ? "An orientation of at least 21 days is entered."
        : "Add the course under programmes and set the kind to Orientation. Shorter induction programmes do not meet this line.",
    });
    checks.push({
      id: "refresher",
      label: "One refresher / research methodology / workshop / FDP of at least 5 days, or one MOOC with e-certificate, or e-content in four quadrants",
      ok: form.programmes.length === 0 ? "unknown" : prog.blocks >= 1,
      detail: prog.detail,
    });
    checks.push({
      id: "paper",
      label: "One research publication in a peer-reviewed or UGC-listed journal during the assessment period",
      ok: form.publications.length === 0 ? "unknown" : during.length >= 1,
      detail: `${during.length} qualifying paper(s) marked as during the assessment period. Papers marked Other are not counted.`,
    });
  }

  if (form.track === "11-12" || form.track === "12-13A" || form.track === "13A-14") {
    checks.push({
      id: "phd",
      label: "Ph.D. in the subject or an allied / relevant discipline",
      ok: form.hasPhd ? true : false,
      detail: form.hasPhd
        ? `Ph.D. date entered: ${formatDate(form.phdDate) || "date not entered"}.`
        : "For university teachers, G.O.Ms.No.14 requires a Ph.D. for movement from Level 11 upwards. An M.Tech. alone does not meet this line.",
    });
  }

  if (form.track === "11-12") {
    checks.push({
      id: "courses",
      label: "Two courses in the last five years (a 10-day course counts as one; two 5-day courses count as one; a MOOC or 10-module e-content claim counts as one)",
      ok: form.programmes.length === 0 ? "unknown" : prog.blocks >= 2,
      detail: prog.detail,
    });
    checks.push({
      id: "papers3",
      label: "Three research papers in peer-reviewed or UGC-listed journals during the assessment period",
      ok: form.publications.length === 0 ? "unknown" : during.length >= 3,
      detail: `${during.length} qualifying paper(s) marked as during the assessment period.`,
    });
  }

  if (form.track === "12-13A") {
    checks.push({
      id: "course1",
      label: "One course in the last three years (10 days, or two of 5 days, or a MOOC, or e-content of at least 10 modules)",
      ok: form.programmes.length === 0 ? "unknown" : prog.blocks >= 1,
      detail: prog.detail,
    });
    checks.push({
      id: "pubs7",
      label: "At least seven peer-reviewed or UGC-listed publications, of which three are during the assessment period",
      ok: form.publications.length === 0 ? "unknown" : pubs.length >= 7 && during.length >= 3,
      detail: `${pubs.length} qualifying publication(s) in all, ${during.length} marked as during the assessment period.`,
    });
    checks.push({
      id: "guide",
      label: "Evidence of having guided at least one Ph.D. candidate",
      ok: form.phd.length === 0 ? "unknown" : guided.length >= 1,
      detail: guided.length ? `${guided.length} scholar(s) entered. Awarded, submitted and ongoing all count for this line.` : "Enter the scholar under Ph.D. guidance.",
    });
  }

  if (form.track === "13A-14") {
    checks.push({
      id: "pubs10",
      label: "At least ten peer-reviewed or UGC-listed publications, of which three are during the assessment period",
      ok: form.publications.length === 0 ? "unknown" : pubs.length >= 10 && during.length >= 3,
      detail: `${pubs.length} qualifying publication(s) in all, ${during.length} during the assessment period.`,
    });
    checks.push({
      id: "awarded",
      label: "A doctoral candidate successfully guided (degree awarded)",
      ok: form.phd.length === 0 ? "unknown" : awarded.length >= 1,
      detail: awarded.length ? `${awarded.length} awarded.` : "Ongoing guidance is not enough for Professor. The degree must have been awarded.",
    });
  }

  if (form.track === "14-15") {
    checks.push({
      id: "pubs10b",
      label: "At least ten publications in peer-reviewed or UGC-listed journals",
      ok: form.publications.length === 0 ? "unknown" : pubs.length >= 10,
      detail: `${pubs.length} qualifying publication(s) entered. The selection also looks at the 10 best publications of the last 10 years.`,
    });
    checks.push({
      id: "two-phd",
      label: "Ph.D. awarded to two candidates under your supervision during the assessment period",
      ok: form.phd.length === 0 ? "unknown" : awarded.length >= 2,
      detail: `${awarded.length} awarded scholar(s) entered.`,
    });
  }

  if (form.track && form.track !== "14-15") {
    const byYear = activityYears(form);
    const teachingYears = new Map<string, { taught: number; assigned: number }>();
    form.teaching.forEach((row) => {
      const key = row.year.trim();
      if (!key) return;
      const cur = teachingYears.get(key) ?? { taught: 0, assigned: 0 };
      cur.taught += num(row.taught);
      cur.assigned += num(row.assigned);
      teachingYears.set(key, cur);
    });
    const graded = [...teachingYears.entries()].map(([year, load]) => {
      const pct = load.assigned > 0 ? (load.taught / load.assigned) * 100 : null;
      const tGrade = pct == null ? null : teachGrade(pct);
      const tags = byYear.get(year)?.size ?? 0;
      const aGrade = tags >= 3 ? "Good" : tags >= 1 ? "Satisfactory" : "Not satisfactory";
      let overall: string = "Not satisfactory";
      if (tGrade === "Good" && aGrade !== "Not satisfactory") overall = "Good";
      else if (tGrade === "Satisfactory" && aGrade !== "Not satisfactory") overall = "Satisfactory";
      return { year, pct, tGrade, tags, aGrade, overall };
    });
    const okYears = graded.filter((row) => row.overall === "Good" || row.overall === "Satisfactory").length;
    const need = form.track === "10-11" ? (years === 4 ? 3 : years === 5 ? 4 : 5) : form.track === "11-12" ? 4 : 2;
    const span = form.track === "10-11" ? years : form.track === "11-12" ? 5 : 3;
    checks.push({
      id: "grading",
      label: `Good or Satisfactory in at least ${need} of the last ${span} years (Appendix II, Table 1)`,
      ok: graded.length === 0 ? "unknown" : okYears >= need,
      detail:
        graded.length === 0
          ? "Enter teaching load year by year. Good teaching is 80% and above. Satisfactory is 70% to below 80%. Activity is Good when at least three of: administration, examination duty, student activity, seminar organised, Ph.D. guidance, sponsored project, a qualifying paper."
          : graded
              .map(
                (row) =>
                  `${row.year}: teaching ${row.pct == null ? "n/a" : `${round1(row.pct)}% (${row.tGrade})`}, activity categories ${row.tags} (${row.aGrade}), overall ${row.overall}`,
              )
              .join("; "),
    });
  }

  if (form.pastServiceClaim && form.track && form.track !== "10-11") {
    checks.push({
      id: "past",
      label: "Past service is claimed only with the first CAS promotion",
      ok: false,
      detail: "G.O.Ms.No.20, clause 4.5: a claim for past service is entertained only when you claim the first promotion (Level 10 to Level 11). Later stages cannot add it.",
    });
  } else if (form.pastServiceClaim) {
    checks.push({
      id: "past",
      label: "Past-service checklist (G.O.Ms.No.20, clause 4.11)",
      ok: "unknown",
      detail: "Fill the checklist and attach the proofs. The departmental committee verifies it. This screen does not certify past service.",
    });
  }

  if (form.regulation === "2010") {
    checks.push({
      id: "reg",
      label: "Option to be considered under the 2010 Regulations",
      ok: beforeCutoff === false ? false : "unknown",
      detail:
        "The UGC 4th Amendment of 6 June 2024 allows a teacher who had qualified, or was likely to qualify, by 31-12-2024 under the 2010 Regulations to choose 2010 or 2018. The University's renewed notice is under UGC Regulations, not AICTE. Record the choice here and confirm it with the campus. The proforma generated is the University's prescribed form.",
    });
  }

  return {
    trackLabel: track ? track.short : "Not chosen",
    requiredYears: years,
    serviceYears,
    suggestedEligibility,
    suggestedAssessmentFrom,
    suggestedAssessmentTo,
    beforeCutoff,
    checks,
  };
}

function bookPoints(scope: CasForm["books"][number]["scope"]): number {
  switch (scope) {
    case "International":
      return 12;
    case "National":
      return 10;
    case "Chapter":
      return 5;
    case "Editor-International":
      return 10;
    case "Editor-National":
      return 8;
    case "Translation-book":
      return 8;
    case "Translation-chapter":
      return 3;
    default:
      return 0;
  }
}

function push(bits: Bit[], bit: Bit) {
  if (bit.points > 0) bits.push(bit);
}

function paperPoints(form: CasForm, method: PaperMethod): { bits: Bit[]; flat: number; impact: number; both: number } {
  let flat = 0;
  let impact = 0;
  let both = 0;
  const bits: Bit[] = [];
  const base = paperBase(form);
  form.papers.forEach((paper) => {
    if (!paper.title.trim() || paper.listed === "Other" || paper.listed === "") return;
    const share = authorShare(num(paper.authors) || (paper.role === "single" ? 1 : 2), paper.role);
    const impactScore = impactPoints(num(paper.impactFactor));
    const flatScore = round1(base * share);
    const impactOnly = round1(impactScore * share);
    const summed = round1((base + impactScore) * share);
    flat += flatScore;
    impact += impactOnly;
    both += summed;
    const used = method === "flat" ? flatScore : method === "both" ? summed : impactOnly;
    push(bits, {
      group: "A",
      label: method === "flat" ? "Research papers (Table 2 flat score)" : method === "both" ? "Research papers (flat plus impact-factor points)" : "Research papers (impact-factor scale)",
      points: used,
      bucket: yearBucket(paper.year),
      category: 1,
      cappedPool: false,
    });
  });
  return { bits, flat: round1(flat), impact: round1(impact), both: round1(both) };
}

function collect(form: CasForm, method: PaperMethod): { bits: Bit[]; flat: number; impact: number; both: number } {
  const papers = paperPoints(form, method);
  const bits = [...papers.bits];
  form.books.forEach((book) => {
    push(bits, {
      group: "B",
      label: "Publications other than research papers",
      points: bookPoints(book.scope),
      bucket: yearBucket(book.year),
      category: 2,
      cappedPool: false,
    });
  });
  const ictYear = yearBucket(form.ict.year);
  const ict: [string, number][] = [
    ["Development of innovative pedagogy", num(form.ict.pedagogy) * 5],
    ["Design of new curricula and courses", num(form.ict.curricula) * 2],
    ["MOOCs, complete course (5 marks per credit; a 4-credit course is 20)", num(form.ict.moocCredits) * 5],
    ["MOOC module / lecture developed in four quadrants", num(form.ict.moocModules) * 5],
    ["Content writer for a MOOC module", num(form.ict.contentModules) * 2],
    ["Course coordinator for MOOCs (2 marks per credit)", num(form.ict.coordinatorCredits) * 2],
    ["E-content in four quadrants for a complete course", num(form.ict.eContentCourse) * 12],
    ["E-content per module", num(form.ict.eContentModule) * 5],
    ["Contribution to an e-content module", num(form.ict.eContentContribution) * 2],
    ["Editor of e-content for a complete course", num(form.ict.eContentEditor) * 10],
  ];
  ict.forEach(([label, points]) =>
    push(bits, { group: "C", label, points: round1(points), bucket: ictYear, category: 3, cappedPool: false }),
  );
  form.sponsored.forEach((row) => {
    if (!row.title.trim() || !row.status) return;
    const lakhs = num(row.grantLakhs);
    let points = 0;
    if (row.status === "Completed") points = lakhs > 10 ? 10 : lakhs > 0 ? 5 : 0;
    if (row.status === "Ongoing") points = lakhs > 10 ? 5 : lakhs > 0 ? 2 : 0;
    if (row.role === "Co-PI" || row.role === "Joint PI") points *= 0.5;
    push(bits, {
      group: "D",
      label: "Sponsored research projects",
      points: round1(points),
      bucket: yearBucket(row.year),
      category: 4,
      cappedPool: false,
    });
  });
  form.consultancy.forEach((row) => {
    if (!row.title.trim()) return;
    const points = row.role === "Co-PI" ? 1.5 : 3;
    push(bits, {
      group: "D",
      label: "Consultancy",
      points,
      bucket: yearBucket(row.year),
      category: 4,
      cappedPool: false,
    });
  });
  form.guidance.forEach((row) => {
    if (!row.student.trim() || !row.level || !row.status) return;
    let points = 0;
    if (row.level === "Ph.D.") points = row.status === "Awarded" ? 10 : 5;
    if (row.level === "M.Phil. / P.G. dissertation") points = row.status === "Awarded" ? 2 : 0;
    if (row.joint && row.level === "Ph.D.") points = round1(points * 0.7);
    push(bits, {
      group: "E",
      label: "Research guidance",
      points,
      bucket: yearBucket(row.year),
      category: 4,
      cappedPool: false,
    });
  });
  form.patents.forEach((row) => {
    if (!row.title.trim() || !row.scope) return;
    push(bits, {
      group: "F",
      label: "Patents",
      points: row.scope === "International" ? 10 : 7,
      bucket: yearBucket(row.year),
      category: 5,
      cappedPool: false,
    });
  });
  form.policies.forEach((row) => {
    if (!row.title.trim() || !row.scope) return;
    const points = row.scope === "International" ? 10 : row.scope === "National" ? 7 : 4;
    push(bits, { group: "G", label: "Policy documents", points, bucket: yearBucket(row.year), category: 5, cappedPool: true });
  });
  form.fellowships.forEach((row) => {
    if (!row.name.trim() || !row.scope) return;
    const points = row.scope === "International" ? 7 : row.scope === "National" ? 5 : 0;
    push(bits, {
      group: "H",
      label: "Fellowships / awards",
      points,
      bucket: yearBucket(row.date),
      category: 5,
      cappedPool: false,
    });
  });
  form.lectures.forEach((row) => {
    if (!row.title.trim() || !row.scope) return;
    const points =
      row.scope === "International (abroad)" ? 7 : row.scope === "International (India)" ? 5 : row.scope === "National" ? 3 : 2;
    push(bits, {
      group: "I",
      label: "Invited lectures / papers presented",
      points,
      bucket: yearBucket(row.date),
      category: 6,
      cappedPool: true,
    });
  });
  return { bits, flat: papers.flat, impact: papers.impact, both: papers.both };
}

function totalOf(bits: Bit[], paperSwap: number | null, selectedPaper: number): { total: number; usedCap: number; rawCap: number; capApplied: boolean; categories: number } {
  const body = bits.filter((bit) => !bit.cappedPool).reduce((sum, bit) => sum + bit.points, 0) - selectedPaper + (paperSwap ?? selectedPaper);
  const rawCap = bits.filter((bit) => bit.cappedPool).reduce((sum, bit) => sum + bit.points, 0);
  const capApplied = rawCap > 0 && rawCap > 0.3 * (body + rawCap);
  const usedCap = capApplied ? round1((0.3 / 0.7) * body) : round1(rawCap);
  const categories = new Set(bits.filter((bit) => bit.points > 0).map((bit) => bit.category)).size;
  return { total: round1(body + usedCap), usedCap, rawCap: round1(rawCap), capApplied, categories };
}

export function abcExpected(form: CasForm): { rows: ScoreLine[]; a: number; b: number; c: number; total: number } {
  const line = (group: string, label: string): ScoreLine => ({ group, label, scores: emptyScores(), total: 0 });
  const add = (row: ScoreLine, points: number, bucket: number) => {
    if (!points) return;
    row.scores[bucket] = round1(row.scores[bucket] + points);
    row.total = round1(row.total + points);
  };
  const subtotal = (group: string, label: string, rows: ScoreLine[]): ScoreLine => {
    const row = line(group, label);
    rows.forEach((item) => {
      item.scores.forEach((value, index) => {
        row.scores[index] = round1(row.scores[index] + value);
      });
      row.total = round1(row.total + item.total);
    });
    return row;
  };
  const paperScore = (paper: CasForm["papers"][number]): number => {
    if (!paper.title.trim() || paper.listed === "Other" || paper.listed === "") return 0;
    const share = authorShare(num(paper.authors) || (paper.role === "single" ? 1 : 2), paper.role);
    const base = paperBase(form);
    const impact = impactPoints(num(paper.impactFactor));
    if (form.paperMethod === "flat") return round1(base * share);
    if (form.paperMethod === "both") return round1((base + impact) * share);
    return round1(impact * share);
  };

  const care = line("A", "a. Research papers in UGC-listed / CARE journals");
  const peer = line("A", "b. Research papers in peer-reviewed journals");
  form.papers.forEach((paper) => {
    const points = paperScore(paper);
    const target = paper.listed === "UGC-CARE" ? care : paper.listed === "Peer reviewed" ? peer : null;
    if (target) add(target, points, yearBucket(paper.year));
  });
  const aRows = [care, peer];
  const aTotal = subtotal("A", "Expected score, Category A", aRows);

  const books = [
    line("B", "a. Books published by international publishers (12)"),
    line("B", "b. Books published by national publishers (10)"),
    line("B", "c. Chapters in edited books (5)"),
    line("B", "d. Editor of a book, international publisher (10)"),
    line("B", "e. Editor of a book, national publisher (8)"),
    line("B", "f. Translation of a book (8)"),
    line("B", "g. Translation of a chapter (3)"),
  ];
  const bookIndex: Record<string, number> = {
    International: 0,
    National: 1,
    Chapter: 2,
    "Editor-International": 3,
    "Editor-National": 4,
    "Translation-book": 5,
    "Translation-chapter": 6,
  };
  form.books.forEach((book) => {
    const index = bookIndex[book.scope];
    if (index == null || !book.title.trim()) return;
    add(books[index], bookPoints(book.scope), yearBucket(book.year));
  });
  const bTotal = subtotal("B", "Expected score, Category B", books);

  const ictYear = yearBucket(form.ict.year);
  const ictSpecs: [string, number][] = [
    ["a. Development of innovative pedagogy (5 each)", num(form.ict.pedagogy) * 5],
    ["b. Design of new curricula and courses (2 each)", num(form.ict.curricula) * 2],
    ["c. Complete MOOC (5 marks per credit)", num(form.ict.moocCredits) * 5],
    ["d. MOOC module or lecture in four quadrants (5 each)", num(form.ict.moocModules) * 5],
    ["e. Content writer for a MOOC module (2 each)", num(form.ict.contentModules) * 2],
    ["f. Course coordinator for a MOOC (2 marks per credit)", num(form.ict.coordinatorCredits) * 2],
    ["g. E-content in four quadrants for a complete course (12)", num(form.ict.eContentCourse) * 12],
    ["h. E-content per module (5)", num(form.ict.eContentModule) * 5],
    ["i. Contribution to an e-content module (2)", num(form.ict.eContentContribution) * 2],
    ["j. Editor of e-content for a complete course (10)", num(form.ict.eContentEditor) * 10],
  ];
  const ictRows = ictSpecs.map(([label, points]) => {
    const row = line("C", label);
    add(row, round1(points), ictYear);
    return row;
  });
  const cTotal = subtotal("C", "Expected score, Category C", ictRows);
  const all = subtotal("", "Expected total, Categories A + B + C", [aTotal, bTotal, cTotal]);

  return {
    rows: [...aRows, aTotal, ...books, bTotal, ...ictRows, cTotal, all],
    a: aTotal.total,
    b: bTotal.total,
    c: cTotal.total,
    total: all.total,
  };
}

export function researchScore(form: CasForm): ScoreReport {
  const selected = collect(form, form.paperMethod);
  const main = totalOf(selected.bits, null, form.paperMethod === "flat" ? selected.flat : form.paperMethod === "both" ? selected.both : selected.impact);
  const altImpact = totalOf(selected.bits, selected.impact, form.paperMethod === "impact" ? selected.impact : form.paperMethod === "flat" ? selected.flat : selected.both).total;
  const altFlat = totalOf(selected.bits, selected.flat, form.paperMethod === "impact" ? selected.impact : form.paperMethod === "flat" ? selected.flat : selected.both).total;
  const altBoth = totalOf(selected.bits, selected.both, form.paperMethod === "impact" ? selected.impact : form.paperMethod === "flat" ? selected.flat : selected.both).total;

  const grouped = new Map<string, ScoreLine>();
  selected.bits.forEach((bit) => {
    const key = `${bit.group}|${bit.label}`;
    const line = grouped.get(key) ?? { group: bit.group, label: bit.label, scores: emptyScores(), total: 0 };
    const share = bit.cappedPool && main.capApplied && main.rawCap > 0 ? main.usedCap / main.rawCap : 1;
    const points = round1(bit.points * share);
    line.scores[bit.bucket] = round1(line.scores[bit.bucket] + points);
    line.total = round1(line.total + points);
    grouped.set(key, line);
  });

  const warnings: string[] = [];
  if (main.categories > 0 && main.categories < 3) {
    warnings.push("Table 2 says the research score shall be from a minimum of three categories out of six. This working has fewer than three.");
  }
  if (main.capApplied) {
    warnings.push("Policy documents and invited lectures together are capped at 30% of the total research score. The total below uses that cap.");
  }
  if (form.fellowships.some((row) => row.scope === "State" || row.scope === "University")) {
    warnings.push("Table 2 scores international awards at 7 and national awards at 5. State and university awards are recorded, but they do not add marks.");
  }

  const minimum = form.track === "12-13A" ? 70 : form.track === "13A-14" ? 110 : null;
  const hasAny = selected.bits.length > 0;
  const meetsMinimum: ScoreReport["meetsMinimum"] =
    minimum == null ? "unknown" : !hasAny ? "unknown" : main.total + 0.001 >= minimum;

  return {
    lines: [...grouped.values()],
    paperFlat: selected.flat,
    paperImpact: selected.impact,
    paperBoth: selected.both,
    selectedPaper: round1(form.paperMethod === "flat" ? selected.flat : form.paperMethod === "both" ? selected.both : selected.impact),
    policyLecturesRaw: main.rawCap,
    policyLecturesUsed: main.usedCap,
    total: main.total,
    altImpact,
    altFlat,
    altBoth,
    categoriesUsed: main.categories,
    capApplied: main.capApplied,
    minimum,
    meetsMinimum,
    warnings,
  };
}

export function scoreIsRequired(track: TrackId | ""): boolean {
  return track === "12-13A" || track === "13A-14";
}

export function methodLabel(method: PaperMethod): string {
  if (method === "flat") return "Table 2 flat score (8 per paper in sciences / engineering, 10 in humanities), then the author share";
  if (method === "both") return "Flat score plus the impact-factor points, then the author share";
  return "Impact-factor scale printed under Table 2 (5 / 10 / 15 / 20 / 25 / 30), then the author share";
}

export function presentPayFor(track: TrackId | ""): string {
  if (!track) return "";
  return PRESENT_PAY[TRACKS[track].fromLevel] ?? "";
}

export { YEAR_COLS };
