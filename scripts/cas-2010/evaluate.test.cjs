const t = require('node:test'), a = require('node:assert/strict'), fs = require('node:fs'), zlib = require('node:zlib'), path = require('node:path');
// The site's files are plain browser scripts, so they are read as text here.
const src = (f) => fs.readFileSync(path.join(__dirname, '../../public/cas-2010', f), 'utf8');
const box = { exports: {} }; new Function('module', src('rules.js'))(box); const R = box.exports;
const APP = new Function('RULES', 'window', src('application.js') + '\nreturn typeof APPLICATION !== "undefined" ? APPLICATION : window.APPLICATION;')(R, {});
const eb = { exports: {} }; new Function('module', 'RULES', src('evaluate.js'))(eb, R); const V = eb.exports;

const YEARS = ['2018-19', '2019-20', '2020-21', '2021-22', '2022-23'], TEN = Array.from({ length: 10 }, (_, i) => `${2018 + i}-${19 + i}`), fill = (y, ys = YEARS) => Object.fromEntries(ys.map((k) => [k, { ...y }]));
const P = { stage: '2-3', name: 'Test Teacher', degree: 'phd', faculty: 'sci', rules: 'am2016', lastPromotion: '2018-07-01', eligible: '2023-07-01', dob: '1980-01-01', appointed: '2012-01-01', address: 'x', mobile: '1', email: 'a@b.c', specialisation: 'x', signDate: '2027-01-01', signPlace: 'x', quals: [{ exam: 'Ph.D.', board: 'x' }], enclosures: 'Orders' };
const good = { h_teach: 525, h_exam: 200, h_innov: 100, h_cocurr: 150, h_admin: 150, h_profdev: 150 };
const E = (id, o) => ({ id, authors: 1, role: 'sole', proof: { name: 'p.pdf' }, ...o });
const paper = (id, o) => E(id, { type: 'paper', kind: 'ref', title: 'Paper ' + id, venue: 'J', date: '2020-05-05', ...o });
const fdp = E('c', { type: 'course', kind: 'fdp', length: 'two', title: 'Long FDP', from: '2019-01-01', to: '2019-01-14' });
const doc = (p, y, e) => V.fromBlocks(APP.blocks({ ...P, ...p }, y, e)), judge = (p, y, e) => V.judge(doc(p, y, e));
const set = (d, find, col, value) => { for (const b of d) for (const r of b.rows || []) if (r.some((c) => c === find)) r[col] = value; return d; };

t('a sound application passes and agrees with the counter', () => {
  const es = [paper('1', { impact: 3 }), paper('2', { impact: 3 }), fdp], v = judge({}, fill(good), es), r = R.evaluate({ ...P }, fill(good), es);
  a.equal(v.verdict.k, 'yes'); a.equal(v.three, r.research.total); a.equal(v.rows[1].got, R.show(r.yearly.serviceSum)); a.deepEqual(v.fix, []);
});
t('every rule set and level agrees with the counter', () => {
  for (const stage of Object.keys(R.STAGES)) for (const rules of ['', 'am2016']) for (const relax of ['', 'yes']) {
    const last = '2018-07-01', p = { ...P, stage, rules, relax, lastPromotion: last, eligible: '' }, y = fill({ ...good, assigned: 100, taught: 90, prep: 15, innov: 10, exam: 20, cocurr: 15, admin: 10, profdev: 5 }, TEN);
    const es = [paper('1', { impact: 6, authors: 3, role: 'first' }), paper('2', { kind: 'nonref' }), fdp, E('b', { type: 'book', kind: 'book', level: 'nat', title: 'B', date: '2020-01-01' }), E('t', { type: 'talk', level: 'intl', title: 'T', date: '2020-02-02' }), E('i', { type: 'invited', level: 'intl', title: 'I', date: '2020-02-03' }), E('m', { type: 'elearn', modules: 3, title: 'M', date: '2020-02-04' }), E('i2', { type: 'invited', level: 'nat', title: 'I2', date: '2020-02-05' }), E('w', { type: 'award', level: 'nat', title: 'W', date: '2020-02-06' }), E('j', { type: 'project', amount: 12, title: 'G', from: '2019-01-01', to: '2020-01-01' }), E('k', { type: 'consult', amount: 60, title: 'K', from: '2019-01-01', to: '2020-01-01' })];
    const v = V.judge(V.fromBlocks(APP.blocks(p, y, es))), r = R.evaluate(p, y, es);
    a.ok(Math.abs(v.three - r.research.total) < .3, `${stage} ${rules} ${relax}: ${v.three} and ${r.research.total}`); a.equal(v.fix.filter((x) => x.where === 'Research' || x.where === 'Teaching by year').length, 0, `${stage} ${rules}`);
  }
});
t('short, blank and tampered forms do not pass', () => {
  a.equal(judge({}, fill(good), [paper('1'), fdp]).verdict.k, 'no');
  a.equal(judge({}, {}, [paper('1', { impact: 3 }), paper('2', { impact: 3 }), fdp]).verdict.k, 'no');
  a.equal(judge({}, fill(good), [paper('1', { impact: 3 }), paper('2', { impact: 3 })]).verdict.k, 'no');           // no course
  a.equal(judge({ eligible: '2025-01-02' }, fill(good), [paper('1', { impact: 3 }), paper('2', { impact: 3 }), fdp]).verdict.k, 'no');
  const some = fill(good); delete some['2021-22']; a.equal(judge({}, some, [paper('1', { impact: 3 }), paper('2', { impact: 3 }), fdp]).verdict.k, 'maybe');
  const v = V.judge(set(doc({}, fill(good), [paper('1'), fdp]), 'Paper 1', 4, '50')); a.equal(v.three, 25); a.equal(v.items[0].level, 'fix');
  const late = V.judge(set(doc({}, fill(good), [paper('1', { impact: 3 }), paper('2', { impact: 3 }), fdp]), 'Paper 1', 2, '05-05-2024')); a.equal(late.items[0].ok, 0); a.equal(late.verdict.k, 'no');
});
t('the same work twice counts once, and a later year in a title is questioned', () => {
  const v = judge({}, fill(good), [paper('1', { impact: 3, title: 'One' }), paper('2', { impact: 3, title: 'one.' }), fdp]); a.equal(v.three, 40); a.ok(v.fix.length);
  a.ok(judge({}, fill(good), [paper('1', { title: 'Trends up to 2025' })]).items[0].notes.some((n) => n.includes('2025')));
});
t('the relaxation is reported with its other readings', () => {
  const v = judge({ relax: 'yes' }, fill({ h_admin: 150, h_cocurr: 150 }), [paper('1'), fdp]); a.equal(v.verdict.k, 'yes'); a.match(v.verdict.t, /University confirms/); a.equal(v.others[0][2], false);
});

