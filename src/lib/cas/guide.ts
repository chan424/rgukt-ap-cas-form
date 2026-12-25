export interface Faq {
  q: string;
  a: string;
}

export const STEPS = [
  { id: "start", label: "Start", title: "Who is applying" },
  { id: "level", label: "Level", title: "Promotion and eligibility" },
  { id: "person", label: "Part A", title: "Personal particulars" },
  { id: "service", label: "Service", title: "Qualifications and service" },
  { id: "teaching", label: "Teaching", title: "Teaching and duties" },
  { id: "research", label: "Research", title: "Papers, projects and guidance" },
  { id: "score", label: "Score", title: "Research score" },
  { id: "close", label: "Close", title: "Enclosures and declaration" },
  { id: "send", label: "Send", title: "Review, Word file and PDF" },
] as const;

export const STEP_HELP: Record<(typeof STEPS)[number]["id"], { lead: string; points: string[] }> = {
  start: {
    lead: "The form is open. No login. The Word file and the PDF are sent to the Gmail you type, and also saved on this device.",
    points: [
      "Use the Gmail address you actually open. The first time a mail service is used, it may ask that inbox to confirm before it delivers the attachments. The download on this device does not wait for that.",
      "Choose your campus. The Director of that campus is who receives the three hard-copy sets.",
      "The renewed notice dated 24-12-2026 is under UGC Regulations only. An earlier AICTE application is not carried forward.",
    ],
  },
  level: {
    lead: "RGUKT is a university, so use the university-teacher conditions in G.O.Ms.No.14, not the college-teacher rows.",
    points: [
      "Level 10 to 11: 4 years with a Ph.D., 5 years with M.Phil. or a professional P.G. such as M.Tech., otherwise 6 years. Plus a 21-day orientation, one short course or MOOC, and one paper.",
      "Level 11 to 12 needs a Ph.D. An M.Tech. does not replace it. Also five years of service, two courses, and three papers in the assessment period.",
      "Level 12 to 13A needs three years, a Ph.D., one course, seven papers of which three are in the assessment period, one Ph.D. scholar guided, and a research score of 70.",
      "Level 13A to 14 needs three years, a Ph.D., ten papers of which three are in the assessment period, a doctorate awarded under your guidance, and a research score of 110.",
      "Level 14 to 15 needs ten years as Professor, ten papers, and two doctorates awarded under your supervision in the assessment period.",
      "The eligibility date must be on or before 31-12-2024. A later date is outside this notification.",
    ],
  },
  person: {
    lead: "Write the name in block letters, as it should appear on the office copy. These lines are items 1 to 11 of the University proforma.",
    points: [
      "Present pay means the level you are in now, not the level you are seeking.",
      "Date of last promotion is the date you entered the present academic level. For a first promotion, that is usually the date of appointment.",
      "Assessment period is the time spent in the present level, up to the date you became eligible.",
    ],
  },
  service: {
    lead: "Certificates for every qualification and every service claim should be in the enclosures. The campus will not fill gaps for you.",
    points: [
      "Past service can be claimed only with the first CAS promotion (Level 10 to 11), and only if G.O.Ms.No.20 clause 4.3 is met: proper qualification, a duly constituted selection committee, equivalent pay, not hourly guest faculty, and proof of emoluments.",
      "Ratified service counts only from the date of ratification.",
      "Promotion is step by step: 10, then 11, then 12, then 13A, then 14, then 15. Past service cannot be piled up to skip a level.",
    ],
  },
  teaching: {
    lead: "Table 1 of G.O.Ms.No.14 grades the year. Both teaching and the activity list have to clear the bar.",
    points: [
      "Teaching: classes taught divided by classes assigned. 80% and above is Good. 70% up to below 80% is Satisfactory. Below 70% is Not satisfactory. Include tutorials and laboratories.",
      "Activity is Good if you did at least three kinds in that year: administration, examination duty, student activity, a seminar you organised, Ph.D. guidance, a sponsored project, or a qualifying paper. One or two kinds is Satisfactory.",
      "Overall Good means Good in teaching and at least Satisfactory in activity. Overall Satisfactory means Satisfactory in teaching and at least Satisfactory in activity.",
      "Maternity leave, child-care leave, study leave, medical leave, extraordinary leave and deputation, if sanctioned, are left out of the grading and the rest of the year is scaled up. Keep the sanction orders.",
    ],
  },
  research: {
    lead: "Count only peer-reviewed or UGC-CARE papers towards the publication conditions. Mark which ones fall inside the assessment period.",
    points: [
      "Level 10 to 11 needs one such paper in the assessment period. Level 11 to 12 needs three. Level 12 to Associate Professor needs seven in all, three of them in the period. Professor needs ten in all, three of them in the period.",
      "For Associate Professor, 'guided at least one Ph.D. candidate' includes a scholar who has not yet been awarded. For Professor, the doctorate must have been awarded.",
      "G.O.Ms.No.20 clause 4.1: for scores, count publications in Scopus, Web of Science, UGC-CARE, or the list of the concerned regulator, as approved on the last date of application.",
    ],
  },
  score: {
    lead: "The printed proforma attaches the score sheet to the move from Level 13A to Professor. The same Table 2 also fixes the score of 70 required for Level 12 to Associate Professor.",
    points: [
      "G.O.Ms.No.14 prints 8 marks per paper for sciences and engineering, and 10 for humanities, and then says the score 'would be augmented' by an impact-factor scale of 5, 10, 15, 20, 25 or 30. Campuses have read those lines differently. Pick the reading your department uses. The file shows the other two totals as well.",
      "Two authors take 70% each. With more than two, the first or corresponding author takes 70% and each co-author takes 30%.",
      "Policy documents and invited lectures together cannot exceed 30% of the total score. The score should come from at least three of the six categories.",
      "A paper presented and also printed in a proceeding is counted once, not twice.",
    ],
  },
  close: {
    lead: "The circular says the institute is not responsible for incomplete information or thin enclosures.",
    points: [
      "List every certificate you are actually attaching. Typical sets: degrees, appointment order, last promotion order, orientation and refresher certificates, first pages of papers, and a teaching-load note from the department.",
      "The Head of the Institution signs after checking the office record. Leave that signature blank on your copy.",
      "If you claim past service, the checklist in G.O.Ms.No.20 clause 4.11 has to travel with the proofs. No extension is given for missing papers.",
    ],
  },
  send: {
    lead: "Submitting here prepares your own copies. It does not file the application with the Director.",
    points: [
      "You still take three sets, with self-certified enclosures, and a soft copy, to the Director of your campus by 13 January 2027, 5:00 PM.",
      "Read the preparation notes at the end of the file. A red line means the entries, as typed, do not meet that condition. Fix the entry, or be ready to explain it.",
      "Keep a copy of what you send. You can come back on this browser and the draft will still be here, until you clear it.",
    ],
  },
};

