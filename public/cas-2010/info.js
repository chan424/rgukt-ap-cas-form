/* The Info page: the orders and the marks in plain points. Every mark comes from rules.js, so this page and the counter cannot disagree. */
window.INFO = (() => {
  'use strict';
  const R = RULES, num = (n) => String(Math.round(n * 100) / 100);
  const li = (a) => `<ul>${a.map((x) => `<li>${x}</li>`).join('')}</ul>`;
  const table = (caption, head, rows, mine) => `<div class="scroll"><table>${caption ? `<caption>${caption}</caption>` : ''}<thead><tr>${head.map((h, i) => `<th scope="col"${i && h.n ? ' class="n"' : ''}>${h.t || h}</th>`).join('')}</tr></thead><tbody>${rows.map((r, k) => `<tr${mine === k ? ' class="mine"' : ''}>${r.map((c, i) => (i ? `<td${head[i].n ? ' class="n"' : ''}>${c}</td>` : `<th scope="row">${c}</th>`)).join('')}</tr>`).join('')}</tbody></table></div>`;
  const N = (t) => ({ t, n: 1 });
  const pt = (e, am, f = 'sci') => { const p = R.points({ authors: 1, role: 'sole', ...e }, f, am).pts; return p ? num(p) : 'Nil'; };
  const stages = Object.entries(R.STAGES);

  const SECTIONS = {
    start: ['Start here', () => li([
      'CAS (Career Advancement Scheme) is promotion to the next level without a vacancy. You need enough years of service, the required courses, and enough points.',
      'Points are called <strong>API scores</strong>. They come in three groups: teaching (Category I), duties and development (Category II), and research (Category III).',
      'Only work done in your <strong>assessment period</strong> counts: from your last promotion up to the date you become eligible.',
      'The University renewed the CAS notice on 24-12-2026. It is under <strong>UGC Regulations only</strong>. People who applied earlier under AICTE must apply again.',
      'Give <strong>three printed sets and a soft copy</strong> to the Director of your campus by <strong>13-01-2027, 5:00 PM</strong>.'])],

    orders: ['Which order says what', () => table('', ['Order', 'What it means for you'], [
      ['UGC Regulations 2010', 'The base rules. They brought in the API points and the three categories.'],
      ['UGC 2nd Amendment, 2013', 'Limits how much each kind of research can count: papers 30%, books 25%, projects 20%, guidance 10%, courses and talks 15%. G.O.Ms.No.38 does not print these limits, so ask your campus if they will be used. Clause 4 of the 4th Amendment, 2016, removed these limits.'],
      ['G.O.Ms.No.38, 23-06-2016', 'The Andhra Pradesh order that adopts the UGC 2010 Regulations for State universities.'],
      ['UGC 4th Amendment, 11-07-2016', 'Changes the points table. Teaching and duties are counted by hours, courses move from research to Category II, and e-learning modules earn research points.'],
      ['UGC Regulations 2018, 18-07-2018', 'A new method with yearly grades instead of API points for CAS. This website does not score that method.'],
      ['UGC Public Notice, 05-09-2018', 'Study leave taken with permission is left out when API scores are worked out under the 2010 Regulations, and the rest is extended to the full period.'],
      ['G.O.Ms.No.14, 13-02-2019', 'The Andhra Pradesh order for UGC 2018. Clause 2.8 VII lets pending cases choose the 2010 rules, with a relaxation: no score needed in Category I. Its Table A gives the reduced requirement.'],
      ['G.O.Ms.No.20, 28-06-2023', 'Extra guidelines for the committee: how to verify claims, which journals count, and how past service is counted. It tells the committee to use Table A of G.O.Ms.No.14.'],
      ['UGC notification, 06-06-2024', 'If you qualify up to <strong>31-12-2024</strong>, you may choose either the 2010 or the 2018 Regulations. Your date of eligibility is kept as your date of promotion.'],
      ['RGUKT notice, 24-12-2026', 'Renews the CAS notice of 26-12-2024 and calls for applications by 13-01-2027.']])],

    who: ['Years, courses and papers needed', (mine) => table('Under UGC Regulations 2010', ['Promotion', 'Service needed', 'Also needed in the period'], [
      ['Level 10 to 11', '4 years with Ph.D., 5 with M.Phil. or M.Tech., 6 with a Master\'s degree only', 'One orientation course, and one refresher or research methodology course, each of 2 to 3 weeks'],
      ['Level 11 to 12', '5 years', 'One refresher course, FDP or training programme of 2 to 3 weeks'],
      ['Level 12 to 13A', '3 years', 'One FDP or training programme of at least a week, and 3 publications as Assistant Professor'],
      ['Level 13A to 14', '3 years', 'Ph.D., and 5 publications since you entered Level 12'],
      ['Level 14 to 15', '10 years', 'Extra credentials such as awards, patents or post-doctoral research. An expert committee decides, for up to 10% of posts']], mine)
      + li(['You must become eligible on or before <strong>31-12-2024</strong> for the present notice.', 'Service before RGUKT can be claimed only if it meets the past service conditions of G.O.Ms.No.20, clause 4.11. The form has the check list under My details.'])],

    build: ['How the score is built', () => table('', ['Category', 'What goes in it', 'How it is counted'], [
      ['I. Teaching', 'Classes, labs, project guidance, exam work, new teaching methods', 'For each year'],
      ['II. Duties and development', 'Student activities, administration and committees, professional development', 'For each year'],
      ['III. Research', 'Papers, books, projects, guidance, talks, e-learning modules', 'Added up over the whole period']])
      + '<p>There are three ways the total can be judged. Choose yours under My details, in Scoring rules and G.O.Ms.No.14 relaxation.</p>'
      + li(['<strong>G.O.Ms.No.38 as issued:</strong> at least 75 a year for teaching, 15 a year for duties and 100 a year together, plus the research minimum.',
        '<strong>With the 2016 amendment:</strong> separate minimums for each category, and one for II and III together.',
        '<strong>With the relaxation:</strong> no score needed in Category I and no separate minimum for II or III. Only II and III together must reach the Table A figure.'])],

    minimum: ['Points you need', (mine) => table('For teachers in University departments', ['Promotion', N('Research, G.O.38'), N('2016: teaching, each year'), N('2016: duties, whole period'), N('2016: research, whole period'), N('2016: duties and research together'), N('Table A: duties and research together')],
      stages.map(([k, s]) => { const a = R.AM[k]; return [s.short, s.research, ...(a ? [a.teaching, a.service, a.research, a.both] : Array(4).fill('–')), R.RELAX[k] ?? '–']; }), mine)
      + li(['A dash means Table A gives no figure for that promotion.', 'Under the 2016 amendment, extra points in Category II or Category III can make up the minimum for the two together. Each category must still reach its own minimum.', 'For Level 13A to 14, Table III lets you combine the assessment periods of Stages 2 and 3, if required.', 'Example, Level 11 to 12 with the relaxation: 45 points for duties and 55 for research make 100, which is enough.',
        '<strong>Be careful with the relaxation.</strong> G.O.Ms.No.14 gives it "upto the date of notification" of the 2018 Regulations. Ask the University to confirm in writing that it covers your period, and enclose the letter.'])],

    teaching: ['Marks for teaching and duties', () => '<h3>With the 2016 amendment: count your hours</h3>'
      + table('Assistant Professors', ['Work', 'What it includes', N('Hours for 1 point'), N('Most in a year')], R.HOUR_ROWS.map((w) => [`${w.cat === 1 ? 'I' : 'II'}. ${w.label}`, w.help.replace(/ ?\d+ hours earn all \d+\./, '') || 'Projects, ICT, revised syllabus, mentoring', num(w.per), w.max]))
      + li(['Example: 150 hours of classes in a year is 150 ÷ 7.5 = 20 points.', 'Example: 80 hours in FDPs and courses is 80 ÷ 10 = 8 points, in Category II.', 'Claim only hours you really spent, and count the same hours once.',
        '<strong>Associate Professors:</strong> teaching is hours ÷ 7.75, up to 60. Exams up to 20. New methods and mentoring up to 15.', '<strong>Professors:</strong> teaching is hours ÷ 7.75, up to 60. Exams up to 10. New methods and mentoring up to 20.', 'The University may set a minimum, "say 75%", for teaching work and give no marks below it.'])
      + '<h3>G.O.Ms.No.38 as issued: claim up to the maximum</h3>'
      + table('', ['Work', 'What it includes', N('Most in a year')], R.YEAR_ROWS.map((w) => [`${w.cat === 1 ? 'I' : 'II'}. ${w.label}`, w.help, w.max]))
      + li(['A university may set a minimum, "say 80%", for classes taken and exam duties, and give no marks below it. Ask your campus if one is used.'])],

    research: ['Marks for research', () => {
      const P = { type: 'paper', kind: 'ref' }, B = { type: 'book' };
      const rows = [['Paper in a refereed journal', P], ['The same, indexed, no impact factor', { ...P, indexed: true }], ['The same, impact factor 1 to below 2', { ...P, impact: 1.5 }], ['The same, impact factor 2 to below 5', { ...P, impact: 3 }], ['The same, impact factor 5 to 10', { ...P, impact: 7 }], ['The same, impact factor above 10', { ...P, impact: 12 }],
        ['Paper in a recognised journal with ISSN, not refereed', { type: 'paper', kind: 'nonref' }], ['Full paper in conference proceedings', { type: 'paper', kind: 'proc' }],
        ['Book, international publisher', { ...B, kind: 'book', level: 'intl' }], ['Book, national publisher', { ...B, kind: 'book', level: 'nat' }], ['Book, local publisher', { ...B, kind: 'book', level: 'local' }], ['Chapter, international book', { ...B, kind: 'chapter', level: 'intl' }], ['Chapter, national book', { ...B, kind: 'chapter', level: 'nat' }],
        ['Project above Rs.30 lakh', { type: 'project', amount: 31 }], ['Project above Rs.5 lakh, up to 30', { type: 'project', amount: 20 }], ['Project above Rs.1 lakh, up to 5', { type: 'project', amount: 3 }], ['Consultancy, for each Rs.10 lakh', { type: 'consult', amount: 10 }],
        ['Patent or policy, international', { type: 'outcome', level: 'intl' }], ['Patent, national, or policy for the Central Government', { type: 'outcome', level: 'nat' }], ['Policy for a State Government', { type: 'outcome', level: 'state' }], ['Policy for a local body', { type: 'outcome', level: 'local' }],
        ['Award or fellowship from an academic body, international', { type: 'award', level: 'intl' }], ['The same, national', { type: 'award', level: 'nat' }], ['Award, State or University level', { type: 'award', level: 'state' }],
        ['Ph.D. awarded to your scholar', { type: 'guidance', kind: 'phd' }], ['Ph.D. thesis submitted', { type: 'guidance', kind: 'thesis' }], ['M.Phil. awarded', { type: 'guidance', kind: 'mphil' }],
        ['Conference paper presented, international', { type: 'talk', level: 'intl' }], ['Conference paper presented, national', { type: 'talk', level: 'nat' }], ['Invited lecture, international', { type: 'invited', level: 'intl' }], ['Invited lecture, national', { type: 'invited', level: 'nat' }],
        ['Course or FDP, two weeks or more', { type: 'course', kind: 'fdp', length: 'two' }], ['Course or FDP, one week', { type: 'course', kind: 'fdp', length: 'one' }], ['E-learning module, each', { type: 'elearn', modules: 1 }]];
      return table('Points for one item with a single author. Project figures are for engineering and sciences.', ['Work', N('G.O.38'), N('2016 amendment')], rows.map(([t, e]) => [t, pt(e, false), pt(e, true)]))
        + li(['In the 2016 column a refereed paper gets these points only if the journal is in the UGC list. The G.O.38 table stops at impact factor 10, so this form gives the same 40 above it.', '<strong>Journals:</strong> G.O.Ms.No.20 counts only papers in journals listed in Scopus, Web of Science or UGC-CARE. Keep a printout of the listing with each paper.',
          '<strong>Proceedings papers</strong> are not in the 2016 table. They can count only as a book chapter, if the proceedings came out as a book and the University accepts it.',
          '<strong>One work, one claim.</strong> A paper presented at a conference and printed in its proceedings is counted once.',
          'Under G.O.Ms.No.38 all courses together stop at 30 points. In the 2016 table, conference papers and lectures together stop at 20% of the research minimum. Awards are outside this limit.', 'Books and chapters under the 2016 table need an ISBN or ISSN, and must be approved by the University and posted on its website.',
          'In languages, humanities, social sciences and management the project and consultancy amounts are lower. The form applies them when you choose your faculty.']);
    }],

    share: ['Papers with more than one author', () => { const p = (role, authors, am) => num(R.share({ role, authors }, am) * 100) + '%';
      return table('Your share of the points', ['Your place', N('G.O.38, 3 authors'), N('G.O.38, 5 authors'), N('2016, 3 authors'), N('2016, 5 authors')], [['First and corresponding author', 'both'], ['First author only', 'first'], ['Corresponding author or supervisor', 'corr'], ['Each other author, if first and corresponding are two people', 'co']].map(([t, k]) => [t, p(k, 3), p(k, 5), p(k, 3, true), p(k, 5, true)]))
        + li(['The first and corresponding authors share 60% equally under G.O.Ms.No.38, and 70% under the 2016 amendment. The other authors share the rest equally.', 'Example: a 25-point paper under the 2016 rules, where you are first author and your guide is corresponding author, gives you 35% of 25, which is 8.75.']); }],

    leave: ['Study leave', () => li([
      'Study leave taken with permission does not go against you. The UGC notice of 05-09-2018 leaves that time out and extends your score from the time you worked to the full period.',
      'Example: you worked 2 years out of 5 and earned 60 points for duties in that time. Extended to 5 years, this is 60 ÷ 2 × 5 = 150.',
      'Enter your leave dates under My details. The page shows the extended score separately and does not add it to your counter, because the committee must accept it.',
      'Enclose the study leave order and the rejoining order. If you kept working after the leave began, you need proof and permission for that time.'])],

    proof: ['What to attach', () => table('By item number in the University form', ['Item', 'Attach'], [
      ['1 to 11. General information', 'Appointment order, regularisation order, last promotion order, community certificate if you claim it'],
      ['12. Qualifications', 'Degree and marks certificates'], ['13, 14. Posts held', 'Service certificates, transfer and joining orders'],
      ['19. Courses', 'Certificate of each course, showing dates and length'],
      ['20. Teaching', 'Timetables, attendance registers, and a certificate from the Head of Department with classes and hours'],
      ['21. Administration', 'The order for each post or committee, with start and end dates'],
      ['22. Exams', 'Duty orders, and a certificate from the exam section or Head of Department'],
      ['23. Student activities', 'Letters or certificates showing the hours spent'], ['24. Events organised', 'Brochure or invitation, order, and your role'],
      ['25, 26. Guidance and projects', 'Registration or award letters, sanction letter, completion report'],
      ['27. Publications', 'First page of each paper, and proof that the journal was listed'],
      ['E-learning modules', 'Course link, list of modules, and a certificate from the Head of Department and Dean that students used them']])
      + li(['Self-attest every copy and number the pages to match your list of enclosures.', 'The committee can also look at your yearly self-appraisal reports, so your claims should agree with them.'])],

    submit: ['Before you submit', () => `<ol>${['Fill My details first. Your target and assessment period appear after that.', 'Add each course, paper and duty once, with its date.', 'Check What is left until nothing important is missing.', 'Take the Word or PDF file from Get my application and read every page.', 'Sign it, and get the certificate of the Head of the Institution signed.', 'Give three sets with proofs and the soft copy to your campus Director, and keep one set for yourself.'].map((x) => `<li>${x}</li>`).join('')}</ol>`
      + '<h3>Mistakes that cost people their promotion</h3>'
      + li(['Claiming work outside the assessment period.', 'Claiming a paper in a journal that is not in a recognised list, or whose real publishing date does not match.', 'Claiming the same event or hours in two places.', 'Giving round figures with no register, order or certificate behind them.', '<strong>Wrong information.</strong> G.O.Ms.No.20, clause 2.1.8, says it can disqualify you.'])
      + '<p class="small">This page explains the orders in simple words. If it differs from an order, the order is correct. Ask your campus office when in doubt.</p>'],
  };

  function page(stage) {
    const mine = stages.findIndex(([k]) => k === stage);
    return `<div class="info"><div class="jump" role="navigation" aria-label="Topics">${Object.entries(SECTIONS).map(([k, [t]]) => `<button type="button" data-jump="i-${k}">${t}</button>`).join('')}</div>
      <div class="body">${Object.entries(SECTIONS).map(([k, [t, f]]) => `<section id="i-${k}"><h2 tabindex="-1">${t}</h2>${f(mine)}</section>`).join('')}</div></div>`;
  }
  document.addEventListener('click', (ev) => { const b = ev.target.closest('[data-jump]'); if (!b) return; const s = document.getElementById(b.dataset.jump); s.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' }); s.querySelector('h2').focus({ preventScroll: true }); });
  return { page };
})();
