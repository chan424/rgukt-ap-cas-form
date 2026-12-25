import type { TrackId } from "./types";

export const APP_NAME = "RGUKT AP CAS Form";

export const CUTOFF = "2024-12-31";
export const DEADLINE_LABEL = "13 January 2027, 5:00 PM";
export const DEADLINE_ISO = "2027-01-13T17:00:00+05:30";

export const CAMPUSES = [
  "RGUKT RK Valley (Idupulapaya)",
  "RGUKT Nuzvid",
  "RGUKT Ongole",
  "RGUKT Srikakulam",
] as const;

export const DEPARTMENTS = [
  "Computer Science and Engineering",
  "Electronics and Communication Engineering",
  "Electrical and Electronics Engineering",
  "Mechanical Engineering",
  "Civil Engineering",
  "Chemical Engineering",
  "Metallurgical and Materials Engineering",
  "Mathematics",
  "Physics",
  "Chemistry",
  "Biology",
  "English",
  "Management / Humanities",
  "Other",
] as const;

export const YEAR_COLS = [
  "2025-26",
  "2024-25",
  "2023-24",
  "2022-23",
  "2021-22",
  "2020-21 and before",
] as const;

export const TRACKS: Record<
  TrackId,
  {
    fromLevel: string;
    toLevel: string;
    fromTitle: string;
    toTitle: string;
    appliedPay: string;
    short: string;
  }
> = {
  "10-11": {
    fromLevel: "10",
    toLevel: "11",
    fromTitle: "Assistant Professor (Academic Level 10)",
    toTitle: "Assistant Professor (Senior Scale, Academic Level 11)",
    appliedPay: "Rs.68,900 - Rs.2,05,500 (Academic Level 11)",
    short: "Level 10 to Level 11",
  },
  "11-12": {
    fromLevel: "11",
    toLevel: "12",
    fromTitle: "Assistant Professor (Senior Scale, Academic Level 11)",
    toTitle: "Assistant Professor (Selection Grade, Academic Level 12)",
    appliedPay: "Rs.79,800 - Rs.2,11,500 (Academic Level 12)",
    short: "Level 11 to Level 12",
  },
  "12-13A": {
    fromLevel: "12",
    toLevel: "13A",
    fromTitle: "Assistant Professor (Selection Grade, Academic Level 12)",
    toTitle: "Associate Professor (Academic Level 13A)",
    appliedPay: "Rs.1,31,400 - Rs.2,17,100 (Academic Level 13A)",
    short: "Level 12 to Level 13A",
  },
  "13A-14": {
    fromLevel: "13A",
    toLevel: "14",
    fromTitle: "Associate Professor (Academic Level 13A)",
    toTitle: "Professor (Academic Level 14)",
    appliedPay: "Rs.1,44,200 - Rs.2,18,200 (Academic Level 14)",
    short: "Level 13A to Level 14",
  },
  "14-15": {
    fromLevel: "14",
    toLevel: "15",
    fromTitle: "Professor (Academic Level 14)",
    toTitle: "Senior Professor (Academic Level 15)",
    appliedPay: "Rs.1,82,200 - Rs.2,24,100 (Academic Level 15)",
    short: "Level 14 to Level 15",
  },
};

export const PRESENT_PAY: Record<string, string> = {
  "10": "Academic Level 10, rationalised entry pay Rs.57,700 (AGP Rs.6,000)",
  "11": "Academic Level 11, rationalised entry pay Rs.68,900 (AGP Rs.7,000)",
  "12": "Academic Level 12, rationalised entry pay Rs.79,800 (AGP Rs.8,000)",
  "13A": "Academic Level 13A, rationalised entry pay Rs.1,31,400 (AGP Rs.9,000)",
  "14": "Academic Level 14, rationalised entry pay Rs.1,44,200 (AGP Rs.10,000)",
};

export const PAST_CHECKS: { id: string; title: string; note: string }[] = [
  {
    id: "ad",
    title: "Appointed through an All-India advertisement (colleges: at least a state-level open advertisement)?",
    note: "If not, G.O.Ms.No.20 says that service is not counted.",
  },
  {
    id: "masters",
    title: "Holding a Master's degree in the relevant subject with the prescribed class / grade / score?",
    note: "Write the degree and percentage in the details column.",
  },
  {
    id: "net",
    title: "Holding a regular Ph.D., or NET / SLET / SET, if the regulations required it for that post?",
    note: "If it was required and you did not have it, that service is not counted.",
  },
  {
    id: "api",
    title: "Possessing the other essentials then in force (API / service in the lower level) at recruitment or promotion?",
    note: "State the API or service in the details column.",
  },
  {
    id: "pay",
    title: "Regular (or adhoc / contract) service in the equivalent cadre, on the UGC scale or on gross pay not below a regular teacher?",
    note: "Hourly guest faculty is not counted, even if paid monthly.",
  },
  {
    id: "hourly",
    title: "Was any part of this service hourly / guest faculty?",
    note: "Answer Yes if it was hourly. That part cannot be counted. Answer No if none of it was.",
  },
  {
    id: "bank",
    title: "Are the emoluments verifiable from bank statements or income-tax returns?",
    note: "G.O.Ms.No.20 asks for this proof.",
  },
  {
    id: "committee",
    title: "Appointed by a competent authority on the recommendation of a duly constituted selection committee?",
    note: "Attach the committee note, attested by the university.",
  },
  {
    id: "ratification",
    title: "If the post was only 'ratified' later, are you counting service only from the date of ratification?",
    note: "Service before ratification is not counted.",
  },
];

export function daysUntilDeadline(now = new Date()): number {
  const end = new Date(DEADLINE_ISO).getTime();
  const diff = end - now.getTime();
  if (diff <= 0) return 0;
  return Math.ceil(diff / 86_400_000);
}
