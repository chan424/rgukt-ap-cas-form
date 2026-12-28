// Scoring rules: G.O.Ms.No.38 (23-06-2016), which adopts the UGC Regulations 2010.
// Also the UGC 4th Amendment of 11-07-2016 to those Regulations, chosen with profile.rules = 'am2016'.
// Appendix III Table I (points), Table II(A) (minimums, university teachers), Table III (service and courses).
const RULES = (() => {
  const CUTOFF = '2024-12-31';                 // RGUKT circular of 24-12-2026
  const DEADLINE = '2027-01-13T17:00:00+05:30';

  const STAGES = {
    '1-2': { short: 'Level 10 to 11', from: '10', to: '11', fromTitle: 'Assistant Professor (Level 10, AGP 6000)', toTitle: 'Assistant Professor, Senior Scale (Level 11, AGP 7000)', research: 40, years: null },
    '2-3': { short: 'Level 11 to 12', from: '11', to: '12', fromTitle: 'Assistant Professor, Senior Scale (Level 11, AGP 7000)', toTitle: 'Assistant Professor, Selection Grade (Level 12, AGP 8000)', research: 100, years: 5 },
    '3-4': { short: 'Level 12 to 13A', from: '12', to: '13A', fromTitle: 'Assistant Professor, Selection Grade (Level 12, AGP 8000)', toTitle: 'Associate Professor (Level 13A, AGP 9000)', research: 90, years: 3 },
    '4-5': { short: 'Level 13A to 14', from: '13A', to: '14', fromTitle: 'Associate Professor (Level 13A, AGP 9000)', toTitle: 'Professor (Level 14, AGP 10000)', research: 120, years: 3 },
    '5-6': { short: 'Level 14 to 15', from: '14', to: '15', fromTitle: 'Professor (Level 14, AGP 10000)', toTitle: 'Senior Professor (Level 15, AGP 12000)', research: 500, years: 10 },
  };
  const YEARLY = { teaching: 75, service: 15, both: 100 };

  // Category I and II rows, claimed once per academic year.
  const YEAR_ROWS = [
    { id: 'lectures', cat: 1, max: 50, label: 'Classes taken', help: 'Share of your allotted lectures, tutorials and labs that you took. 100% earns 50.' },
    { id: 'extra', cat: 1, max: 10, label: 'Extra teaching beyond the UGC norm', help: 'Only if your load was above the UGC weekly hours.' },
    { id: 'prep', cat: 1, max: 20, label: 'Preparation and extra material for students', help: 'Notes, question banks, readings, syllabus enrichment.' },
    { id: 'innov', cat: 1, max: 20, label: 'New teaching methods and course updates', help: 'Projects, flipped classes, ICT, revised content.' },
    { id: 'exam', cat: 1, max: 25, label: 'Exam duties', help: 'Invigilation, question papers and valuation you were allotted and did.' },
    { id: 'cocurr', cat: 2, max: 20, label: 'Student and extension activities', help: 'NSS, NCC, clubs, cultural and subject events, counselling.' },
    { id: 'admin', cat: 2, max: 15, label: 'Committees and administration', help: 'Head, coordinator, warden, committee member.' },
    { id: 'profdev', cat: 2, max: 15, label: 'Professional development', help: 'Seminars attended, talks, memberships, general articles not claimed as research.' },
  ];

  // 4th Amendment, 2016: Appendix III Tables I and II(A). Scores are hours divided by a fixed number.
  const AM = { '1-2': { teaching: 80, service: 50, research: 20, both: 90 }, '2-3': { teaching: 80, service: 50, research: 50, both: 120 }, '3-4': { teaching: 75, service: 50, research: 75, both: 150 }, '4-5': { teaching: 70, service: 50, research: 100, both: 180 }, '5-6': { teaching: 70, service: 100, research: 400, both: 600 } };
  // G.O.Ms.No.14 (2019), clause VII(b), Table A: Category I exempt, no separate minimum for II or III, only the two together.
  const RELAX = { '1-2': 40, '2-3': 100, '3-4': 90, '4-5': 120 };
  const HOUR_ROWS = [
    { id: 'h_teach', cat: 1, max: 70, per: 7.5, label: 'Direct teaching', help: 'Lectures, tutorials, labs, project supervision. 525 hours earn all 70.' },
    { id: 'h_exam', ev: 'exam', cat: 1, max: 20, per: 10, label: 'Exam duties', help: 'Question papers, invigilation, valuation. 200 hours earn all 20.' },
    { id: 'h_innov', cat: 1, max: 10, per: 10, label: 'New teaching methods, course updates, mentoring', help: '100 hours earn all 10.' },
    { id: 'h_cocurr', ev: 'cocurr', cat: 2, max: 15, per: 10, label: 'Student, extension and field activities', help: 'Remedial classes, NSS, sports, events, public talks. 150 hours earn all 15.' },
    { id: 'h_admin', ev: 'admin', cat: 2, max: 15, per: 10, label: 'Administration and committees', help: 'Head, coordinator, committee member. 150 hours earn all 15.' },
    { id: 'h_profdev', cat: 2, max: 15, per: 10, label: 'Professional development', help: 'Hours in FDPs, courses, seminars and conferences. 150 hours earn all 15.' },
  ];
  // Table I gives Associate Professors (applying from Level 13A) and Professors (from Level 14) their own maximums and divisor.
  const HOURS_BY_POST = { '4-5': { h_teach: [60, 7.75, 465], h_exam: [20, 10, 200], h_innov: [15, 10, 150] }, '5-6': { h_teach: [60, 7.75, 465], h_exam: [10, 10, 100], h_innov: [20, 10, 200] } };
  const hourRows = (stage) => HOUR_ROWS.map((w) => { const x = HOURS_BY_POST[stage]?.[w.id]; return x ? { ...w, max: x[0], per: x[1], help: w.help.replace(/\d+ hours earn all \d+/, `${x[2]} hours earn all ${x[0]}`) } : w; });
  const isAm = (p) => p?.rules === 'am2016' && !!AM[p.stage];

  const opt = (...a) => a;                     // [value, label] pairs
  const F = {
    title: (label = 'Title') => ({ id: 'title', label, wide: 1, req: 1 }),
    date: (label) => ({ id: 'date', label, type: 'date', req: 1 }),
    authors: { id: 'authors', label: 'Total number of authors', type: 'number', def: '1' },
    role: { id: 'role', label: 'Your place among the authors', type: 'select', def: 'sole', opts: opt(
      ['sole', 'Only author'], ['both', 'First and also corresponding author'], ['first', 'First author (someone else is corresponding)'],
      ['corr', 'Corresponding author or supervisor (someone else is first)'], ['co', 'Other co-author'], ['co1', 'Other co-author, and one person is both first and corresponding']) },
    level4: { id: 'level', label: 'Level', type: 'select', req: 1, opts: opt(['intl', 'International'], ['nat', 'National'], ['state', 'Regional or State'], ['local', 'University or college']) },
    range: [{ id: 'from', label: 'From', type: 'date', req: 1 }, { id: 'to', label: 'To (blank if still going)', type: 'date' }],
  };

  // group A-E are the Category III sub-categories; evidence types back up a yearly claim and earn nothing themselves.
  const TYPES = {
    paper: { name: 'Research paper', group: 'A', upto: 'up to 40', fields: [
      F.title('Title of the paper'), { id: 'venue', label: 'Journal or proceedings', wide: 1 },
      { id: 'kind', label: 'Where it appeared', type: 'select', req: 1, opts: opt(['ref', 'Refereed journal'], ['nonref', 'Recognised journal with ISSN, not refereed'], ['proc', 'Full paper in conference proceedings']) },
      { id: 'level', label: 'Proceedings published as a book by (2016 rules only)', type: 'select', opts: opt(['intl', 'International publisher'], ['nat', 'National publisher']), when: (e) => e.kind === 'proc' },
      { id: 'indexed', label: 'Indexed journal (Scopus, Web of Science)', type: 'check', when: (e) => e.kind === 'ref' },
      { id: 'impact', label: 'Impact factor, if any', type: 'number', when: (e) => e.kind === 'ref' },
      F.date('Published on'), F.authors, F.role, { id: 'issn', label: 'ISSN' }, { id: 'volume', label: 'Volume, issue, pages' }] },
    book: { name: 'Book or chapter', group: 'B', upto: 'up to 50', fields: [
      F.title(), { id: 'kind', label: 'What you wrote', type: 'select', req: 1, opts: opt(['book', 'Whole book'], ['chapter', 'Chapter in an edited book']) },
      { id: 'level', label: 'Publisher', type: 'select', req: 1, opts: opt(['intl', 'International, peer reviewed'], ['nat', 'National or government, with ISBN/ISSN'], ['local', 'Other local publisher, with ISBN/ISSN']) },
      { id: 'venue', label: 'Publisher name' }, { id: 'issn', label: 'ISBN' }, F.date('Published on'), F.authors, F.role] },
    project: { name: 'Sponsored project', group: 'C', upto: 'up to 40', fields: [
      F.title('Project title'), { id: 'venue', label: 'Funding agency' }, { id: 'amount', label: 'Grant in lakhs of rupees', type: 'number', req: 1 }, ...F.range,
      { id: 'accepted', label: 'Completed, and the agency accepted the final report', type: 'check' }, { id: 'role', label: 'Your role', type: 'select', def: 'PI', opts: opt(['PI', 'Principal investigator'], ['Co-PI', 'Co-investigator']) }] },
    consult: { name: 'Consultancy', group: 'C', upto: '10 per slab', fields: [
      F.title('Consultancy title'), { id: 'venue', label: 'Client' }, { id: 'amount', label: 'Amount in lakhs of rupees', type: 'number', req: 1 }, ...F.range] },
    outcome: { name: 'Patent, technology transfer or policy', group: 'C', upto: 'up to 50', fields: [
      F.title(), { id: 'level', label: 'Level', type: 'select', req: 1, opts: opt(['intl', 'International'], ['nat', 'National, or policy for the Central Government'], ['state', 'Policy document for a State Government'], ['local', 'Policy document for a local body']) }, { id: 'issn', label: 'Patent or reference number' }, F.date('Granted or issued on')] },
    guidance: { name: 'Ph.D. or M.Phil. guidance', group: 'D', upto: 'up to 10', fields: [
      F.title('Name of the scholar'), { id: 'kind', label: 'Stage reached', type: 'select', req: 1, opts: opt(['phd', 'Ph.D. awarded'], ['thesis', 'Ph.D. thesis submitted'], ['mphil', 'M.Phil. awarded'], ['ongoing', 'Ph.D. still going on']) },
      F.date('Awarded, submitted or registered on'), { id: 'venue', label: 'University' }, { id: 'hours', label: 'Papers published by the scholar', type: 'number' }] },
    course: { name: 'Course, FDP or workshop attended', group: 'E', upto: 'up to 20', fields: [
      F.title('Name of the course'), { id: 'kind', label: 'Type', type: 'select', req: 1, opts: opt(['orient', 'Orientation course'], ['refresh', 'Refresher course'], ['method', 'Research methodology course'], ['fdp', 'Faculty development programme'], ['train', 'Workshop, training or soft skills programme']) },
      { id: 'length', label: 'Length', type: 'select', req: 1, opts: opt(['two', 'Two weeks or more'], ['one', 'One week, up to two weeks'], ['short', 'Less than a week']) },
      { id: 'from', label: 'From', type: 'date', req: 1 }, { id: 'to', label: 'To', type: 'date', req: 1 }, { id: 'venue', label: 'Conducted by, and place' }, { id: 'days', label: 'Number of days', type: 'number' }, { id: 'sponsor', label: 'Sponsoring agency' }] },
    talk: { name: 'Conference paper presented', group: 'E', upto: 'up to 10', fields: [
      F.title('Title of the paper'), { id: 'venue', label: 'Conference and place', wide: 1 }, F.level4, F.date('Presented on'),
      { id: 'inproc', label: 'Also published in the proceedings', type: 'check' }] },
    invited: { name: 'Invited lecture', group: 'E', upto: 'up to 10', fields: [
      F.title('Topic'), { id: 'venue', label: 'Event and place', wide: 1 }, { id: 'level', label: 'Level', type: 'select', req: 1, opts: opt(['intl', 'International'], ['nat', 'National'], ['state', 'State or local']) }, F.date('Given on')] },
    elearn: { name: 'E-learning or video lessons', group: 'F', upto: '', fields: [
      F.title('Course or lesson series'), { id: 'modules', label: 'Number of modules', type: 'number', req: 1 }, F.date('Published on'), { id: 'topics', label: 'Modules, by topic', type: 'area', wide: 1 },
      { id: 'venue', label: 'Link or platform', wide: 1 }, { id: 'usedby', label: 'Class and semester that used it' }, { id: 'certified', label: 'Certified by' }] },
    class: { name: 'Classes in a semester', ev: 'lectures', fields: [
      F.title('Course or paper'), { id: 'sem', label: 'Semester', req: 1 }, { id: 'assigned', label: 'Classes assigned', type: 'number', req: 1 }, { id: 'taught', label: 'Classes taken', type: 'number', req: 1 }, F.date('Semester began on')] },
    exam: { name: 'Exam duty', ev: 'exam', fields: [
      F.title('Exam or semester'), { id: 'kind', label: 'Duty', type: 'select', req: 1, opts: opt(['qp', 'Question paper setting'], ['eval', 'Valuation'], ['inv', 'Invigilation'], ['proj', 'Projects or internships'], ['lab', 'Lab exam']) }, { id: 'hours', label: 'How many (papers, scripts, sessions)', type: 'number' }, F.date('Done on')] },
    student: { name: 'Student or extension activity', ev: 'cocurr', fields: [
      F.title('Activity'), { id: 'role', label: 'Your role' }, { id: 'hours', label: 'Hours spent', type: 'number' }, F.date('Held on')] },
    admin: { name: 'Administrative post or committee', ev: 'admin', fields: [F.title('Post or committee'), ...F.range] },
    organised: { name: 'Seminar or workshop organised', ev: 'cocurr', fields: [
      F.title('Event'), { id: 'role', label: 'Your role' }, { id: 'from', label: 'From', type: 'date', req: 1 }, { id: 'to', label: 'To', type: 'date' }, { id: 'days', label: 'Number of days', type: 'number' }] },
    award: { name: 'Award, fellowship or other credential', group: 'E', upto: '', fields: [F.title('Award or contribution'), { id: 'venue', label: 'Given by' }, { id: 'level', label: 'Level', type: 'select', opts: opt(['intl', 'International, from an academic body'], ['nat', 'National, from an academic body'], ['state', 'State or University level award, from an academic body'], ['other', 'Not from an academic body']) }, F.date('Date')] },
  };
  const GROUPS = { A: 'Research papers', B: 'Books and chapters', C: 'Projects and patents', D: 'Research guidance', E: 'Courses, conferences and talks' };
  const GROUPS_AM = { ...GROUPS, E: 'Awards, conference papers and invited lectures', F: 'E-learning modules' };
  const UPTO_AM = { paper: 'up to 50', book: 'up to 30', project: 'up to 20', consult: '10 per slab', outcome: 'up to 30', guidance: 'up to 15', course: 'Category II', talk: 'up to 5', invited: 'up to 7', elearn: '10 a module', award: 'up to 15' };
  const CAPS2013 = { A: .30, B: .25, C: .20, D: .10, E: .15 };

  const num = (v) => { const n = parseFloat(String(v ?? '').replace(/,/g, '')); return Number.isFinite(n) ? n : 0; };
  const clamp = (n, a, b) => Math.min(b, Math.max(a, n));
  const r2 = (n) => Math.round(n * 100) / 100;
  // Always rounds down, so a total never looks like a pass before it is one.
  const show = (n) => String(Math.floor(n * 10 + 1e-6) / 10);
  const pad = (n) => String(n).padStart(2, '0');
  const iso = (d) => `${d.getUTCFullYear()}-${pad(d.getUTCMonth() + 1)}-${pad(d.getUTCDate())}`;
  const day = (s) => Date.parse(s + 'T00:00:00Z') / 864e5;
  const addYears = (s, n) => { if (!s) return ''; const [y, m, d] = s.split('-').map(Number); return iso(new Date(Date.UTC(y + n, m - 1, d))); };
  const fmt = (s) => /^\d{4}-\d\d-\d\d$/.test(s || '') ? s.split('-').reverse().join('-') : (s || '');
  const acYear = (s) => { const [y, m] = s.split('-').map(Number); const a = m >= 7 ? y : y - 1; return `${a}-${pad((a + 1) % 100)}`; };

  // Academic years (July to June) with more than half their days inside the assessment period.
  function academicYears(from, to) {
    if (!from || !to || to <= from) return [];
    const out = [];
    for (let y = +acYear(from).slice(0, 4); y <= +acYear(to).slice(0, 4); y++) {
      const a = Math.max(day(from), day(`${y}-07-01`)), b = Math.min(day(to), day(`${y + 1}-07-01`));
      if (b - a >= 183) out.push(`${y}-${pad((y + 1) % 100)}`);
    }
    return out;
  }

  // Note 2 under Table I: first and corresponding authors share 60% equally, the others share 40% equally.
  // The 2016 amendment makes that 70% and 30%.
  function share(e, am) {
    const lead = am ? .7 : .6, rest = 1 - lead;
    const n = Math.max(1, Math.round(num(e.authors) || 1));
    if (n === 1) return 1;
    switch (e.role) {
      case 'both': return lead;
      case 'first': case 'corr': return lead / 2;
      case 'co1': return rest / (n - 1);
      case 'co': return rest / Math.max(1, n - 2);
      default: return null;                    // "only author" with several authors: cannot be scored
    }
  }
  function impactAdd(e) {
    const f = num(e.impact);
    if (f >= 5) return 25; if (f >= 2) return 15; if (f >= 1) return 10;
    return e.indexed ? 5 : 0;
  }

  // The same under the 2016 amendment, for the entries it scores differently.
  function pointsAm(e, sci, joint) {
    const L = num(e.amount), pick = (t, k, unit, ask = 'Choose the level.') => (t[k] ? { pts: t[k], why: `${t[k]} ${unit}` } : { pts: 0, why: ask });
    switch (e.type) {
      case 'paper': {
        if (!e.kind) return { pts: 0, why: 'Choose where it appeared.' };
        if (e.kind === 'nonref') return { ...joint(10, '10 for a reputed journal in the UGC list'), ask: 'Only if the journal was in the UGC list when the paper was really published.' };
        if (e.kind === 'ref') { const f = num(e.impact), add = f > 10 ? 25 : f >= 5 ? 20 : f >= 2 ? 15 : f >= 1 ? 10 : f > 0 ? 5 : 0; return joint(25 + add, `25 for a refereed journal in the UGC list${add ? ` plus ${add} for impact factor` : ''}`); }
        const c = { intl: 10, nat: 5 }[e.level];
        return c ? { ...joint(c, `${c} as a chapter in ${e.level === 'intl' ? 'an international' : 'a national'} book`), ask: 'The University must accept it as a book chapter.' } : { pts: 0, why: 'The 2016 table does not list proceedings papers. They count only as a chapter, if published as a book.' };
      }
      case 'book': {
        const t = { book: { intl: 30, nat: 20, local: 15 }, chapter: { intl: 10, nat: 5 } }[e.kind]?.[e.level];
        return t ? joint(t, `${t} for a ${e.kind === 'book' ? 'book' : 'chapter'}`) : { pts: 0, why: e.kind === 'chapter' && e.level === 'local' ? 'Chapters with local publishers do not score.' : 'Choose what you wrote and the publisher.' };
      }
      case 'project': { const [hi, mid] = sci ? [30, 5] : [5, 3], p = L > hi ? 20 : L > mid ? 15 : L > 1 ? 10 : 0; return { pts: p, why: p ? `${p} for a grant of Rs.${L} lakh` : 'Grants must be above Rs.1 lakh to score.' }; }
      case 'outcome': return pick({ intl: 30, nat: 20, state: 10, local: 5 }, e.level, 'for this output');
      case 'guidance': return pick({ phd: 15, thesis: 10, mphil: 5 }, e.kind, 'per scholar', e.kind === 'ongoing' ? 'Points come when the thesis is submitted (10) or awarded (15).' : 'Choose the stage reached.');
      case 'course': return { pts: 0, why: 'Not research under the 2016 amendment. Claim its hours as professional development in that year.' };
      case 'talk': return e.inproc ? { pts: 0, why: 'Add it as a research paper instead, so it is counted once.' } : pick({ intl: 5, nat: 3, state: 2, local: 2 }, e.level, 'for this level');
      case 'invited': return pick({ intl: 7, nat: 5, state: 3 }, e.level, 'for this level');
      case 'elearn': { const n = Math.max(0, Math.floor(num(e.modules))); return { pts: n * 10, why: n ? `10 for each of ${n} module${n === 1 ? '' : 's'}` : 'Enter the number of modules.', ask: 'The University decides what counts as a module.' }; }
      case 'award': return e.level === 'other' ? { pts: 0, why: 'Only awards from academic bodies score.' } : pick({ intl: 15, nat: 10, state: 5 }, e.level, 'for an award or fellowship from an academic body', 'Choose the level. Awards from academic bodies earn 5 to 15.');
    }
    return null;                               // consultancy and evidence entries: same as 2010
  }

  // Points for one entry, with the working in words. Ignores dates.
  function points(e, faculty, am) {
    const sci = faculty !== 'arts', L = num(e.amount);
    const joint = (base, words) => {
      const s = share(e, am);
      if (s === null) return { pts: 0, why: 'There is more than one author. Choose your place among the authors.' };
      return { pts: r2(base * s), why: s === 1 ? words : `${words}, and your share is ${r2(s * 100)}%` };
    };
    const other = am && pointsAm(e, sci, joint);
    if (other) return other;
    switch (e.type) {
      case 'elearn': return { pts: 0, why: 'G.O.Ms.No.38 has no research points for this. It supports new teaching methods in that year.' };
      case 'paper': {
        if (!e.kind) return { pts: 0, why: 'Choose where it appeared.' };
        const base = e.kind === 'ref' ? 15 : 10, add = e.kind === 'ref' ? impactAdd(e) : 0;
        return joint(base + add, `${base} for the paper${add ? ` plus ${add} for ${num(e.impact) >= 1 ? 'impact factor' : 'an indexed journal'}` : ''}`);
      }
      case 'book': {
        const t = { book: { intl: 50, nat: 25, local: 15 }, chapter: { intl: 10, nat: 5, local: 3 } }[e.kind]?.[e.level];
        return t ? joint(t, `${t} for a ${e.kind === 'book' ? 'book' : 'chapter'}`) : { pts: 0, why: 'Choose what you wrote and the publisher.' };
      }
      case 'project': {
        const [hi, mid, low] = sci ? [30, 5, .5] : [5, 3, .25];
        // Science: major above 5 lakh. Arts: the 3 to 5 lakh band is also a major project, 3 itself included.
        const p = L > hi ? 20 : (sci ? L > mid : L >= mid) ? 15 : L > low ? 10 : 0;
        const q = p && e.accepted ? (p >= 15 ? 20 : 10) : 0;
        return { pts: p + q, why: p ? `${p} for a grant of Rs.${L} lakh${q ? ` plus ${q} for the accepted final report` : ''}` : `Grants must be above Rs.${sci ? '50,000' : '25,000'} to score.` };
      }
      case 'consult': { const slab = sci ? 10 : 2, k = Math.floor(L / slab + 1e-9); return { pts: k * 10, why: k ? `10 for every Rs.${slab} lakh` : `Needs at least Rs.${slab} lakh.` }; }
      case 'outcome': { const p = { intl: 50, nat: 30 }[e.level] || 0; return { pts: p, why: p ? `${p} for ${e.level === 'intl' ? 'an international' : 'a national'} output` : e.level ? 'G.O.Ms.No.38 gives points only for national and international outputs.' : 'Choose the level.' }; }
      case 'guidance': { const p = { phd: 10, thesis: 7, mphil: 3 }[e.kind] || 0; return { pts: p, why: p ? `${p} per scholar` : e.kind === 'ongoing' ? 'Points come when the thesis is submitted (7) or awarded (10).' : 'Choose the stage reached.' }; }
      case 'course': {
        if (e.kind === 'orient') return { pts: 0, why: 'Meets the orientation condition. The points table does not name orientation courses, so none are added.' };
        const p = { two: 20, one: 10 }[e.length] || 0;
        return { pts: p, why: p ? `${p} for ${e.length === 'two' ? 'two weeks or more' : 'one week'}. All courses together count for at most 30.` : 'Courses need to last at least a week to score.' };
      }
      case 'talk': {
        if (e.inproc) return { pts: 0, why: 'Add it as a research paper in proceedings instead. The rules count it once, there.' };
        const p = { intl: 10, nat: 7.5, state: 5, local: 3 }[e.level] || 0; return { pts: p, why: p ? `${p} for this level` : 'Choose the level.' };
      }
      case 'invited': { const p = { intl: 10, nat: 5 }[e.level] || 0; return { pts: p, why: p ? `${p} for this level` : 'Only national and international lectures score.' }; }
    }
    return { pts: 0, why: TYPES[e.type]?.ev ? 'Supports your yearly teaching and service claim.' : 'Goes into the application. No points in the 2010 table.' };
  }

  const whenOf = (e) => ({ start: e.from || e.date || '', end: e.from ? (e.to || (['project', 'consult', 'admin'].includes(e.type) ? '9999-12-31' : e.from)) : (e.date || '') });
  function inPeriod(e, from, to) {
    const w = whenOf(e);
    if (!w.start || !from || !to) return null;
    if (['project', 'consult', 'admin'].includes(e.type)) return w.start <= to && w.end >= from;
    return w.end >= from && w.end <= to;
  }

  function yearScore(y = {}, am = false, rows = HOUR_ROWS) {
    if (am) {
      const row = Object.fromEntries(rows.map((w) => [w.id, r2(clamp(num(y[w.id]) / w.per, 0, w.max))])), sum = (c) => r2(rows.filter((w) => w.cat === c).reduce((s, w) => s + row[w.id], 0));
      return { row, pct: 0, one: sum(1), two: sum(2), both: r2(sum(1) + sum(2)), started: rows.some((w) => row[w.id] > 0) };
    }
    const a = num(y.assigned), t = num(y.taught), pct = a > 0 ? clamp(t / a, 0, 1) : 0;
    const row = { lectures: r2(pct * 50) };
    for (const r of YEAR_ROWS) if (r.id !== 'lectures') row[r.id] = clamp(num(y[r.id]), 0, r.max);
    const sum = (c) => r2(YEAR_ROWS.filter((r) => r.cat === c).reduce((s, r) => s + row[r.id], 0));
    const one = sum(1), two = sum(2);
    return { row, pct, one, two, both: r2(one + two), started: a > 0 || YEAR_ROWS.some((r) => row[r.id] > 0) };
  }

  // Semester-wise class entries, once added for a year, replace the two totals typed for that year.
  function withClasses(years, entries) {
    const out = { ...years }, sums = {};
    for (const e of entries) if (e.type === 'class' && e.date) { const s = sums[acYear(e.date)] ??= { assigned: 0, taught: 0, n: 0 }; s.assigned += num(e.assigned); s.taught += num(e.taught); s.n++; }
    for (const y in sums) out[y] = { ...out[y], assigned: sums[y].assigned, taught: sums[y].taught, fromClasses: sums[y].n };
    return out;
  }

  // UGC 2018, Appendix II, Table 1 (also G.O.Ms.No.14): paid leave is left out and the rest is projected to the whole period.
  function projectLeave(p, ays, per) {
    if (!p.leaveFrom || !p.leaveTo || p.leaveTo < p.leaveFrom || !ays.length) return null;
    const day = (s) => Date.parse(s + 'T00:00:00Z') / 864e5, a = day(`${ays[0].slice(0, 4)}-07-01`), z = day(`${+ays.at(-1).slice(0, 4) + 1}-07-01`);
    const off = Math.max(0, Math.min(z, day(p.leaveTo) + 1) - Math.max(a, day(p.leaveFrom), p.leaveWorked ? day(p.leaveWorked) + 1 : 0)), worked = (z - a - off) / (z - a) * ays.length;
    if (!off || worked <= 0) return null;
    const sum = (k) => ays.reduce((s, y) => s + per[y][k], 0);
    return { worked: r2(worked), total: ays.length, one: r2(sum('one') / worked), two: r2(sum('two') / worked), twoSum: r2(sum('two') / worked * ays.length) };
  }

  function evaluate(p = {}, yearsIn = {}, entries = []) {
    const years = withClasses(yearsIn, entries);
    const am = isAm(p), relax = am && p.relax === 'yes' && !!RELAX[p.stage], rows = am ? hourRows(p.stage) : YEAR_ROWS, min = am ? { ...AM[p.stage], ...(relax ? { both: RELAX[p.stage] } : {}) } : null, names = am ? GROUPS_AM : GROUPS;
    const st = STAGES[p.stage], need = !st ? null : st.years ?? ({ phd: 4, mphil: 5, none: 6 }[p.degree] || null);
    const from = p.lastPromotion || (p.stage === '1-2' ? p.appointed : '') || '';
    const earliest = need && from ? addYears(from, need) : '';
    const to = p.eligible || earliest;
    const ays = academicYears(from, to);

    const per = Object.fromEntries(ays.map((y) => [y, yearScore(years[y], am, am ? rows : undefined)]));
    const started = ays.filter((y) => per[y].started);
    const avg = (k) => started.length ? r2(started.reduce((s, y) => s + per[y][k], 0) / started.length) : 0;
    const yearly = { teaching: avg('one'), service: avg('two'), both: avg('both'), started: started.length, total: ays.length, complete: ays.length > 0 && started.length === ays.length };
    // The 2016 table asks for the Category I minimum in each year, not on average.
    yearly.low = started.filter((y) => am && per[y].one < min.teaching); yearly.lowest = started.length ? Math.min(...started.map((y) => per[y].one)) : 0;
    yearly.serviceSum = r2(started.reduce((s, y) => s + per[y].two, 0));

    // The same lessons entered twice count once: the entry with the earlier date.
    const link = (e) => String(e.venue || '').toLowerCase().replace(/^https?:\/\/(www\.)?/, '').replace(/\/(videos|playlists|featured)?\/?$/, '');
    const twin = (e) => e.type === 'elearn' && link(e) && entries.find((o) => o !== e && o.type === 'elearn' && link(o) === link(e) && (o.date || '9') < (e.date || '9'));

    const items = {}, groups = { A: 0, B: 0, C: 0, D: 0, E: 0, F: 0 }; let courseRaw = 0, awards = 0;
    for (const e of entries) {
      const { pts, why, ask = '' } = twin(e) ? { pts: 0, why: 'The same link is already entered with an earlier date, so it is counted once, there.' } : points(e, p.faculty, am), inside = inPeriod(e, from, to), g = TYPES[e.type]?.group;
      const counted = inside === true ? pts : 0;
      items[e.id] = { pts, why, ask, inside, counted };
      if (!g) continue;
      if (e.type === 'award') awards += counted;
      if (e.type === 'course') courseRaw += counted; else groups[g] += counted;
    }
    // The 20% limit is on III(E)(ii), lectures and papers. Awards, III(E)(i), are outside it (clause 4 of the amendment).
    const talkLost = am ? Math.max(0, r2(groups.E - awards - .2 * min.research)) : 0;
    groups.E += Math.min(30, courseRaw) - talkLost;
    for (const k in groups) groups[k] = r2(groups[k]);
    const total = r2(Object.values(groups).reduce((a, b) => a + b, 0));
    const capped = r2(Object.keys(groups).reduce((s, k) => s + Math.min(groups[k], (CAPS2013[k] ?? 1) * total), 0));
    const research = { groups, total, capped, target: (relax ? 0 : am ? min.research : st?.research) || 0, talkLost, courseLost: Math.max(0, r2(courseRaw - 30)) };

    const inn = entries.filter((e) => items[e.id].inside === true);
    const long = (e) => e.type === 'course' && e.length === 'two';
    const pubs = entries.filter((e) => ['paper', 'book'].includes(e.type) && e.title);
    const pubsIn = (a, b) => pubs.filter((e) => e.date && a && b && e.date >= a && e.date <= b).length;
    const checks = [];
    const add = (id, label, ok, detail, go) => checks.push({ id, label, ok, detail, go });
    if (st) {
      add('service', need ? `${need} years of service` : 'Years of service', !need || !from ? null : to >= earliest && to <= CUTOFF,
        !from ? 'Enter the date of your last promotion.' : !need ? 'Choose your highest degree. It decides whether you need 4, 5 or 6 years.'
          : to > CUTOFF ? `You become eligible on ${fmt(to)}. This notice only takes eligibility up to 31-12-2024.`
          : to < earliest ? `The eligibility date is earlier than ${fmt(earliest)}, when you complete ${need} years.`
          : `From ${fmt(from)}. Eligible on ${fmt(to)}, before the 31-12-2024 cut-off.`, 'details');
      const Y = (id, label, got, min) => add(id, label, !yearly.started ? null : got < min ? false : yearly.complete ? true : null,
        !ays.length ? 'Enter your dates first.' : `${show(got)} of ${min} a year, from ${yearly.started} of ${yearly.total} years filled.`, 'yearly');
      if (am) {
        const S = (id, label, got, need2) => add(id, label, got >= need2 ? true : yearly.complete ? false : null, `${show(got)} of ${need2} in the whole period, from ${yearly.started} of ${yearly.total} years filled.`, 'yearly');
        if (!relax) add('teaching', `Teaching at least ${min.teaching} in each year (Category I)`, !yearly.started ? null : yearly.low.length ? false : yearly.complete ? true : null,
          !ays.length ? 'Enter your dates first.' : yearly.low.length ? `Below ${min.teaching}: ${yearly.low.map((y) => `${y} (${show(per[y].one)})`).join(', ')}.` : `${yearly.started} of ${yearly.total} years filled.`, 'yearly');
        if (!relax) S('svc', `Service and development, ${min.service} in the period (Category II)`, yearly.serviceSum, min.service);
        S('both', `Categories II and III together, ${min.both} in the period`, r2(yearly.serviceSum + total), min.both);
      } else {
        Y('both', 'Teaching and service together, 100 a year', yearly.both, 100);
        Y('teaching', 'Teaching at least 75 a year', yearly.teaching, 75);
        Y('svc', 'Service at least 15 a year', yearly.service, 15);
      }
      if (!relax) add('research', `Research, ${research.target} points in the period`, total >= research.target ? true : entries.length ? false : null, `${show(total)} of ${research.target} counted.`, 'research');
      const nLong = inn.filter((e) => long(e) && e.kind !== 'orient').length, anyCourse = entries.some((e) => e.type === 'course');
      if (p.stage === '1-2') {
        add('orient', 'One orientation course of 2 to 3 weeks', inn.some((e) => long(e) && e.kind === 'orient') || (anyCourse ? false : null), 'Must fall in the assessment period.', 'research:course');
        const rc = inn.some((e) => long(e) && ['refresh', 'method'].includes(e.kind));
        add('refresh', 'One refresher or research methodology course of 2 to 3 weeks', rc || (anyCourse ? false : null), 'An FDP is not named for this stage. Ask your campus before relying on one.', 'research:course');
      }
      if (p.stage === '2-3') add('course', 'One refresher, FDP or training programme of 2 to 3 weeks', nLong > 0 || (anyCourse ? false : null), 'Must fall in the assessment period.', 'research:course');
      if (p.stage === '3-4') {
        add('course', 'One FDP or training programme of at least a week', inn.some((e) => e.type === 'course' && e.kind !== 'orient' && ['one', 'two'].includes(e.length)) || (anyCourse ? false : null), 'Must fall in the assessment period. The orders do not name refresher courses for this level.', 'research:course');
        const n = pubsIn(p.appointed || from, to); add('pubs', '3 publications as Assistant Professor', n >= 3 || (pubs.length ? false : null), `${n} found since ${fmt(p.appointed || from) || 'your appointment'}. Older ones count here even if they earn no points.`, 'research:paper');
      }
      if (p.stage === '4-5') {
        add('phd', 'Ph.D. in your discipline', p.degree ? p.degree === 'phd' : null, 'No one is promoted to Professor without it.', 'details');
        const n = p.stage3 ? pubsIn(p.stage3, to) : 0; add('pubs', '5 publications since you entered Level 12', n >= 5 || (p.stage3 && pubs.length ? false : null), p.stage3 ? `${n} found since ${fmt(p.stage3)}.` : 'Enter the date you moved to Level 12 (AGP 8000).', p.stage3 ? 'research:paper' : 'details');
      }
      if (p.stage === '5-6') add('extra', 'Extra credentials', inn.some((e) => ['award', 'outcome'].includes(e.type)) || null, 'Post-doctoral research, awards, patents or higher degrees. An expert committee decides, for up to 10% of posts.', 'research:award');
    }
    return { relax, leave: projectLeave(p, ays, per), am, min, names, rows, st, need, from, to, earliest, ays, per, yearly, items, research, checks, met: checks.filter((c) => c.ok === true).length };
  }

  return { AM, RELAX, UPTO_AM, HOUR_ROWS, hourRows, CUTOFF, DEADLINE, STAGES, YEARLY, YEAR_ROWS, TYPES, GROUPS, CAPS2013, num, show, fmt, acYear, addYears, academicYears, share, points, yearScore, withClasses, evaluate, inPeriod, whenOf };
})();
if (typeof module !== 'undefined') module.exports = RULES;
