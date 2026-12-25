export type TrackId = "10-11" | "11-12" | "12-13A" | "13A-14" | "14-15";

export type RegulationChoice = "2018" | "2010";

export type PaperMethod = "impact" | "flat" | "both";

export type YesNo = "" | "Yes" | "No";

export interface Qualification {
  id: string;
  examination: string;
  board: string;
  monthYear: string;
  percentage: string;
  division: string;
  subject: string;
}

export interface PriorPost {
  id: string;
  designation: string;
  institution: string;
  ratified: YesNo;
  nature: string;
  pay: string;
  joining: string;
  leaving: string;
}

export interface RguktPost {
  id: string;
  designation: string;
  department: string;
  institute: string;
  nature: string;
  from: string;
  to: string;
  pay: string;
}

export interface Programme {
  id: string;
  name: string;
  kind:
    | "Orientation"
    | "Refresher"
    | "Research Methodology"
    | "Workshop"
    | "Syllabus up-gradation"
    | "FDP / TLE / Technology"
    | "MOOC (e-certificate)"
    | "E-content / MOOC development"
    | "Other";
  place: string;
  days: string;
  from: string;
  to: string;
  sponsor: string;
}

export interface TeachingRow {
  id: string;
  year: string;
  sem: string;
  course: string;
  taught: string;
  assigned: string;
}

export interface AdminRow {
  id: string;
  year: string;
  responsibility: string;
  from: string;
  to: string;
  months: string;
}

export interface ExamRow {
  id: string;
  year: string;
  semester: string;
  qp: string;
  evaluation: string;
  invigilation: string;
  projects: string;
  labs: string;
}

export interface StudentRow {
  id: string;
  year: string;
  activity: string;
  role: string;
  hours: string;
}

export interface SeminarRow {
  id: string;
  year: string;
  activity: string;
  role: string;
  from: string;
  to: string;
  days: string;
}

export interface PhdRow {
  id: string;
  name: string;
  year: string;
  status: "Awarded" | "Submitted" | "Ongoing" | "";
  publications: string;
}

export interface ProjectRow {
  id: string;
  title: string;
  agency: string;
  fund: string;
  from: string;
  to: string;
}

export interface PublicationRow {
  id: string;
  year: string;
  title: string;
  journal: string;
  volume: string;
  listed: "UGC-CARE" | "Peer reviewed" | "Other" | "";
  inAssessment: boolean;
}

export interface ScorePaper {
  id: string;
  title: string;
  journal: string;
  year: string;
  listed: "UGC-CARE" | "Peer reviewed" | "Other" | "";
  impactFactor: string;
  authors: string;
  role: "single" | "two" | "first" | "corresponding" | "coauthor";
}

export interface ScoreBook {
  id: string;
  title: string;
  role: string;
  publisher: string;
  isbn: string;
  scope: "International" | "National" | "Chapter" | "Editor-International" | "Editor-National" | "Translation-book" | "Translation-chapter" | "";
  year: string;
}

export interface ScoreProject {
  id: string;
  title: string;
  kind: "Major" | "Minor" | "";
  role: "PI" | "Co-PI" | "Joint PI" | "";
  period: string;
  grantLakhs: string;
  agency: string;
  scope: "National" | "International" | "";
  status: "Completed" | "Ongoing" | "";
  year: string;
}

export interface ScoreConsultancy {
  id: string;
  title: string;
  period: string;
  amount: string;
  agency: string;
  scope: "National" | "International" | "";
  role: "PI" | "Co-PI" | "";
  year: string;
}

export interface ScoreGuidance {
  id: string;
  level: "Ph.D." | "M.Phil. / P.G. dissertation" | "";
  student: string;
  title: string;
  status: "Awarded" | "Submitted" | "";
  year: string;
  joint: boolean;
}

export interface ScorePatent {
  id: string;
  title: string;
  scope: "International" | "National" | "";
  year: string;
}

export interface ScorePolicy {
  id: string;
  title: string;
  submittedTo: string;
  scope: "International" | "National" | "State" | "";
  year: string;
}

export interface ScoreAward {
  id: string;
  name: string;
  body: string;
  scope: "International" | "National" | "State" | "University" | "";
  date: string;
}

export interface ScoreLecture {
  id: string;
  title: string;
  institution: string;
  scope: "International (abroad)" | "International (India)" | "National" | "State/University" | "";
  date: string;
  duration: string;
}

export interface ChecklistItem {
  yn: YesNo;
  annexure: string;
  details: string;
}

export interface IctClaim {
  year: string;
  pedagogy: string;
  curricula: string;
  moocCredits: string;
  moocModules: string;
  contentModules: string;
  coordinatorCredits: string;
  eContentCourse: string;
  eContentModule: string;
  eContentContribution: string;
  eContentEditor: string;
}

export interface CasForm {
  gmail: string;
  regulation: RegulationChoice;
  track: TrackId | "";
  hasPhd: boolean;
  phdDate: string;
  hasProfessionalPg: boolean;
  professionalPg: string;
  facultyGroup: "science" | "humanities";
  paperMethod: PaperMethod;
  includeScore: boolean;
  pastServiceClaim: boolean;
  general: {
    name: string;
    department: string;
    campus: string;
    dob: string;
    caste: string;
    appointmentDate: string;
    presentDesignation: string;
    presentPay: string;
    lastPromotionDate: string;
    lastStage: string;
    positionApplied: string;
    eligibilityDate: string;
    assessmentFrom: string;
    assessmentTo: string;
    address: string;
    mobile: string;
    landline: string;
    email: string;
  };
  qualifications: Qualification[];
  priorPosts: PriorPost[];
  rguktPosts: RguktPost[];
  pgYears: string;
  ugYears: string;
  pgCourses: string;
  ugCourses: string;
  researchYears: string;
  specialization: string;
  programmes: Programme[];
  teaching: TeachingRow[];
  admin: AdminRow[];
  exams: ExamRow[];
  students: StudentRow[];
  seminars: SeminarRow[];
  phd: PhdRow[];
  projects: ProjectRow[];
  publications: PublicationRow[];
  awards: string;
  literary: string;
  other: string[];
  enclosures: string[];
  declarationDate: string;
  declarationPlace: string;
  workingAs: string;
  workingDept: string;
  workingSince: string;
  papers: ScorePaper[];
  books: ScoreBook[];
  ict: IctClaim;
  sponsored: ScoreProject[];
  consultancy: ScoreConsultancy[];
  guidance: ScoreGuidance[];
  patents: ScorePatent[];
  policies: ScorePolicy[];
  fellowships: ScoreAward[];
  lectures: ScoreLecture[];
  pastChecklist: Record<string, ChecklistItem>;
}

export interface Check {
  id: string;
  label: string;
  ok: boolean | "unknown";
  detail: string;
}

export interface EligibilityReport {
  trackLabel: string;
  requiredYears: number | null;
  serviceYears: number | null;
  suggestedEligibility: string;
  suggestedAssessmentFrom: string;
  suggestedAssessmentTo: string;
  beforeCutoff: boolean | null;
  checks: Check[];
}

export interface ScoreLine {
  group: string;
  label: string;
  scores: number[];
  total: number;
}

export interface ScoreReport {
  lines: ScoreLine[];
  paperFlat: number;
  paperImpact: number;
  paperBoth: number;
  selectedPaper: number;
  policyLecturesRaw: number;
  policyLecturesUsed: number;
  total: number;
  altImpact: number;
  altFlat: number;
  altBoth: number;
  categoriesUsed: number;
  capApplied: boolean;
  minimum: number | null;
  meetsMinimum: boolean | "unknown";
  warnings: string[];
}