function zip(name, text) {   // one-file zip, enough to stand in for a .docx
  const n = Buffer.from(name), d = zlib.deflateRawSync(Buffer.from(text)), h = Buffer.alloc(30), c = Buffer.alloc(46), e = Buffer.alloc(22);
  h.writeUInt32LE(0x04034b50, 0); h.writeUInt16LE(8, 8); h.writeUInt16LE(n.length, 26);
  c.writeUInt32LE(0x02014b50, 0); c.writeUInt16LE(8, 10); c.writeUInt32LE(d.length, 20); c.writeUInt16LE(n.length, 28);
  e.writeUInt32LE(0x06054b50, 0); e.writeUInt16LE(1, 10); e.writeUInt32LE(30 + n.length + d.length, 16);
  return Buffer.concat([h, n, d, c, n, e]);
}
t('files are read, and wrong ones get a plain message', async () => {
  const x = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;'), par = (s) => `<w:p><w:r><w:t xml:space="preserve">${x(s.slice(0, 5))}</w:t></w:r><w:r><w:t xml:space="preserve">${x(s.slice(5))}</w:t></w:r></w:p>`;
  const blocks = doc({ name: 'A & B <c>' }, fill(good), [paper('1', { impact: 3 }), paper('2', { impact: 3 }), fdp]);
  const xml = blocks.map((b) => (b.rows ? `<w:tbl>${b.rows.map((r) => `<w:tr>${r.map((c) => `<w:tc>${par(c)}</w:tc>`).join('')}</w:tr>`).join('')}</w:tbl>` : par(b.t))).join('');
  const v = V.judge(await V.open(new File([zip('word/document.xml', xml)], 'a.docx'))); a.equal(v.verdict.k, 'yes'); a.equal(v.name, 'A & B <C>');
  const copy = JSON.stringify({ profile: P, years: fill(good), entries: { 1: paper('1', { impact: 3 }), 2: paper('2', { impact: 3 }), c: fdp } }); a.equal(V.judge(await V.open(new File([copy], 'a.json'), APP.blocks)).verdict.k, 'yes');
  for (const [bytes, re] of [['%PDF-1.7', /PDF/], [new Uint8Array([0xd0, 0xcf, 0x11, 0xe0]), /old \.doc/], ['hello', /Word file/], ['{"a":1}', /not a copy/], [new Uint8Array([0x50, 0x4b, 3, 4]), /damaged/], [zip('x.txt', 'a'), /not a Word/]]) await a.rejects(V.open(new File([bytes], 'f'), APP.blocks), (e) => e instanceof V.Bad && re.test(e.message));
  a.throws(() => V.judge([{ t: 'Something else' }]), V.Bad);
});
t('2016 amendment: one year below the teaching minimum is short, even if the average is enough', () => {
  const y = fill(good); y['2020-21'] = { ...good, h_teach: 100 }; const v = judge({}, y, [paper('1', { impact: 3 }), paper('2', { impact: 3 }), fdp]);
  a.equal(v.verdict.k, 'no'); a.equal(v.rows[0].ok, false); a.ok(v.fix.some((x) => x.t.includes('2020-21')));
});
