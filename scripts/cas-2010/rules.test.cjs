const t = require('node:test'), a = require('node:assert/strict'), box = { exports: {} };
// rules.js is a plain browser script, so it is read as text here.
new Function('module', require('node:fs').readFileSync(require('node:path').join(__dirname, '../../public/cas-2010/rules.js'), 'utf8'))(box);
const R = box.exports;
const P = (e, f) => R.points(e, f).pts, paper = (o) => P({ type: 'paper', kind: 'ref', role: 'sole', authors: 1, ...o });
t('papers', () => {
  a.equal(paper({}), 15); a.equal(paper({ indexed: true }), 20); a.equal(paper({ impact: 1 }), 25); a.equal(paper({ impact: 2 }), 30);
  a.equal(paper({ impact: '5.4', indexed: true }), 40); a.equal(paper({ impact: .8, indexed: true }), 20);
  a.equal(paper({ kind: 'proc', impact: 6, indexed: true }), 10); a.equal(paper({ kind: 'nonref' }), 10);
});
t('author shares add up to the whole', () => {
  a.equal(paper({ authors: 4, role: 'first' }), 4.5); a.equal(paper({ authors: 4, role: 'co' }), 3); a.equal(paper({ authors: 3, role: 'both' }), 9);
  for (const n of [3, 4, 7]) { a.ok(Math.abs(.6 + (n - 2) * R.share({ authors: n, role: 'co' }) - 1) < 1e-9); a.ok(Math.abs(.6 + (n - 1) * R.share({ authors: n, role: 'co1' }) - 1) < 1e-9); }
  a.equal(paper({ authors: 3, role: 'sole' }), 0);
});
t('books, projects, others', () => {
  a.equal(P({ type: 'book', kind: 'book', level: 'intl', authors: 1 }), 50); a.equal(P({ type: 'book', kind: 'chapter', level: 'nat', authors: 1 }), 5);
  const g = (amount, f, accepted) => P({ type: 'project', amount, accepted }, f);
  a.deepEqual([31, 30, 5, .5].map((x) => g(x)), [20, 15, 10, 0]); a.deepEqual([6, 5, 3, 2, .25].map((x) => g(x, 'arts')), [20, 15, 15, 10, 0]);
  a.equal(g(10, '', true), 35); a.equal(g(2, '', true), 20);
  a.equal(P({ type: 'consult', amount: 25 }), 20); a.equal(P({ type: 'consult', amount: 5 }, 'arts'), 20);
  a.equal(P({ type: 'talk', level: 'nat' }), 7.5); a.equal(P({ type: 'talk', level: 'intl', inproc: true }), 0); a.equal(P({ type: 'guidance', kind: 'thesis' }), 7);
});
t('years', () => {
  a.deepEqual(R.academicYears('2018-08-10', '2022-08-10'), ['2018-19', '2019-20', '2020-21', '2021-22']);
  a.equal(R.academicYears('2019-01-05', '2023-01-05').length, 4); a.equal(R.academicYears('2019-01-01', '2023-01-01').length, 4);
  a.equal(R.addYears('2020-02-29', 5), '2025-03-01');
  const y = R.yearScore({ assigned: 100, taught: 90, prep: 99, exam: 25, cocurr: 10 }); a.equal(y.one, 90); a.equal(y.two, 10); a.equal(y.both, 100);
});
const prof = { stage: '1-2', degree: 'phd', appointed: '2018-08-10' };
const full = { assigned: 100, taught: 100, prep: 20, innov: 10, cocurr: 10, admin: 10 };
t('a complete case passes, and each gap is caught', () => {
  const years = Object.fromEntries(['2018-19', '2019-20', '2020-21', '2021-22'].map((y) => [y, full]));
  const es = [
    { id: 1, type: 'course', kind: 'orient', length: 'two', from: '2019-01-01', to: '2019-01-21' }, { id: 2, type: 'course', kind: 'refresh', length: 'two', from: '2020-01-01', to: '2020-01-21' },
    { id: 3, type: 'paper', title: 'x', kind: 'ref', authors: 1, role: 'sole', date: '2021-02-01', indexed: true }];
  let r = R.evaluate(prof, years, es);
  a.equal(r.research.total, 40); a.equal(r.met, r.checks.length); a.equal(r.to, '2022-08-10');
  r = R.evaluate(prof, years, es.map((e) => e.id === 3 ? { ...e, date: '2023-01-01' } : e)); a.equal(r.research.total, 20); a.equal(r.items[3].inside, false);
  const { '2021-22': _, ...part } = years; r = R.evaluate(prof, part, es); a.equal(r.checks.find((c) => c.id === 'both').ok, null);
  r = R.evaluate({ ...prof, appointed: '2021-08-10' }, {}, []); a.equal(r.checks[0].ok, false);
});
t('courses stop at 30, 2013 caps, rounding down', () => {
  const c = [1, 2, 3].map((id) => ({ id, type: 'course', kind: 'fdp', length: 'two', from: '2020-01-01', to: '2020-01-20' }));
  const r = R.evaluate(prof, {}, c); a.equal(r.research.total, 30); a.equal(r.research.courseLost, 30); a.equal(r.research.capped, 4.5);
  a.equal(R.show(99.96), '99.9'); a.equal(R.show(100), '100'); a.equal(R.show(7.5), '7.5'); a.equal(R.show(8.2), '8.2');
});
t('empty profile does not crash', () => { const r = R.evaluate(); a.equal(r.checks.length, 0); for (const s in R.STAGES) R.evaluate({ stage: s }, {}, []); });
t('semester entries feed the year', () => {
  const c = (date, assigned, taught) => ({ id: date, type: 'class', date, assigned, taught });
  const r = R.evaluate(prof, { '2018-19': { assigned: 1, taught: 1, prep: 5 } }, [c('2018-08-15', 60, 60), c('2019-01-05', 40, 30)]);
  a.equal(r.per['2018-19'].row.lectures, 45); a.equal(r.per['2018-19'].one, 50);
});