export const FAQS: Faq[] = [
  {
    q: "What is the last date, and who do I give it to?",
    a: "The Director of your campus, on or before 13 January 2027, 5:00 PM. Three hard-copy sets plus a soft copy. Head office then receives the scrutiny report. This website only helps you prepare and keeps a copy in your own mail.",
  },
  {
    q: "I applied in 2024 under AICTE. Is that enough?",
    a: "No. The renewed notification considers UGC Regulations only. If you applied under AICTE, file a fresh application under UGC. If you already applied under UGC, file again only if you want to update credentials for the same cut-off.",
  },
  {
    q: "What is the eligibility cut-off?",
    a: "Your date of eligibility must fall on or before 31 December 2024. The date of eligibility is the date you completed the required years in the present level. The campus will not process a later date under this notice.",
  },
  {
    q: "I have M.Tech. but no Ph.D. Can I move from Level 10 to Level 11?",
    a: "Yes, after five years, if the other conditions are met. G.O.Ms.No.14 names M.Tech. as a professional postgraduate degree. Without M.Tech., M.Phil. or Ph.D., it is six years. The Ph.D. becomes compulsory from Level 11 to Level 12 onwards for university teachers.",
  },
  {
    q: "Is a Ph.D. required for Level 12?",
    a: "For university teachers, yes. Assistant Professor (Level 11) to Selection Grade (Level 12) requires a Ph.D. in the subject or an allied discipline, five years of service, two courses, and three papers during the assessment period.",
  },
  {
    q: "Who needs a research score of 70 or 110?",
    a: "University teachers: at least 70 to move from Level 12 to Associate Professor (Level 13A), and at least 110 to move from Level 13A to Professor (Level 14). The score is Table 2 of Appendix II in G.O.Ms.No.14. Level 10 to 11 and Level 11 to 12 do not ask for that total.",
  },
  {
    q: "The circular says Academic Level 13. Is that 13A?",
    a: "The pay it prints for Associate Professor is Rs.1,31,400 to Rs.2,17,100. In the UGC pay matrix that is Academic Level 13A. There is no Academic Level 13 in the teacher pay matrix. The University proforma itself says 13A.",
  },
  {
    q: "Can I count service before I joined RGUKT?",
    a: "Only with the first CAS promotion, and only if every condition in G.O.Ms.No.20 clauses 4.3 to 4.11 is true: advertisement, qualification, selection committee, equivalent pay, not hourly guest faculty, and bank or tax proof. Service before a later ratification is not counted. The claim is not a way to skip a level.",
  },
  {
    q: "May I choose the 2010 rules instead of 2018?",
    a: "The UGC amendment of 6 June 2024 says a teacher who had already qualified, or was likely to qualify by 31 December 2024, under the 2010 Regulations may be given a choice of 2010 or 2018. On the day you submit, you must meet every condition of the set you choose. Confirm the option with your campus. AICTE is not one of the choices in this renewed notice.",
  },
  {
    q: "Is the orientation course still compulsory?",
    a: "For Level 10 to Level 11, G.O.Ms.No.14 still asks for one orientation of 21 days on teaching methodology, and one further short course, MOOC with e-certificate, or four-quadrant e-content. The old relaxation only ran up to 31 December 2018.",
  },
  {
    q: "How is Good teaching decided?",
    a: "Number of classes taught, including tutorials and labs, divided by classes assigned. 80% and above is Good. From 70% up to below 80% is Satisfactory. Below 70% is Not satisfactory. The year also needs the activity list. Sanctioned long leave is excluded and the rest of the period is scaled up.",
  },
  {
    q: "Does this site send the form to the University?",
    a: "No. It builds the Word file and the PDF, downloads them here, and sends those two files to the Gmail you entered. You submit the sets to your Campus Director yourself.",
  },
];

export function faqsFor(query: string): Faq[] {
  const q = query.trim().toLowerCase();
  if (!q) return FAQS;
  return FAQS.filter((item) => `${item.q} ${item.a}`.toLowerCase().includes(q));
}
