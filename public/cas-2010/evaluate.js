/* Reads a finished application (the Word file this site makes, or its saved copy), works every score out again and gives a verdict.
   The file is read inside the browser and is not sent anywhere. All limits and minimums come from rules.js. */
const EVALUATE = (() => {
  'use strict';
  const R = typeof RULES !== 'undefined' ? RULES : require('./rules.js');
  const MAX = 15e6, MAXTEXT = 40e6;
  class Bad extends Error {}
  const num = (s) => { const m = String(s ?? '').replace(/,/g, '').match(/-?\d+(?:\.\d+)?/); return m ? +m[0] : 0; };
  const r2 = (n) => Math.round(n * 100) / 100, sum = (a) => r2(a.reduce((x, y) => x + y, 0));
  const iso = (s) => { const m = String(s ?? '').match(/(\d\d)-(\d\d)-(\d{4})/); return m ? `${m[3]}-${m[2]}-${m[1]}` : ''; };
  const day = (s) => Date.parse(s + 'T00:00:00Z') / 864e5;
  const norm = (s) => String(s).toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim();

  /* ---------- reading the file ---------- */
  // A .docx is a zip file. Only word/document.xml is needed.
  async function unzip(buf, want) {
    const v = new DataView(buf), u8 = new Uint8Array(buf); let e = buf.byteLength - 22;
    while (e >= 0 && v.getUint32(e, true) !== 0x06054b50) e--;
    if (e < 0) throw new Bad('This Word file is damaged. Download it again, or save it again in Word.');
    for (let p = v.getUint32(e + 16, true), n = v.getUint16(e + 10, true); n-- > 0 && p + 46 <= buf.byteLength && v.getUint32(p, true) === 0x02014b50;) {
      const nl = v.getUint16(p + 28, true), name = new TextDecoder().decode(u8.subarray(p + 46, p + 46 + nl));
      if (name === want) {
        const how = v.getUint16(p + 10, true), size = v.getUint32(p + 20, true), at = v.getUint32(p + 42, true), from = at + 30 + v.getUint16(at + 26, true) + v.getUint16(at + 28, true);
        const raw = u8.subarray(from, from + size);
        if (how === 0) return new TextDecoder().decode(raw);
        const rd = new Blob([raw]).stream().pipeThrough(new DecompressionStream('deflate-raw')).getReader(), dec = new TextDecoder(); let out = '', got = 0;
        for (;;) { const { done, value } = await rd.read(); if (done) return out + dec.decode(); got += value.length; if (got > MAXTEXT) { rd.cancel(); throw new Bad('This file is too large to read.'); } out += dec.decode(value, { stream: true }); }
      }
      p += 46 + nl + v.getUint16(p + 30, true) + v.getUint16(p + 32, true);
    }
    throw new Bad('This is not a Word document.');
  }
  const plain = (s) => s.replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCodePoint(parseInt(h, 16))).replace(/&#(\d+);/g, (_, d) => String.fromCodePoint(+d)).replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/&amp;/g, '&');
  const textOf = (x) => plain([...x.matchAll(/<w:t(?: [^>]*)?>([^<]*)<\/w:t>|<w:(?:tab|br|cr)(?: [^>]*)?\/>|<\/w:p>/g)].map((m) => m[1] ?? ' ').join('')).replace(/\s+/g, ' ').trim();
  const fromXml = (x) => [...x.matchAll(/<w:tbl>.*?<\/w:tbl>|<w:p[ >].*?<\/w:p>/gs)].map((m) => (m[0].startsWith('<w:tbl>')
    ? { rows: [...m[0].matchAll(/<w:tr[ >].*?<\/w:tr>/gs)].map((t) => [...t[0].matchAll(/<w:tc[ >].*?<\/w:tc>/gs)].map((c) => textOf(c[0]))) } : { t: textOf(m[0]) }));
  const fromBlocks = (list) => list.filter((b) => b.k !== 'break').map((b) => (b.k === 'table' ? { rows: b.head ? [b.head, ...b.rows] : b.rows } : { t: b.t }));

  async function open(file, blocksOf) {
    if (file.size > MAX) throw new Bad('This file is larger than 15 MB. Upload only the application, without the certificates.');
    const buf = await file.arrayBuffer(), h = new Uint8Array(buf.slice(0, 4)), is = (...b) => b.every((x, i) => h[i] === x);
    if (is(0x50, 0x4b)) return fromXml(await unzip(buf, 'word/document.xml'));
    if (is(0x25, 0x50, 0x44, 0x46)) throw new Bad('PDF files cannot be checked, because the tables in them are lost. Upload the Word file of the same application.');
    if (is(0xd0, 0xcf, 0x11, 0xe0)) throw new Bad('This is an old .doc file. Open it in Word, choose Save As, pick Word Document (.docx), and upload that.');
    let o; try { o = JSON.parse(new TextDecoder().decode(buf)); } catch { throw new Bad('Upload the Word file (.docx) of your application, or the copy saved from this site (.json).'); }
    const ok = (x) => x && typeof x === 'object' && !Array.isArray(x);
    if (!ok(o) || !ok(o.profile) || !ok(o.entries ?? {}) || !ok(o.years ?? {})) throw new Bad('This file is not a copy saved from this site.');
    return fromBlocks(blocksOf(o.profile, o.years || {}, Object.values(o.entries || {}).filter((e) => ok(e) && Object.hasOwn(R.TYPES, e.type))));
  }

  /* ---------- understanding it ---------- */
  function parse(doc) {
    const paras = doc.filter((b) => b.t).map((b) => b.t), tables = doc.filter((b) => b.rows?.length).map((b) => b.rows), all = paras.join('\n');
    const T = (...head) => tables.find((t) => head.every((h, i) => (t[0][i] || '').startsWith(h))), body = (t) => (t || []).slice(1).filter((r) => r[0] !== 'Nil' && r.some((c) => c));
    if (/^Evaluation form for promotion/m.test(all)) throw new Bad('This is the committee\'s evaluation form. Upload your own application here, made with this site.');
    const act = T('Activity (maximum'), three = T('Sub-category', 'Claim'), lev = all.match(/from Academic Level (\w+) to Academic Level (\w+)/);
    if (!act || !three) throw new Bad('No score sheet was found in this file. The University\'s plain form has no scores to check. Fill your details on this site, choose Get my application, and upload the Word file it makes.');
    const kv = {}; for (const t of tables) for (const r of t) if (r.length === 2) kv[r[0]] ??= r[1];
    const get = (k) => { const f = Object.keys(kv).find((x) => x.includes(k)); return f ? kv[f] : ''; };
    const stage = lev && Object.keys(R.STAGES).find((k) => R.STAGES[k].from === lev[1] && R.STAGES[k].to === lev[2]);
    if (!stage) throw new Bad('The file does not say which promotion it is for. Choose it under My details and make the file again.');
    const period = get('10. Assessment period').split(' to ');
    return { all, stage, am: /amended by the 4th Amendment, 2016/.test(all) && !!R.AM[stage], relax: /Relaxation claimed:/.test(all), leave: /Study leave:/.test(all), get,
      name: get('1. Name'), last: iso(get('7. Date of last')), eligible: iso(get('9. Date of eligibility')), from: iso(period[0]), to: iso(period[1]),
      act, three: body(three), groupTable: body(T('Sub-category', 'Points counted')), quals: body(T('Examination', 'Board')), courses: body(T('Course', 'Place', 'Days')), classes: body(T('Year', 'Sem')),
      papers: body(T('Year', 'Title', 'Journal')), enclosures: body(T('Sl.', 'Enclosure')).map((r) => r[1] || ''), blankDate: !kv.Date, blankPlace: !kv.Place };
  }

  // Points from the working written beside each claim: "25 for ... plus 10 for impact factor, and your share is 35%".
  function rework(w) {
    const m = w.match(/^(\d+(?:\.\d+)?) /); if (!m || /every Rs\./.test(w)) return null;
    const mods = w.match(/each of (\d+) modules?/), plus = [...w.matchAll(/plus (\d+(?:\.\d+)?) for/g)].map((x) => +x[1]), share = w.match(/share is (\d+(?:\.\d+)?)%/);
    return r2((+m[1] * (mods ? +mods[1] : 1) + sum(plus)) * (share ? +share[1] / 100 : 1));
  }
  const i_award = (g, work) => g === 'E' && /award|fellowship/i.test(work || '');
  // The most one claim can earn, from Table I. Used so a figure typed by hand cannot pass.
  const top = (g, am) => ({ A: am ? 50 : 40, B: am ? 30 : 50, C: 50, D: am ? 15 : 10, E: am ? 15 : 20 })[g] ?? Infinity;

  function judge(doc) {
    const f = parse(doc), am = f.am, st = R.STAGES[f.stage], relax = am && f.relax && !!R.RELAX[f.stage], min = am ? R.AM[f.stage] : null, fmt = R.fmt, show = R.show;
    const fix = [], check = [], good = [], say = (a, t, where) => a.push({ t, where });

    /* years */
    const ays = f.act[0].slice(1).filter((h) => /^\d{4}-\d\d$/.test(h)), defs = am ? R.hourRows(f.stage) : R.YEAR_ROWS, sheet = {}, years = ays.map((y) => ({ y, one: 0, two: 0, claimedOne: 0, claimedTwo: 0, notes: [], filled: false }));
    for (const r of f.act.slice(1)) sheet[r[0].replace(/ \([^)]*\)$/, '')] = r;
    years.forEach((Y, i) => {
      for (const d of defs) {
        const row = sheet[`${d.cat === 1 ? 'I' : 'II'}. ${d.label}`], c = row?.[i + 1] || ''; if (!c) continue;
        let got = num(c), claimed = got;
        if (am) { const m = c.replace(/,/g, '').match(/([\d.]+) h \/ [\d.]+ = ([\d.]+)/); if (m) { got = +m[1] / d.per; claimed = +m[2]; } }
        const pts = Math.min(d.max, Math.max(0, got));
        if (claimed - pts > .11) Y.notes.push(`${d.label}: ${show(claimed)} claimed, ${show(pts)} allowed.`);
        if (pts) Y.filled = true;
        Y[d.cat === 1 ? 'one' : 'two'] += pts;
      }
      Y.one = r2(Y.one); Y.two = r2(Y.two);
      for (const [k, own, name] of [['claimedOne', 'one', 'Category I total'], ['claimedTwo', 'two', 'Category II total']]) {
        const row = Object.entries(sheet).find(([a]) => a.startsWith(name))?.[1]; Y[k] = num(row?.[i + 1]);
        if (Math.abs(Y[k] - Y[own]) > .11) Y.notes.push(`${name.replace(' total', '')}: the form says ${show(Y[k])}, the rows add up to ${show(Y[own])}.`);
      }
      if (Y.notes.length) say(fix, `${Y.y}: ${Y.notes.join(' ')}`, 'Teaching by year');
    });
    const filled = years.filter((y) => y.filled), avg = (k) => (filled.length ? r2(sum(filled.map((y) => y[k])) / filled.length) : 0), one = avg('one'), twoAvg = avg('two'), two = sum(years.map((y) => y.two));
    const claimTwo = sum(years.map((y) => y.claimedTwo)), claimOne = filled.length ? r2(sum(filled.map((y) => y.claimedOne)) / filled.length) : 0;

    /* research, line by line */
    const seen = new Map(), items = f.three.map(([sub, title, date, work, pts]) => {
      const g = (sub.match(/\((\w)\)/) || [])[1] || '?', claimed = num(pts), d = iso(date), notes = [], again = rework(work || ''); let ok = claimed, level = 'good';
      const cut = (to, why) => { ok = Math.min(ok, to); level = 'fix'; notes.push(why); }, ask = (why) => { if (level === 'good') level = 'check'; notes.push(why); };
      if (again !== null && claimed - again > .11) cut(again, `The working gives ${show(again)}, not ${show(claimed)}.`);
      if (g !== 'F' && !/every Rs\./.test(work || '') && claimed > top(g, am)) cut(top(g, am), `One item of this kind can earn at most ${top(g, am)}.`);
      if (am && g === 'E' && /course/i.test(work)) cut(0, 'Courses earn no research points under the 2016 rules.');
      if (!d) cut(0, 'No date, so it cannot be counted.');
      else if (f.to && d > f.to) cut(0, `Dated after the assessment period ends (${fmt(f.to)}).`);
      else if (f.from && d < f.from) { if (g === 'C') ask('It began before the assessment period. Show that it continued into it.'); else cut(0, `Dated before the assessment period begins (${fmt(f.from)}).`); }
      const key = norm(title);
      if (seen.has(key)) cut(0, `Already claimed under III (${seen.get(key)}). One work is counted once.`); else seen.set(key, g);
      const late = d && g !== 'C' ? [...String(title).matchAll(/\b(20\d\d)\b/g)].map((m) => +m[1]).filter((y) => y > +d.slice(0, 4)) : [];
      if (late.length) ask(`The title mentions ${Math.max(...late)}, which is later than the date claimed. Check the real publishing date.`);
      if (g === 'A') {
        const p = f.papers.find((r) => norm(r[1]) === key);
        if (p && !p[2]) ask('The journal name is missing.');
        ask('Attach the first page, proof of the journal\'s listing for that date, and the journal\'s web page showing the publishing date.');
      }
      if (am && g === 'B') ask('Attach the title page with the ISBN, and show that the book is approved by the University and posted on its website.');
      if (i_award(g, work)) ask('Attach the award letter, and show that an academic body gave it at this level.');
      if (g === 'F') ask('The University decides what counts as one module. Attach the certificate and the module list.');
      if (claimed && !f.enclosures.some((e) => { const n = norm(e); return n && (n.includes(key.slice(0, 60)) || (n.length > 12 && key.includes(n))); })) ask('Not found by name in your list of enclosures.');
      if (!claimed && level === 'good') { level = 'check'; notes.push(work || 'No points claimed.'); }
      return { g, title, date, award: /award|fellowship/i.test(work || ''), claimed, ok: r2(ok), notes, level };
    });
    const names = am ? { A: 'Research papers', B: 'Books and chapters', C: 'Projects and patents', D: 'Research guidance', E: 'Awards, conference papers and invited lectures', F: 'E-learning modules' } : R.GROUPS;
    const groups = Object.keys(names).map((g) => { const its = items.filter((i) => i.g === g), stated = f.groupTable.find((r) => r[0].startsWith(`III (${g})`)); return { g, name: names[g], claimed: stated ? num(stated[1]) : sum(its.map((i) => i.claimed)), ok: sum(its.map((i) => i.ok)) }; });
    const E = groups.find((x) => x.g === 'E');
    if (am) { // The limit is on lectures and papers, III(E)(ii). Awards, III(E)(i), are outside it.
      const cap = .2 * min.research, talks = sum(items.filter((i) => i.g === 'E' && !i.award).map((i) => i.ok)); if (talks > cap) { say(check, `Conference papers and lectures add up to ${show(talks)}, but only ${show(cap)} count (20% of the research minimum). Awards are not limited.`, 'Research'); E.ok = r2(E.ok - talks + cap); } }
    else {
      const isCourse = (i) => i.g === 'E' && f.courses.some((c) => norm(c[0]).startsWith(norm(i.title))), courses = sum(items.filter(isCourse).map((i) => i.ok));
      if (courses > 30) { say(check, `Courses add up to ${show(courses)}, but only 30 count.`, 'Research'); E.ok = r2(E.ok - courses + 30); }
    }
    groups.forEach((g) => { if (g.claimed - g.ok > .11) say(fix, `III (${g.g}) ${g.name}: ${show(g.claimed)} claimed, ${show(g.ok)} after checking.`, 'Research'); });
    const three = sum(groups.map((g) => g.ok)), statedTotal = f.groupTable.find((r) => r[0] === 'Total'), claimThree = statedTotal ? num(statedTotal[1]) : sum(groups.map((g) => g.claimed));

    /* conditions: [label, needed, claimed, accepted, met] */
    const rows = [], partial = filled.length < ays.length, add = (label, need, claimed, got, ok) => rows.push({ label, need, claimed: show(claimed), got: show(got), ok });
    const yearly = (ok) => (!filled.length ? null : !ok ? false : partial ? null : true);
    if (relax) add('Categories II and III together', R.RELAX[f.stage], claimTwo + claimThree, two + three, two + three >= R.RELAX[f.stage]);
    else if (am) {
      const low = years.filter((y) => y.filled && y.one < min.teaching);
      const least = (k) => (filled.length ? Math.min(...filled.map((y) => y[k])) : 0);
      add('Category I, each year (lowest year shown)', min.teaching, least('claimedOne'), least('one'), yearly(!low.length));
      if (low.length) say(fix, `Below ${min.teaching} in ${low.map((y) => `${y.y} (${show(y.one)})`).join(', ')}. Table II(A) of the 2016 amendment asks for ${min.teaching} in each year.`, 'Teaching by year');
      add('Category II, whole period', min.service, claimTwo, two, two >= min.service); add('Category III, whole period', min.research, claimThree, three, three >= min.research);
      add('Categories II and III together', min.both, claimTwo + claimThree, two + three, two + three >= min.both);
    } else {
      const Y = R.YEARLY, cTwo = filled.length ? r2(sum(filled.map((y) => y.claimedTwo)) / filled.length) : 0;
      add('Category I, average a year', Y.teaching, claimOne, one, yearly(one >= Y.teaching)); add('Category II, average a year', Y.service, cTwo, twoAvg, yearly(twoAvg >= Y.service));
      add('Categories I and II together, average a year', Y.both, claimOne + cTwo, one + twoAvg, yearly(one + twoAvg >= Y.both)); add('Category III, whole period', st.research, claimThree, three, three >= st.research);
    }
    const cond = [], C = (label, ok, note) => cond.push({ label, ok, note });
    const phd = f.quals.some((q) => /ph\.?\s*d|doctor/i.test(q[0])), mph = f.quals.some((q) => /m\.?\s*(phil|tech|e\b|\.e)/i.test(q[0])), needY = st.years ?? (phd ? 4 : mph ? 5 : 6), start = f.last || f.from, due = start && R.addYears(start, needY);
    C(`${needY} years of service`, !start || !f.eligible ? null : f.eligible >= due && f.eligible <= R.CUTOFF, !start || !f.eligible ? 'The promotion date or the eligibility date is missing.' : f.eligible < due ? `${needY} years are completed only on ${fmt(due)}.` : f.eligible > R.CUTOFF ? 'Eligibility must be on or before 31-12-2024.' : `From ${fmt(start)}, eligible on ${fmt(f.eligible)}.`);
    const span = (c) => { const a = iso(c[3]), b = iso(c[4]); return Math.max(num(c[2]), a && b ? day(b) - day(a) + 1 : 0); }, inn = f.courses.filter((c) => { const a = iso(c[3]), b = iso(c[4]) || a; return a && (!f.from || b >= f.from) && (!f.to || b <= f.to); });
    const course = (label, test, days) => { const c = inn.filter((x) => test(x[0]) && span(x) >= days).sort((a, b) => span(b) - span(a))[0]; C(label, !!c, c ? `${c[0]}, ${span(c)} days.${days === 12 && span(c) < 14 ? ' It is shorter than 14 days. Check that the certificate says two weeks.' : ''}${days === 5 && /\(Refresher course\)/.test(c[0]) ? ' The order does not name refresher courses for this level. Ask the University to accept it.' : ''}` : 'None found in the assessment period.'); };
    const orient = (t) => /\(Orientation course\)/.test(t);
    if (f.stage === '1-2') { course('Orientation course of 2 to 3 weeks', orient, 12); course('Refresher or research methodology course of 2 to 3 weeks', (t) => /\((Refresher|Research methodology) course\)/.test(t), 12); }
    if (f.stage === '2-3') course('Refresher, FDP or training programme of 2 to 3 weeks', (t) => !orient(t), 12);
    if (f.stage === '3-4') course('FDP or training programme of at least one week', (t) => !orient(t), 5);
    if (f.stage === '4-5') C('Ph.D.', f.quals.length ? phd : null, phd ? 'Found in item 12. It must be in your discipline.' : 'Not found in item 12.');
    const pubs = { '3-4': [3, 'as Assistant Professor'], '4-5': [5, 'since entering Level 12'] }[f.stage];
    if (pubs) { const n = items.filter((i) => 'AB'.includes(i.g)).length; C(`${pubs[0]} publications ${pubs[1]}`, n >= pubs[0] ? true : null, `${n} found in this assessment period.${n < pubs[0] ? ' Earlier ones also count here, but the file does not list them.' : ''}`); }
    if (f.stage === '5-6') C('Extra credentials', null, 'An expert committee decides, for up to 10% of posts.');

    /* other comments */
    const missing = [['1. Name', 'name'], ['3. Date of birth', 'date of birth'], ['5. Date of appointment', 'date of appointment'], ['7. Date of last', 'date of last promotion'], ['11. Address', 'address'], ['Mobile', 'mobile number'], ['E-mail', 'e-mail'], ['18. Field', 'specialisation']].filter(([k]) => !f.get(k)).map((x) => x[1]);
    if (!f.quals.length) missing.push('qualifications (item 12)'); if (f.blankDate) missing.push('signing date'); if (f.blankPlace) missing.push('place');
    if (missing.length) say(fix, `Still blank: ${missing.join(', ')}.`, 'General information');
    const badClass = f.classes.filter((c) => c[1] !== 'All' && (num(c[3]) > num(c[4]) || !num(c[3]) || !num(c[4])));
    if (badClass.length) say(fix, `Classes taken or assigned are blank or do not agree for: ${badClass.map((c) => `${c[2]} (${c[0]})`).join('; ')}.`, 'Teaching, item 20');
    if (partial) say(relax ? check : fix, `No scores for ${years.filter((y) => !y.filled).map((y) => y.y).join(', ')}.${f.leave ? ' The form explains this as study leave. Attach the leave order and the rejoining order.' : ' Fill these years, or explain them, for example as approved leave.'}`, 'Teaching by year');
    if (!f.enclosures.length) say(fix, 'The list of enclosures is empty. Every claim needs a proof.', 'Enclosures');
    if (relax) {
      say(check, 'The form uses the relaxation in G.O.Ms.No.14, clause 2.8 VII(b). Attach the University\'s letter confirming that it covers your assessment period.', 'Rule used');
      say(check, `The clause says Categories II and III are taken together, but the row in Table A is headed "Category III". ${three >= R.RELAX[f.stage] ? 'You have enough in Category III alone, so either reading is safe.' : `Category III alone is ${show(three)}, below ${R.RELAX[f.stage]}. Get the University to confirm the "together" reading in writing.`}`, 'Rule used');
    }
    if (am && f.stage === '4-5' && rows.some((x) => x.ok === false)) say(check, 'Table III of the 2016 amendment lets you combine the assessment periods of Stages 2 and 3 to reach the minimum, if required. This check covers only the period in the file.', 'Rule used');
    if (am && filled.length) say(check, 'Keep registers, timetables and duty orders that support the hours claimed in each year.', 'Teaching by year');
    if (!fix.length && !items.some((i) => i.level === 'fix')) say(good, 'The totals agree with the entries.', 'Score sheet');
    if (seen.size === items.length && items.length) say(good, 'No research work is claimed twice.', 'Research');
    if (items.length && items.every((i) => { const d = iso(i.date); return d && d <= f.to; })) say(good, 'Every research claim is dated on or before the end of the assessment period.', 'Research');

    /* how it comes out under the other readings the committee may take */
    const others = [];
    if (am && R.RELAX[f.stage]) {
      const L = R.RELAX[f.stage], worst = filled.length ? Math.min(...filled.map((y) => y.one)) : 0, full = worst >= min.teaching && !partial && two >= min.service && three >= min.research && two + three >= min.both;
      if (!relax) others.push(['With the relaxation in G.O.Ms.No.14, II and III together', `${show(two + three)} of ${L}`, two + three >= L]);
      if (relax) { others.push(['Relaxation, but only Category III is counted', `${show(three)} of ${L}`, three >= L]); others.push(['2016 amendment without the relaxation', `Teaching, lowest year ${show(worst)} of ${min.teaching}; II ${show(two)} of ${min.service}; III ${show(three)} of ${min.research}; together ${show(two + three)} of ${min.both}`, full]); }
    }
    const all = [...rows.map((x) => x.ok), ...cond.map((x) => x.ok)], short = [...rows, ...cond].filter((x) => x.ok === false).map((x) => x.label);
    const verdict = short.length ? { k: 'no', t: 'Not enough yet', d: `Short on: ${short.join('; ')}.` } : all.includes(null) ? { k: 'maybe', t: 'Cannot be decided yet', d: `Still open: ${[...rows, ...cond].filter((x) => x.ok === null).map((x) => x.label).join('; ')}.` }
      : relax ? { k: 'yes', t: 'Meets the minimum, if the University confirms the relaxation', d: 'Every score and condition checked here is met under the rule your form uses.' } : { k: 'yes', t: 'Meets the minimum scores', d: 'Every score and condition checked here is met.' };
    const suspect = items.filter((i) => i.notes.some((n) => n.startsWith('The title mentions'))).length;
    if (suspect) say(check, `The date of ${suspect} research claim${suspect === 1 ? '' : 's'} may be wrong. See the list below.`, 'Research');
    if (verdict.k === 'yes' && fix.length) verdict.d += ` ${fix.length} thing${fix.length === 1 ? '' : 's'} to correct before you hand it in.`;
    return { name: f.name, stage: st.short, rule: relax ? '2016 amendment, with the relaxation in G.O.Ms.No.14' : am ? 'UGC Regulations 2010 with the 4th Amendment, 2016' : 'G.O.Ms.No.38 as issued', from: f.from, to: f.to, am, rows, cond, years, items, groups, three, claimThree, fix, check, good, others, verdict };
  }

  /* ---------- the page ---------- */
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  let last = null, error = '', busy = false;
  const mark = (ok) => (ok === true ? '<span class="state yes">Met</span>' : ok === false ? '<span class="state no">Short</span>' : '<span class="state">Open</span>');
  const table = (caption, head, rows) => `<div class="scroll"><table><caption>${caption}</caption><thead><tr>${head.map((h) => `<th scope="col"${/^(Claimed|Accepted|Needed)/.test(h) ? ' class="n"' : ''}>${h}</th>`).join('')}</tr></thead><tbody>${rows.map((r) => `<tr>${r.map((c, i) => (i ? `<td${/^(Claimed|Accepted|Needed)/.test(head[i]) ? ' class="n"' : ''}>${c}</td>` : `<th scope="row">${c}</th>`)).join('')}</tr>`).join('')}</tbody></table></div>`;
  const notes = (h, a) => (a.length ? `<h3>${h}</h3><ul class="list">${a.map((x) => `<li><div><strong>${esc(x.where)}</strong><br>${esc(x.t)}</div></li>`).join('')}</ul>` : '');
  function result(v) {
    const s = R.show;
    return `<section id="ev-result"><div class="verdict ${v.verdict.k}"><p>${esc([v.name, v.stage].filter(Boolean).join(', '))}</p><h2 tabindex="-1">${esc(v.verdict.t)}</h2><p>${esc(v.verdict.d)}</p></div>
      <p class="small">Rule used in the form: ${esc(v.rule)}. Assessment period: ${esc(R.fmt(v.from))} to ${esc(R.fmt(v.to))}.</p>
      ${table('Score', ['Part', 'Claimed', 'Accepted', 'Needed', 'Result'], v.rows.map((x) => [esc(x.label), x.claimed, `<strong>${x.got}</strong>`, x.need, mark(x.ok)]))}
      ${table('Other conditions', ['Condition', 'Found in the form', 'Result'], v.cond.map((x) => [esc(x.label), esc(x.note), mark(x.ok)]))}
      ${v.others.length ? table('If the committee reads the rules differently', ['Reading', 'Score', 'Result'], v.others.map(([a, b, ok]) => [esc(a), esc(b), mark(ok)])) : ''}</section>
      <section><h2>Comments</h2>${notes('Correct these', v.fix)}${notes('Be ready to show', v.check)}${notes('In order', v.good)}</section>
      <section><h2>Research claims, one by one</h2>${v.items.length ? table('Category III', ['Claim', 'Claimed', 'Accepted', 'Comment'], v.items.map((i) => [`${esc(i.title)}<br><small>III (${esc(i.g)}), ${esc(i.date || 'no date')}</small>`, s(i.claimed), s(i.ok), `${i.level === 'fix' ? '<span class="state no">Correct</span>' : ''}${esc(i.notes.join(' ')) || 'No problem found.'}`])) : '<p>No research claims were found in the file.</p>'}
      ${table('Totals by group', ['Group', 'Claimed', 'Accepted'], [...v.groups.map((g) => [`III (${g.g}) ${esc(g.name)}`, s(g.claimed), s(g.ok)]), ['Total', s(v.claimThree), `<strong>${s(v.three)}</strong>`]])}</section>
      <section><h2>Teaching and duties, year by year</h2>${table('Accepted scores', ['Year', 'Accepted, Category I', 'Accepted, Category II', 'Comment'], v.years.map((y) => [y.y, y.filled ? s(y.one) : 'Blank', y.filled ? s(y.two) : 'Blank', esc(y.notes.join(' ')) || (y.filled ? 'Totals agree.' : 'Nothing claimed.')]))}</section>
      <section><p class="small">This is an automatic check of what the form says. It cannot see your certificates or confirm that a claim is true. The Departmental Committee and the Screening-cum-Evaluation Committee decide the result.</p><div class="row"><button type="button" data-ev="print">Print this result</button><button type="button" data-ev="clear">Clear it</button></div></section>`;
  }
  function page(mine) {
    return `<section><h2>Check your application</h2><p>Upload the finished form. It is scored again line by line, the way a committee would, with comments and a verdict.</p>
      <div class="panel"><label>Your application<input type="file" id="ev-file" accept=".docx,.json"><small>The Word file from Get my application, or the copy you saved there. The file is read on your own computer and is not sent anywhere.</small></label>
      ${mine ? '<div><button type="button" data-ev="mine">Check what I have entered on this site</button></div>' : ''}<p id="ev-say" role="alert">${busy ? 'Checking…' : esc(error)}</p></div></section>
      ${last ? result(last) : ''}
      <section><h2>Evaluation form for the committees</h2><p>A blank 15-page form for the Departmental Committee and the Screening-cum-Evaluation Committee, based on G.O.Ms.Nos. 38, 14 and 20 and the 2016 amendment. It is a model for the University to consider, not an official form.</p>
      <div class="row"><a class="btn" href="files/CAS-Evaluation-Form.docx" download>Download in Word</a><a class="btn" href="files/CAS-Evaluation-Form.pdf" download>Download as PDF</a></div></section>`;
  }
  // redraw() paints the page again; mine() gives the visitor's own record as blocks.
  function wire(redraw, mine) {
    const run = async (get) => {
      last = null; error = ''; busy = true; redraw();
      try { last = judge(await get()); } catch (e) { error = e instanceof Bad ? e.message : 'This file could not be read. Make it again under Get my application and upload that.'; if (!(e instanceof Bad)) console.error(e); }
      busy = false; redraw(); const h = document.querySelector('#ev-result h2'); if (h) { h.scrollIntoView({ block: 'center' }); h.focus({ preventScroll: true }); }
    };
    document.addEventListener('change', (ev) => { if (ev.target.id === 'ev-file' && ev.target.files[0]) { const f = ev.target.files[0]; run(() => open(f, APPLICATION.blocks)); } });
    document.addEventListener('click', (ev) => { const k = ev.target.closest('[data-ev]')?.dataset.ev; if (k === 'mine') run(async () => fromBlocks(mine())); else if (k === 'print') print(); else if (k === 'clear') { last = null; error = ''; redraw(); } });
  }
  return { open, judge, fromBlocks, rework, page, wire, forget: () => { last = null; error = ''; }, Bad };
})();
if (typeof module !== 'undefined') module.exports = EVALUATE;
