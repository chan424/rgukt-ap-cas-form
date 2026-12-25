import { PAST_CHECKS } from "./constants";
import type { CasForm, ChecklistItem } from "./types";

export function uid(): string {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) return crypto.randomUUID();
  return `id-${Date.now().toString(36)}-${Math.random().toString(16).slice(2)}`;
}

function blankChecklist(): Record<string, ChecklistItem> {
  return Object.fromEntries(PAST_CHECKS.map((item) => [item.id, { yn: "", annexure: "", details: "" }]));
}

export function emptyForm(): CasForm {
  return {
    gmail: "",
    regulation: "2018",
    track: "",
    hasPhd: false,
    phdDate: "",
    hasProfessionalPg: false,
    professionalPg: "",
    facultyGroup: "science",
    paperMethod: "impact",
    includeScore: false,
    pastServiceClaim: false,
    general: {
      name: "",
      department: "",
      campus: "",
      dob: "",
      caste: "",
      appointmentDate: "",
      presentDesignation: "",
      presentPay: "",
      lastPromotionDate: "",
      lastStage: "",
      positionApplied: "",
      eligibilityDate: "",
      assessmentFrom: "",
      assessmentTo: "",
      address: "",
      mobile: "",
      landline: "",
      email: "",
    },
    qualifications: [],
    priorPosts: [],
    rguktPosts: [],
    pgYears: "",
    ugYears: "",
    pgCourses: "",
    ugCourses: "",
    researchYears: "",
    specialization: "",
    programmes: [],
    teaching: [],
    admin: [],
    exams: [],
    students: [],
    seminars: [],
    phd: [],
    projects: [],
    publications: [],
    awards: "",
    literary: "",
    other: ["", ""],
    enclosures: Array.from({ length: 12 }, () => ""),
    declarationDate: "",
    declarationPlace: "",
    workingAs: "",
    workingDept: "",
    workingSince: "",
    papers: [],
    books: [],
    ict: {
      year: "",
      pedagogy: "",
      curricula: "",
      moocCredits: "",
      moocModules: "",
      contentModules: "",
      coordinatorCredits: "",
      eContentCourse: "",
      eContentModule: "",
      eContentContribution: "",
      eContentEditor: "",
    },
    sponsored: [],
    consultancy: [],
    guidance: [],
    patents: [],
    policies: [],
    fellowships: [],
    lectures: [],
    pastChecklist: blankChecklist(),
  };
}

