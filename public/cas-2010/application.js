// Builds the University's CAS proforma (circular of 24-12-2026) plus the UGC 2010 score sheet, as Word or PDF.
const APPLICATION = (() => {
  const R = RULES;
  const PAST = [
    ['ad', 'Appointed through an All-India advertisement (colleges: at least a State-level open advertisement)?'],
    ['masters', "Holding a Master's degree in the relevant subject with the prescribed class, grade or score?"],
    ['net', 'Holding a regular Ph.D., or NET / SLET / SET, if the regulations required it for that post?'],
    ['api', 'Possessing the other essentials then in force (API, or service in the lower level) at recruitment or promotion?'],
    ['pay', 'Regular (or adhoc / contract) service in the equivalent cadre, on the UGC scale or on gross pay not below a regular teacher?'],
    ['hourly', 'Was any part of this service hourly or guest faculty? (That part is not counted.)'],
    ['bank', 'Are the emoluments verifiable from bank statements or income-tax returns?'],
    ['committee', 'Appointed by a competent authority on the recommendation of a duly constituted selection committee?'],
    ['ratification', "If the post was only ratified later, is service counted only from the date of ratification?"],
  ];
  const label = (type, field, v) => R.TYPES[type].fields.find((f) => f.id === field)?.opts?.find((o) => o[0] === v)?.[1] || v || '';

  function blocks(p, yearsIn, entriesIn) {
    const years = R.withClasses(yearsIn, entriesIn), r = R.evaluate(p, yearsIn, entriesIn), out = [];
    const entries = [...entriesIn].sort((a, b) => R.whenOf(a).start.localeCompare(R.whenOf(b).start));
    const of = (...t) => entries.filter((e) => t.includes(e.type)), d = R.fmt, yr = (e) => { const w = R.whenOf(e).start; return w ? R.acYear(w) : (String(e.title).match(/20\d\d-\d\d(?!\d)/) || [''])[0]; };
    const h1 = (t) => out.push({ k: 'h1', t }), h2 = (t) => out.push({ k: 'h2', t }), para = (t) => out.push({ k: 'p', t });
    const kv = (rows) => out.push({ k: 'table', head: null, rows: rows.map(([a, b]) => [a, String(b || '')]) });
    const table = (head, rows) => out.push({ k: 'table', head, rows: rows.length ? rows.map((x) => x.map((c) => String(c ?? ''))) : [head.map((_, i) => (i ? '' : 'Nil'))] });
    const inside = (e) => r.items[e.id].inside === true;
    const proofs = entries.filter((e) => e.proof), enc = [...String(p.enclosures || '').split('\n').map((s) => s.trim()).filter(Boolean), ...proofs.map((e) => `${R.TYPES[e.type].name}: ${e.title}`)];

    h1('RAJIV GANDHI UNIVERSITY OF KNOWLEDGE TECHNOLOGIES, ANDHRA PRADESH');
    para('Performa for promotion under Career Advancement Scheme as per UGC regulations');
    para(r.st ? `Application for promotion from Academic Level ${r.st.from} to Academic Level ${r.st.to}: ${r.st.fromTitle} to ${r.st.toTitle}.` : 'Application for promotion: level not chosen.');
    para('I opt to be considered for this promotion under the UGC Regulations, 2010, as implemented by G.O.Ms.No.38, Higher Education (UE) Department, dated 23-06-2016, ' + (r.am ? 'and as amended by the UGC (4th Amendment) Regulations, 2016, No.F.1-2/2016(PS/Amendment), dated 11-07-2016, ' : '') + 'as permitted by the UGC (4th Amendment) Regulations, 2024, notified on 6 June 2024, for teachers who qualify up to 31 December 2024. The score sheet under those regulations is attached as an annexure.');
    h2('Part A: General information');
    kv([['1. Name of the teacher (in block letters)', (p.name || '').toUpperCase()], ['2. Department and college', [p.department, p.campus].filter(Boolean).join(', ')], ['3. Date of birth', d(p.dob)], ['4. Caste (SC / ST / BC / PH)', p.caste],
      ['5. Date of appointment in University service', d(p.appointed)], ['6. Present designation and pay band with Academic Grade Pay', p.designation || r.st?.fromTitle], ['7. Date of last promotion / appointment, with stage', [d(r.from), r.st?.fromTitle].filter(Boolean).join(', ')],
      ['8. Position / level for which applied', r.st?.toTitle], ['9. Date of eligibility for promotion', d(r.to)], ['10. Assessment period', r.from && r.to ? `${d(r.from)} to ${d(r.to)}` : ''], ['11. Address for communication', p.address], ['Mobile', p.mobile], ['Land line', p.landline], ['E-mail', p.email]]);
    h2('12. Academic qualifications');
    table(['Examination', 'Board / University', 'Month and year', '% of marks', 'Division', 'Subject'], (p.quals || []).map((q) => [q.exam, q.board, q.year, q.marks, q.division, q.subject]));
    h2('13. Positions held prior to joining RGUKT service');
    table(['Designation', 'Institution', 'Ratified by University', 'Nature of duty', 'Pay band with Grade Pay', 'Joining', 'Leaving'], (p.prior || []).map((q) => [q.designation, q.institution, q.ratified, q.nature, q.pay, d(q.from), d(q.to)]));
    h2('14. Posts held after appointment in RGUKT service');
    table(['Designation', 'Department', 'Institute', 'Nature of duty', 'From', 'To', 'Pay scale with Grade Pay'], (p.posts || []).map((q) => [q.designation, q.department, q.institution, q.nature, d(q.from), d(q.to) || 'Till date', q.pay]));
    h2('15 to 18. Teaching and research experience');
    kv([['15. P.G. classes (in years)', p.pgYears], ['U.G. classes (in years)', p.ugYears], ['16. Courses taught, post graduation', p.pgCourses], ['Courses taught, under graduation', p.ugCourses], ['17. Research experience, excluding M.Tech. / M.Phil. / Ph.D. study', p.researchYears], ['18. Field of specialisation', p.specialisation]]);
    h2('19. Orientation, refresher, research methodology, FDP and other courses in the assessment period');
    table(['Course', 'Place', 'Days', 'From', 'To', 'Sponsoring agency'], of('course').filter(inside).map((e) => [`${e.title} (${label('course', 'kind', e.kind)})`, e.venue, e.days, d(e.from), d(e.to), e.sponsor]));
    h2('20. Teaching');
    para('80% and above: Good. Below 80% and above 70%: Satisfactory. Less than 70%: Not satisfactory.');
    const grade = (a, b) => { const n = R.num(b) ? 100 * R.num(a) / R.num(b) : 0; return R.num(b) ? [R.show(n), n >= 80 ? 'Good' : n >= 70 ? 'Satisfactory' : 'Not satisfactory'] : ['', '']; };
    const classYears = new Set(of('class').map(yr));
    table(['Year', 'Sem', 'Course / paper', 'Taught (A)', 'Assigned (B)', 'A/B x 100', 'Grade'], [...of('class').map((e) => [yr(e), e.sem, e.title, e.taught, e.assigned, ...grade(e.taught, e.assigned)]),
      ...r.ays.filter((y) => !classYears.has(y) && years[y]?.assigned).map((y) => [y, 'All', 'All courses', years[y].taught, years[y].assigned, ...grade(years[y].taught, years[y].assigned)])]);
    h2('21. Administrative responsibilities');
    const months = (e) => { if (!e.from || !e.to) return ''; return Math.max(1, Math.round((Date.parse(e.to) - Date.parse(e.from)) / 864e5 / 30.44)); };
    table(['Academic year', 'Responsibility', 'From', 'To', 'Months'], of('admin').map((e) => [yr(e), e.title, d(e.from), d(e.to) || (e.from ? 'Till date' : ''), months(e)]));
    h2('22. Examination and evaluation duties');
    table(['Academic year', 'Exam / semester', 'Question paper setting', 'Evaluation', 'Invigilation', 'Projects / internships', 'Lab exams'], of('exam').map((e) => [yr(e), e.title, ...['qp', 'eval', 'inv', 'proj', 'lab'].map((k) => (e.kind === k ? e.hours || 'Yes' : ''))]));
    h2('23. Student related co-curricular, extension and field based activities');
    table(['Year', 'Type of activity', 'Role / responsibility', 'Hours spent'], of('student').map((e) => [yr(e), e.title, e.role, e.hours]));
    h2('24. Seminars, conferences, workshops and other university activities organised');
    table(['Year', 'Activity', 'Role / responsibility', 'From', 'To', 'Days'], of('organised').map((e) => [yr(e), e.title, e.role, d(e.from), d(e.to), e.days]));
    h2('25. Ph.D. guidance');
    table(['Scholar', 'Date', 'Status', 'Publications'], of('guidance').map((e) => [e.title, d(e.date), label('guidance', 'kind', e.kind), e.hours]));
    h2('26. Sponsored major and minor research projects');
    table(['Title', 'Sponsoring agency', 'Fund sanctioned (Rs. lakh)', 'From', 'To'], of('project').map((e) => [e.title, e.venue, e.amount, d(e.from), d(e.to) || 'Ongoing']));
    h2('27. Publications during the assessment period');
    table(['Year', 'Title', 'Journal', 'Volume, issue, date', 'Listing'], of('paper').filter(inside).map((e) => [yr(e), e.title, [e.venue, e.issn && `ISSN ${e.issn}`].filter(Boolean).join(', '), [e.volume, d(e.date)].filter(Boolean).join(', '), label('paper', 'kind', e.kind) + (e.indexed ? ', indexed' : '')]));
    h2('Other relevant information');
    if (of('elearn').length) {
      para('E-learning material developed and used for teaching:');
      table(['Course', 'Modules', 'Published', 'Link', 'Used by', 'Certified by'], of('elearn').map((e) => [`${e.title}${e.topics ? `: ${e.topics}` : ''}`, e.modules, d(e.date), e.venue, e.usedby, [e.certified, e.proof ? 'certificate enclosed' : 'certificate to be enclosed'].filter(Boolean).join(', ')]));
    }
    para(`Literary, cultural or other activities: ${p.literary || 'Nil'}`);
    table(['Sl.', 'Awards and other credentials'], of('award').map((e, i) => [i + 1, [e.title, e.venue, d(e.date)].filter(Boolean).join(', ')]));
    h2('List of enclosures'); table(['Sl.', 'Enclosure'], enc.map((e, i) => [i + 1, e]));
    para('I certify that the information provided is correct as per records enclosed.');
    kv([['Date', d(p.signDate)], ['Place', p.signPlace], ['Signature and designation of the applicant', '']]);
    para(`It is certified that he/she has been working as ${p.designation || '____________________'} in the Department of ${p.department || '____________________'} since ${d(r.from) || '__________'}.`);
    para('The particulars given in this application have been checked and verified from office records and documents enclosed are found to be correct.');
    para('Head of the Institution: ______________________________');

    out.push({ k: 'break' });
    h1(r.am ? 'Annexure: Score sheet under UGC Regulations 2010, as amended by the 4th Amendment, 2016 (Appendix III)' : 'Annexure: Score sheet under UGC Regulations 2010 (G.O.Ms.No.38, Appendix III)');
    para(`Applicant: ${(p.name || '').toUpperCase()}. Assessment period: ${d(r.from)} to ${d(r.to)}. Self-assessed scores, subject to verification by the committee.`);
    h2('Categories I and II, year by year (Table I)');
    if (r.am) {
      table(['Activity (maximum a year)', ...r.ays], [...r.rows.map((w) => [`${w.cat === 1 ? 'I' : 'II'}. ${w.label} (${w.max})`, ...r.ays.map((y) => (R.num(years[y]?.[w.id]) ? `${years[y][w.id]} h / ${w.per} = ${R.show(r.per[y].row[w.id])}` : ''))]),
        ...[['Category I total', 'one'], ['Category II total', 'two']].map(([a, k]) => [a, ...r.ays.map((y) => (r.per[y].started ? R.show(r.per[y][k]) : 'Not claimed'))])]);
      table(['Requirement, Table II(A)', 'Minimum', 'Claimed'], [r.relax ? [r.yearly.complete ? 'Category I, average a year' : `Category I, average of the ${r.yearly.started} years claimed`, 'Exempt', R.show(r.yearly.teaching)] : ['Category I, each year (lowest year shown)', r.min.teaching, R.show(r.yearly.lowest)], ['Category II, whole period', r.relax ? 'None separately' : r.min.service, R.show(r.yearly.serviceSum)], ['Category III, whole period', r.relax ? 'None separately' : r.min.research, R.show(r.research.total)], ['Categories II and III together', r.min.both, R.show(r.yearly.serviceSum + r.research.total)]]);
      if (r.relax) para(`Relaxation claimed: G.O.Ms.No.14, dated 13-02-2019, Part II, clause 2.8 VII(b) and Table A (page 46), which G.O.Ms.No.20, dated 28-06-2023, clause 2.4.1.1, directs the Screening-cum-Evaluation Committee to apply. Category I is exempt from scoring, and Categories II and III together need ${r.min.both} in the assessment period. The University's letter confirming this is to be enclosed.`);
      if (r.leave) para(`Study leave: ${d(p.leaveFrom)} to ${d(p.leaveTo)}${p.leaveWorked ? `, with duties continued until ${d(p.leaveWorked)}` : ''}. ${p.leaveWorked ? 'Years after that' : 'This period'} ${p.leaveWorked ? 'are' : 'is'} not claimed. Under the UGC Public Notice F.No.9-1/20109(PS)/(Misc), dated 05-09-2018, study leave taken with prior approval is excluded when the API score of teachers governed by the 2010 Regulations is calculated, and the remaining period is extrapolated to the whole period. On that basis Category II (${R.show(r.yearly.serviceSum)} claimed for about ${R.show(r.leave.worked)} years worked) would become ${R.show(r.leave.twoSum)} for ${r.leave.total} years, and Category I would be ${R.show(r.leave.one)} a year. The totals above do not include this extrapolation. The committee is requested to apply it.`);
    } else table(['Activity (maximum)', ...r.ays, r.yearly.complete ? 'Average' : `Average of the ${r.yearly.started} years claimed`], [...R.YEAR_ROWS.map((w) => [`${w.cat === 1 ? 'I' : 'II'}. ${w.label} (${w.max})`, ...r.ays.map((y) => (r.per[y].started ? R.show(r.per[y].row[w.id]) : '')), '']),
      ...[['Category I total (minimum 75)', 'one', r.yearly.teaching], ['Category II total (minimum 15)', 'two', r.yearly.service], ['I and II together (minimum 100)', 'both', r.yearly.both]].map(([a, k, v]) => [a, ...r.ays.map((y) => (r.per[y].started ? R.show(r.per[y][k]) : 'Not claimed')), R.show(v)])]);
    h2('Category III: Research and academic contributions in the assessment period');
    const scored = entries.filter((e) => r.names[R.TYPES[e.type].group] && inside(e) && !(r.am && e.type === 'course') && !(e.type === 'award' && !r.items[e.id].pts));
    table(['Sub-category', 'Claim', 'Date', 'Working', 'Points'], Object.keys(r.names).flatMap((g) => scored.filter((e) => R.TYPES[e.type].group === g).map((e) => [`III (${g})`, e.title, d(R.whenOf(e).start), r.items[e.id].why, R.show(r.items[e.id].pts)])));
    table(['Sub-category', 'Points counted'], [...Object.entries(r.names).map(([g, n]) => [`III (${g}) ${n}`, R.show(r.research.groups[g])]), ['Total', R.show(r.research.total)], ['Minimum for this promotion, Table II(A)', r.relax ? 'None separately' : r.research.target || '']]);
    if (r.research.courseLost) para('Courses are limited to 30 points in all, as Table I requires.');

    if (p.pastService) {
      out.push({ k: 'break' }); h1('Annexure XI: Past service check list (G.O.Ms.No.20, clause 4.11)');
      table(['Criterion', 'Yes / No', 'Annexure no.', 'Details'], PAST.map(([id, t]) => { const q = p['past_' + id] || {}; return [t, q.yn, q.annexure, q.details]; }));
    }
    return out;
  }

  const LIB = { docx: ['https://cdn.jsdelivr.net/npm/docx@8.5.0/build/index.umd.js'], pdf: ['https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js', 'https://cdnjs.cloudflare.com/ajax/libs/jspdf-autotable/3.8.2/jspdf.plugin.autotable.min.js'] };
  const loaded = {};
  const load = (url) => (loaded[url] ??= new Promise((ok, no) => { const s = document.createElement('script'); s.src = url; s.onload = ok; s.onerror = () => { delete loaded[url]; s.remove(); no(new Error('Could not load ' + url)); }; document.head.append(s); }));
  const loadAll = async (urls) => { for (const u of urls) await load(u); };

  async function word(list) {
    await loadAll(LIB.docx); const D = window.docx;
    const text = (t, o = {}) => new D.TextRun({ text: t, font: 'Times New Roman', size: 21, ...o });
    const cell = (t, w, bold) => new D.TableCell({ width: { size: w, type: D.WidthType.DXA }, margins: { top: 50, bottom: 50, left: 80, right: 80 }, shading: bold === 'head' ? { fill: 'E8ECF4' } : undefined, children: [new D.Paragraph({ children: [text(t, { bold: !!bold, size: 18 })] })] });
    const W = 10200, children = [];
    for (const b of list) {
      if (b.k === 'break') children.push(new D.Paragraph({ children: [new D.PageBreak()] }));
      else if (b.k !== 'table') children.push(new D.Paragraph({ alignment: b.k === 'h1' ? D.AlignmentType.CENTER : undefined, keepNext: b.k !== 'p', spacing: { before: b.k === 'p' ? 60 : 200, after: 80 }, heading: b.k === 'h1' ? D.HeadingLevel.HEADING_1 : b.k === 'h2' ? D.HeadingLevel.HEADING_2 : undefined, children: [text(b.t, b.k === 'p' ? {} : { bold: true, size: b.k === 'h1' ? 26 : 22, color: '000000' })] }));
      else {
        const n = b.rows[0].length, ws = b.head ? Array(n).fill(Math.floor(W / n)) : [4200, 6000];
        const rows = b.rows.map((x) => new D.TableRow({ cantSplit: true, children: x.map((c, i) => cell(c, ws[i], !b.head && i === 0)) }));
        if (b.head) rows.unshift(new D.TableRow({ tableHeader: true, children: b.head.map((c, i) => cell(c, ws[i], 'head')) }));
        children.push(new D.Table({ width: { size: W, type: D.WidthType.DXA }, columnWidths: ws, rows }), new D.Paragraph({ children: [] }));
      }
    }
    return D.Packer.toBlob(new D.Document({ sections: [{ properties: { page: { size: { width: 11906, height: 16838 }, margin: { top: 850, bottom: 850, left: 850, right: 850 } } }, children }] }));
  }

  async function pdf(list) {
    await loadAll(LIB.pdf); const doc = new window.jspdf.jsPDF({ unit: 'mm', format: 'a4' }); let y = 18;
    // The built-in PDF font has no glyphs outside Latin-1.
    const clean = (t) => t.replace(/[\u2018\u2019]/g, "'").replace(/[\u201c\u201d]/g, '"').replace(/[\u2013\u2014]/g, '-').replace(/[^\x00-\xff\n]/g, '?');
    for (const b of list) {
      if (b.k === 'break') { doc.addPage(); y = 18; continue; }
      if (b.k === 'table') {
        doc.autoTable({ startY: y, head: b.head ? [b.head.map(clean)] : undefined, body: b.rows.map((x) => x.map(clean)), theme: 'grid', margin: 15, styles: { font: 'times', fontSize: 9, textColor: 20, cellPadding: 1.4, lineColor: 120, lineWidth: .1 }, headStyles: { fillColor: [232, 236, 244], textColor: 20 }, columnStyles: b.head ? {} : { 0: { cellWidth: 72, fontStyle: 'bold' } }, rowPageBreak: 'avoid' });
        y = doc.lastAutoTable.finalY + 5; continue;
      }
      const size = { h1: 13, h2: 11, p: 10.5 }[b.k]; doc.setFont('times', b.k === 'p' ? 'normal' : 'bold').setFontSize(size);
      const lines = doc.splitTextToSize(clean(b.t), 180), h = lines.length * size * .42;
      if (y + h > (b.k === 'p' ? 280 : 262)) { doc.addPage(); y = 18; }
      if (b.k !== 'p') y += 2;
      doc.text(lines, b.k === 'h1' ? 105 : 15, y, { align: b.k === 'h1' ? 'center' : 'left' }); y += h + 2.5;
    }
    for (let i = 1, n = doc.getNumberOfPages(); i <= n; i++) { doc.setPage(i).setFont('times', 'normal').setFontSize(8).text(`${i} / ${n}`, 105, 291, { align: 'center' }); }
    return doc.output('blob');
  }
  return { PAST, blocks, word, pdf, load };
})();