t('2016 amendment: points', () => {
  const Q = (e, f) => R.points(e, f, true).pts, pp = (o) => Q({ type: 'paper', kind: 'ref', role: 'sole', authors: 1, ...o });
  a.deepEqual([undefined, .5, 1, 2, 5, 10, 11].map((impact) => pp({ impact })), [25, 30, 35, 40, 45, 45, 50]);
  a.equal(pp({ kind: 'nonref' }), 10); a.equal(pp({ kind: 'proc' }), 0); a.equal(pp({ kind: 'proc', level: 'intl', authors: 5, role: 'both' }), 7); a.equal(pp({ kind: 'nonref', authors: 4, role: 'first' }), 3.5);
  for (const n of [3, 5]) a.ok(Math.abs(.7 + (n - 2) * R.share({ authors: n, role: 'co' }, true) - 1) < 1e-9);
  a.equal(Q({ type: 'elearn', modules: '4' }), 40); a.equal(P({ type: 'elearn', modules: '4' }), 0);
  a.equal(Q({ type: 'course', kind: 'fdp', length: 'two' }), 0); a.deepEqual([31, 30, 5, 1].map((amount) => Q({ type: 'project', amount })), [20, 15, 10, 0]);
  a.equal(Q({ type: 'guidance', kind: 'phd' }), 15); a.equal(Q({ type: 'consult', amount: 25 }), 20); a.equal(Q({ type: 'admin' }), 0);
});
t('2016 amendment: a full case, hours and the lecture cap', () => {
  const p = { stage: '2-3', degree: 'mphil', lastPromotion: '2018-03-01', rules: 'am2016' }, ys = ['2018-19', '2019-20', '2020-21', '2021-22', '2022-23'];
  const y = Object.fromEntries(ys.map((k) => [k, { h_teach: 525, h_exam: 100, h_admin: 150 }]));
  const es = [{ id: 1, type: 'elearn', title: 'x', modules: 5, date: '2020-04-28' }, { id: 2, type: 'course', kind: 'fdp', length: 'two', from: '2020-01-01', to: '2020-01-20' }];
  let r = R.evaluate(p, y, es); a.equal(r.yearly.teaching, 80); a.equal(r.yearly.serviceSum, 75); a.equal(r.research.total, 50); a.equal(r.met, r.checks.length);
  r = R.evaluate(p, y, [...es, ...[3, 4, 5].map((id) => ({ id, type: 'invited', level: 'intl', date: '2020-05-01' }))]); a.equal(r.research.total, 60); a.equal(r.research.talkLost, 11);
  r = R.evaluate(p, {}, es); a.equal(r.checks.find((c) => c.id === 'svc').ok, null);
  r = R.evaluate({ ...p, rules: 'go38' }, y, es); a.equal(r.research.total, 20); a.equal(r.research.target, 100); a.equal(r.am, false);
});
t('2016 amendment, Table II(A): minimums for every level', () => {
  const M = { '1-2': [80, 50, 20, 90], '2-3': [80, 50, 50, 120], '3-4': [75, 50, 75, 150], '4-5': [70, 50, 100, 180], '5-6': [70, 100, 400, 600] };
  for (const k in M) { a.deepEqual([R.AM[k].teaching, R.AM[k].service, R.AM[k].research, R.AM[k].both], M[k]); a.equal(R.evaluate({ stage: k, rules: 'am2016' }).am, true); }
});
t('2016 amendment, Table I: maximums and divisors by post', () => {
  const T = { '2-3': [[70, 7.5], [20, 10], [10, 10]], '4-5': [[60, 7.75], [20, 10], [15, 10]], '5-6': [[60, 7.75], [10, 10], [20, 10]] };
  for (const k in T) { const w = R.hourRows(k); a.deepEqual(w.slice(0, 3).map((x) => [x.max, x.per]), T[k]); a.deepEqual(w.slice(3).map((x) => [x.max, x.per]), Array(3).fill([15, 10])); }
});
t('2016 amendment, Table I: awards, policy documents, and awards outside the 20% limit', () => {
  const Q = (e) => R.points(e, 'sci', true).pts;
  a.deepEqual(['intl', 'nat', 'state', 'other'].map((level) => Q({ type: 'award', level })), [15, 10, 5, 0]); a.equal(R.points({ type: 'award', level: 'intl' }).pts, 0);
  a.deepEqual(['intl', 'nat', 'state', 'local'].map((level) => Q({ type: 'outcome', level })), [30, 20, 10, 5]); a.equal(R.points({ type: 'outcome', level: 'state' }).pts, 0);
  const p = { stage: '2-3', lastPromotion: '2018-03-01', rules: 'am2016' }, d = '2020-05-01', r = R.evaluate(p, {}, [{ id: 1, type: 'award', level: 'intl', date: d }, { id: 2, type: 'invited', level: 'intl', date: d }, { id: 3, type: 'invited', level: 'intl', date: d }]);
  a.equal(r.research.groups.E, 25); a.equal(r.research.talkLost, 4);
});
t('2016 amendment: the teaching minimum is for each year', () => {
  const p = { stage: '2-3', lastPromotion: '2018-07-01', rules: 'am2016' }, full = { h_teach: 525, h_exam: 200, h_innov: 100 }, ys = ['2018-19', '2019-20', '2020-21', '2021-22', '2022-23'];
  const y = Object.fromEntries(ys.map((k) => [k, full])), ok = (v) => R.evaluate(p, v, []).checks.find((c) => c.id === 'teaching').ok;
  a.equal(ok(y), true); a.equal(ok({ ...y, '2020-21': { h_teach: 300 } }), false); a.equal(ok({ '2018-19': full }), null);
});
t('the same lessons entered twice count once', () => {
  const p = { stage: '2-3', degree: 'mphil', lastPromotion: '2018-03-01', rules: 'am2016' }, u = 'https://www.youtube.com/@x';
  const es = [{ id: 1, type: 'elearn', title: 'a', modules: 4, date: '2020-04-28', venue: u }, { id: 2, type: 'elearn', title: 'b', modules: 10, date: '2022-04-29', venue: u + '/videos' }, { id: 3, type: 'elearn', title: 'c', modules: 1, date: '2021-01-01', venue: 'https://moodle.example/c' }];
  const r = R.evaluate(p, {}, es); a.equal(r.research.total, 50); a.equal(r.items[2].counted, 0);
});
t('study leave is projected separately and never changes the claimed scores', () => {
  const p = { stage: '2-3', degree: 'mphil', lastPromotion: '2018-03-01', rules: 'am2016' }, y = { '2018-19': { h_teach: 200, h_admin: 150, h_profdev: 150 }, '2019-20': { h_teach: 200, h_admin: 150, h_profdev: 150 } };
  const b = R.evaluate(p, y, []), r = R.evaluate({ ...p, leaveFrom: '2020-10-01', leaveTo: '2023-09-30' }, y, []);
  a.equal(b.leave, null); a.deepEqual(r.yearly, b.yearly); a.equal(r.met, b.met);
  a.ok(Math.abs(r.leave.worked - 2.2) < .1); a.ok(r.leave.twoSum > b.yearly.serviceSum); a.ok(r.leave.one > 0);
});
t('work after leave began counts as time worked in the projection', () => {
  const p = { stage: '2-3', degree: 'mphil', lastPromotion: '2018-03-01', rules: 'am2016', leaveFrom: '2020-10-01', leaveTo: '2023-09-30' }, y = { '2018-19': { h_admin: 150 }, '2020-21': { h_admin: 30 } };
  const a1 = R.evaluate(p, y, []).leave, b1 = R.evaluate({ ...p, leaveWorked: '2021-03-31' }, y, []).leave;
  a.ok(b1.worked > a1.worked); a.ok(b1.twoSum < a1.twoSum);
});
t('G.O.14 relaxation asks only for Categories II and III together', () => {
  const p = { stage: '2-3', degree: 'mphil', lastPromotion: '2018-03-01', rules: 'am2016' }, y = { '2018-19': { h_admin: 150, h_profdev: 150 }, '2019-20': { h_admin: 150, h_profdev: 150 } }, e = [{ id: 'v', type: 'elearn', title: 'V', modules: 4, date: '2020-04-28' }];
  const off = R.evaluate(p, y, e), on = R.evaluate({ ...p, relax: 'yes' }, y, e), has = (r, id) => r.checks.find((c) => c.id === id);
  a.equal(off.min.both, 120); a.ok(has(off, 'teaching')); a.equal(on.min.both, 100); a.equal(has(on, 'both').ok, true);
  a.ok(!has(on, 'teaching') && !has(on, 'research') && !has(on, 'svc')); a.equal(R.evaluate({ ...p, relax: 'yes', rules: 'go38' }, y, e).relax, false);
});