export function exampleForm(gmail: string): CasForm {
  const form = emptyForm();
  form.gmail = gmail;
  form.general.email = gmail;
  form.track = "10-11";
  form.hasPhd = true;
  form.phdDate = "2018-06-20";
  form.hasProfessionalPg = true;
  form.professionalPg = "M.Tech.";
  form.facultyGroup = "science";
  form.includeScore = false;
  form.general.name = "EXAMPLE FACULTY (REPLACE THIS NAME)";
  form.general.department = "Computer Science and Engineering";
  form.general.campus = "RGUKT Nuzvid";
  form.general.dob = "1988-05-15";
  form.general.caste = "OC";
  form.general.appointmentDate = "2019-08-01";
  form.general.presentDesignation = "Assistant Professor";
  form.general.presentPay = "Academic Level 10, rationalised entry pay Rs.57,700 (AGP Rs.6,000)";
  form.general.lastPromotionDate = "2019-08-01";
  form.general.lastStage = "Assistant Professor, Academic Level 10, on initial appointment";
  form.general.positionApplied = "Assistant Professor (Senior Scale, Academic Level 11)";
  form.general.eligibilityDate = "2023-08-01";
  form.general.assessmentFrom = "2019-08-01";
  form.general.assessmentTo = "2023-08-01";
  form.general.address = "Faculty quarters, RGUKT Nuzvid campus, Eluru District, Andhra Pradesh";
  form.general.mobile = "9000000000";
  form.general.landline = "";
  form.pgYears = "0";
  form.ugYears = "4";
  form.pgCourses = "Nil during the assessment period";
  form.ugCourses = "Programming, Data Structures, Database Systems";
  form.researchYears = "3";
  form.specialization = "Computer Science / Data Systems";
  form.qualifications = [
    {
      id: uid(),
      examination: "Ph.D.",
      board: "JNTUK",
      monthYear: "June 2018",
      percentage: "Awarded",
      division: "Awarded",
      subject: "Computer Science",
    },
    {
      id: uid(),
      examination: "M.Tech.",
      board: "JNTUK",
      monthYear: "May 2012",
      percentage: "78",
      division: "First class with distinction",
      subject: "Computer Science",
    },
    {
      id: uid(),
      examination: "B.Tech.",
      board: "JNTUK",
      monthYear: "May 2010",
      percentage: "74",
      division: "First",
      subject: "Computer Science",
    },
  ];
  form.rguktPosts = [
    {
      id: uid(),
      designation: "Assistant Professor",
      department: "Computer Science and Engineering",
      institute: "RGUKT Nuzvid",
      nature: "Teaching and research",
      from: "2019-08-01",
      to: "Till date",
      pay: "Academic Level 10",
    },
  ];
  form.programmes = [
    {
      id: uid(),
      name: "Faculty induction / orientation on teaching methodology",
      kind: "Orientation",
      place: "UGC-HRDC, University of Hyderabad",
      days: "21",
      from: "2020-01-06",
      to: "2020-01-26",
      sponsor: "UGC-HRDC",
    },
    {
      id: uid(),
      name: "Refresher course in Computer Science",
      kind: "Refresher",
      place: "UGC-HRDC, JNTUH",
      days: "14",
      from: "2021-11-08",
      to: "2021-11-21",
      sponsor: "UGC-HRDC",
    },
  ];
  form.teaching = [
    { id: uid(), year: "2019-20", sem: "II", course: "Programming", taught: "46", assigned: "52" },
    { id: uid(), year: "2020-21", sem: "I-II", course: "Data Structures", taught: "90", assigned: "104" },
    { id: uid(), year: "2021-22", sem: "I-II", course: "Database Systems", taught: "96", assigned: "108" },
    { id: uid(), year: "2022-23", sem: "I", course: "Operating Systems", taught: "48", assigned: "54" },
  ];
  form.admin = [
    {
      id: uid(),
      year: "2021-22",
      responsibility: "Department time-table coordinator",
      from: "2021-07-01",
      to: "2022-06-30",
      months: "12",
    },
  ];
  form.exams = [
    {
      id: uid(),
      year: "2020-21",
      semester: "I and II",
      qp: "2 papers",
      evaluation: "Yes",
      invigilation: "Yes",
      projects: "8",
      labs: "Yes",
    },
    {
      id: uid(),
      year: "2021-22",
      semester: "I and II",
      qp: "2 papers",
      evaluation: "Yes",
      invigilation: "Yes",
      projects: "10",
      labs: "Yes",
    },
    {
      id: uid(),
      year: "2022-23",
      semester: "I",
      qp: "1 paper",
      evaluation: "Yes",
      invigilation: "Yes",
      projects: "6",
      labs: "Yes",
    },
  ];
  form.students = [
    {
      id: uid(),
      year: "2021-22",
      activity: "Student technical club mentor",
      role: "Mentor",
      hours: "40",
    },
  ];
  form.publications = [
    {
      id: uid(),
      year: "2022",
      title: "Example paper title - replace with your own",
      journal: "Example peer-reviewed journal",
      volume: "Vol. 12, Issue 3, March 2022",
      listed: "Peer reviewed",
      inAssessment: true,
    },
  ];
  form.awards = "Nil";
  form.literary = "Nil";
  form.other = ["Example row only. Delete and enter your own credentials.", ""];
  form.enclosures = [
    "Ph.D. degree certificate",
    "M.Tech. and B.Tech. certificates",
    "Appointment order dated 01-08-2019",
    "Orientation course certificate (21 days)",
    "Refresher course certificate",
    "First page of the research paper",
    "Teaching-load statement from the department",
    "",
    "",
    "",
    "",
    "",
  ];
  form.declarationDate = "2026-12-26";
  form.declarationPlace = "Nuzvid";
  form.workingAs = "Assistant Professor";
  form.workingDept = "Computer Science and Engineering";
  form.workingSince = "2019-08-01";
  return form;
}
