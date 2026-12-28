'use strict';   // keeps the functions below off the window object, so none can replace a browser command
{
const R = RULES, $ = (id) => document.getElementById(id), view = $('view'), dlg = $('dlg');
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const S = { profile: {}, years: {}, entries: {} };          // entries and years are keyed by document id
let ready = false, local = false, db = null, user = null;
let draft = null, r = R.evaluate();             // draft = the entry open in the dialog
const list = () => Object.values(S.entries);

/* ---------- saving ---------- */
const pending = new Map();                                   // path -> newest unsaved value (null = delete)
let writing = false, saveNote = '', typing = null;        // typing = an edit waiting for a pause before it is saved
const LS = 'cas-2010';
function put(col, id, value) {
  if (col === 'cas') S.profile = value; else if (value) S[col][id] = value; else delete S[col][id];
  if (local) { try { localStorage.setItem(LS, JSON.stringify(S)); note('Saved in this browser'); } catch { note('This browser could not save'); } }
  else { pending.set(`${col}/${id}`, value); flush(); }
  refresh();
}
async function flush() {
  if (writing) return; writing = true; note('Saving…');
  while (pending.size) {
    const [path, v] = pending.entries().next().value;
    try { v ? await db.doc(path).set(v) : await db.doc(path).delete(); if (pending.get(path) === v) pending.delete(path); }
    catch (e) {
      if (e?.code === 'unavailable' || e?.code === 'resource_exhausted') { note('Not saved yet. Trying again…'); await new Promise((k) => setTimeout(k, 4000)); continue; }
      writing = false; note('Could not save. Keep this page open and reload it once you are online.'); toast('Your last change could not be saved.', 'Try again', flush); return;
    }
  }
  writing = false; note('All changes saved');
}
const note = (t) => { saveNote = t; const el = $('saved'); if (el) el.textContent = t; };
addEventListener('beforeunload', (e) => { if (pending.size) e.preventDefault(); });

const stored = () => { try { const o = JSON.parse(localStorage.getItem(LS) || '{}'); return o && (o.entries || o.profile) ? o : null; } catch { return null; } };
const isBlank = (o) => !Object.keys(o.profile || {}).length && !Object.keys(o.entries || {}).length && !Object.keys(o.years || {}).length;

function connect() {
  if (!CLOUD.on) { local = true; Object.assign(S, stored() || {}); reveal(); return; }
  CLOUD.start((u) => {
    if (user && u?.uid !== user.uid) { pending.clear(); location.reload(); return; }   // signed out, or another person signed in
    if (u && !user) { user = u; gated = false; view.innerHTML = '<p>Opening your record…</p>'; follow(CLOUD.record(u.uid)); } else if (!u) { gated = true; draw(); }
  }).catch(() => { view.innerHTML = '<p>The sign-in service could not be reached. Check your internet connection and reload the page.</p>'; });
}
function follow(record) {
  db = record;
  const slow = setTimeout(() => { if (!ready) view.innerHTML = '<p>Still opening your saved record. Nothing is lost. Check your internet connection if this does not clear.</p>'; }, 10000);
  const got = new Set();
  const arrive = (key, snap, take) => {
    take(); if (!snap.metadata.fromCache) got.add(key);
    if (got.size === 3 && !ready) { clearTimeout(slow); reveal(); } else if (ready) { refresh(); if (!view.contains(document.activeElement) || document.activeElement.matches('button,summary')) draw(); }
  };
  const fail = () => { clearTimeout(slow); if (!ready) view.innerHTML = '<p>Your saved record could not be opened. Reload the page to try again.</p>'; else note('Lost the connection. Reload before making more changes.'); };
  db.doc('cas/profile').onSnapshot((s) => arrive('p', s, () => { if (!pending.has('cas/profile') && typing?.key !== 'p') S.profile = { ...(s.data() || {}) }; }), fail);
  for (const col of ['years', 'entries']) db.collection(col).onSnapshot((s) => arrive(col, s, () => {
    const next = Object.fromEntries(s.docs.filter((d) => pending.get(`${col}/${d.id}`) !== null).map((d) => [d.id, col === 'entries' ? { ...d.data(), id: d.id } : { ...d.data() }]));
    for (const [path, v] of pending) { const [c2, id] = path.split('/'); if (c2 === col && v) next[id] = v; }
    if (col === 'years' && typing && typing.key !== 'p') next[typing.key] = S.years[typing.key];   // still being typed
    S[col] = next;
  }), fail);
}

/* ---------- signing in ---------- */
let gated = false;
function guest() { view.innerHTML = `<div><p>You can use this page without signing in.</p><div><button class="go" type="button" id="g-back">Go to sign in</button></div></div>${here() === 'evaluate' ? EVALUATE.page(false) : INFO.page()}`; $('g-back').onclick = () => { location.hash = ''; }; }
const CAMPUS = { ongole: 'Ongole', 'rk-valley': 'RK Valley', nuzvid: 'Nuzvid', srikakulam: 'Srikakulam' };
function scene() {   // the photo behind the title follows the campus chosen in the form
  const k = Object.keys(CAMPUS).find((c) => S.profile.campus === 'RGUKT ' + CAMPUS[c]) || 'ongole';
  if (!$('photo').src.endsWith(`img/${k}.jpg`)) $('photo').src = `img/${k}.jpg`;
  $('place').textContent = `${CAMPUS[k]} campus`;
}
function gate() {
  view.innerHTML = `<div class="gate"><section><h2>Sign in to your form</h2><p>Your work is saved as you type. Sign in again from any computer to continue.</p>
    ${CLOUD.google ? '<button type="button" class="go" id="g-google">Continue with Google</button><p class="small">Or use an e-mail and password:</p>' : ''}
    <form id="gate" style="display:grid;gap:14px"><label>E-mail<input id="g-mail" type="email" autocomplete="email" required></label>
    <label>Password<input id="g-pass" type="password" autocomplete="current-password" minlength="8" required><small>At least 8 characters. Do not reuse your mail password.</small></label>
    <div class="row"><button name="do" value="in">Sign in</button><button name="do" value="up">Create my account</button></div></form>
    <div><button type="button" class="plain" id="g-reset">I forgot my password</button></div><p id="g-say" role="alert"></p>
    <p class="small">Made by an RGUKT faculty member, not an official University website. Other users cannot open your record. The person who runs this site's database could technically see what is saved in it.</p></section>
    <section><h2>For teaching staff of all four campuses</h2>
    <ul><li>Fill the University's CAS form once, item by item.</li><li>See your points at the top as you add each paper, course and duty.</li><li>Get the finished application as a Word or PDF file, ready to sign.</li></ul>
    <div class="row"><button type="button" id="g-info">Read the rules and marks</button><button type="button" id="g-eval">Check a finished form</button></div>
    <div class="campuses">${Object.entries(CAMPUS).map(([k, n]) => `<figure><img src="img/${k}.jpg" alt="Main building, RGUKT ${n}" loading="lazy"><figcaption>${n}</figcaption></figure>`).join('')}</div></section></div>`;
  $('g-info').onclick = () => { location.hash = 'info'; }; $('g-eval').onclick = () => { location.hash = 'evaluate'; };
  const tell = (t) => { const el = $('g-say'); if (el) el.textContent = t; };
  const run = async (fn, done) => { tell('Please wait…'); try { await fn(); tell(done || ''); } catch (e) { tell(CLOUD.say(e)); } };
  if (CLOUD.google) $('g-google').onclick = () => run(CLOUD.withGoogle);
  $('gate').onsubmit = (ev) => { ev.preventDefault(); const m = $('g-mail').value.trim(), p = $('g-pass').value; run(() => (ev.submitter?.value === 'up' ? CLOUD.signUp(m, p) : CLOUD.signIn(m, p))); };
  $('g-reset').onclick = () => { const m = $('g-mail').value.trim(); if (!m) { tell('Type your e-mail first.'); $('g-mail').focus(); return; } run(() => CLOUD.reset(m), 'If this e-mail has an account, a link to set a new password is on its way. Check the spam folder too.'); };
}
async function leave() {
  settle(); flush();
  for (let n = 0; n < 50 && (pending.size || writing); n++) await new Promise((k) => setTimeout(k, 100));
  if (pending.size || writing) { toast('Some changes are not saved yet. Check your internet, then sign out.'); return; }
  try { await CLOUD.signOut(); } catch { toast('Could not sign out. Please try again.'); }
}

/* ---------- a copy of the record as a file ---------- */
function saveFile(blob, filename) { const a = Object.assign(document.createElement('a'), { href: URL.createObjectURL(blob), download: filename }); a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 2e4); }
const isObj = (o) => !!o && typeof o === 'object' && !Array.isArray(o);
function bringIn(o) {
  if (!isObj(o) || !isObj(o.profile ?? {}) || !isObj(o.years ?? {}) || !isObj(o.entries ?? {})) return false;
  const years = Object.entries(o.years ?? {}).filter(([y, v]) => /^\d{4}-\d\d$/.test(y) && isObj(v));
  const entries = Object.values(o.entries ?? {}).filter((e) => isObj(e) && Object.hasOwn(R.TYPES, e.type) && /^[\w-]{1,80}$/.test(e.id));
  if (!Object.keys(o.profile ?? {}).length && !years.length && !entries.length) return false;
  if (Object.keys(o.profile ?? {}).length) put('cas', 'profile', o.profile);
  years.forEach(([y, v]) => put('years', y, v)); entries.forEach((e) => put('entries', e.id, e));
  return true;
}
$('restore').addEventListener('change', async (ev) => {
  const f = ev.target.files[0]; ev.target.value = ''; if (!f) return;
  let o = null; try { o = JSON.parse(await f.text()); } catch {}
  if (!isBlank(S) && !confirm('Entries in the file will replace the matching ones in your form. Continue?')) return;
  toast(bringIn(o) ? 'Your saved copy has been loaded.' : 'This file is not a saved copy from this page.'); draw();
});

/* ---------- counters ---------- */
const more = (have, need) => R.show(Math.ceil((need - have) * 10 - 1e-6) / 10);
function refresh() {
  r = R.evaluate(S.profile, S.years, list());
  const days = Math.ceil((Date.parse(R.DEADLINE) - Date.now()) / 864e5);
  $('facts').innerHTML = [['Going for', r.st ? r.st.short : 'Not chosen'], [S.profile.lastPromotion || !r.from ? 'Last promotion' : 'Appointed, not promoted yet', R.fmt(r.from) || 'Not entered'], ['Eligible from', R.fmt(r.to) || 'Not known yet'], ['Last date to apply', days > 0 ? `13-01-2027 (${days} day${days === 1 ? '' : 's'})` : '13-01-2027 (passed)']]
    .map(([a, b]) => `<div><dt>${a}</dt><dd>${esc(b)}</dd></div>`).join('');
  scene();
  $('sub').textContent = r.am ? 'UGC Regulations 2010, with the 4th Amendment of 2016' : 'UGC Regulations 2010, as ordered in G.O.Ms.No.38';
  const T = r.research.target, y = r.yearly, yG = r.am ? y.lowest : y.both, yN = r.am ? r.min.teaching : 100;
  const c = (go, have, of, lab, frac) => `<button data-go="${go}"><span class="fig">${have}<span> / ${of}</span></span><span class="lab">${lab}</span><div class="bar"><i style="width:${Math.min(100, Math.max(0, frac * 100)) || 0}%"></i></div></button>`;
  const both = r.am ? y.serviceSum + r.research.total : 0;
  $('count').innerHTML = (r.relax
    ? c('overview', R.show(both), r.min.both, both >= r.min.both ? 'Duties and research together: enough' : `Duties and research together: ${more(both, r.min.both)} more`, both / r.min.both)
    : c('research', R.show(r.research.total), T || '?', !T ? 'Research points' : r.research.total >= T ? 'Research points: enough' : `Research points: ${more(r.research.total, T)} more`, r.research.total / T) +
    c('yearly', R.show(yG), yN, !y.started ? (r.am ? 'Teaching a year' : 'Teaching and service a year') : `${r.am ? 'Teaching, lowest year' : 'Teaching a year'}${y.complete ? '' : `, ${y.started} of ${y.total} years in`}${yG >= yN ? (y.complete ? ': enough' : ': enough so far') : `: ${more(yG, yN)} more`}`, yG / yN)) +
    c('overview', r.met, r.checks.length || '?', 'Conditions met', r.met / r.checks.length);
}

/* ---------- views ---------- */
const VIEWS = { overview, details, yearly, research, apply, evaluate: () => EVALUATE.page(!isBlank(S)), info: () => INFO.page(S.profile.stage) };
const here = () => (VIEWS[location.hash.slice(1)] ? location.hash.slice(1) : 'overview');
function draw() {
  if (!ready) { if (gated) (['info', 'evaluate'].includes(here()) ? guest : gate)(); return; }
  const v = here(), openD = [...view.querySelectorAll('details[open]')].map((d) => d.id), known = view.dataset.v === v;
  document.querySelectorAll('nav a').forEach((a) => (a.hash === '#' + v ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current')));
  view.innerHTML = VIEWS[v](); view.dataset.v = v;
  if (known) view.querySelectorAll('details').forEach((d) => { d.open = openD.includes(d.id); });
}
function reveal() { ready = true; $('top').hidden = $('facts').hidden = false; $('who').hidden = !user; $('mail').textContent = user?.email || ''; if (!location.hash && !r.st && !S.profile.stage) history.replaceState?.(null, '', '#details'); refresh(); draw(); if (draft) dialog(); }
addEventListener('hashchange', () => {   // a new tab opens at its own heading: the photo stays above it
  draw(); const bar = document.querySelector('nav .wrap'), on = bar.querySelector('[aria-current]');
  if (on) bar.scrollLeft = on.offsetLeft - bar.offsetLeft - 16;
  scrollTo(0, ready ? $('banner').offsetTop + $('banner').offsetHeight : 0);
});
const adder = () => '<div class="row"><button class="go" data-act="pick">Add an entry</button></div>';
const where = () => `<small id="saved">${esc(saveNote || (local ? 'Saved only in this browser' : 'Saved to your account'))}</small>`;

// Everything the University form asks for that is still blank: [title, detail, where to go].
const MUST = ['degree', 'faculty', 'appointed', 'lastPromotion', 'name', 'dob', 'department', 'campus', 'designation', 'caste', 'mobile', 'email', 'address', 'ugYears', 'ugCourses', 'specialisation', 'signPlace', 'signDate'];
const blank = (id) => MUST.includes(id) && !(id === 'lastPromotion' && S.profile.stage === '1-2') && !String(S.profile[id] ?? '').trim();
function gaps() {
  const names = Object.values(PF).flat().filter((f) => blank(f.id)).map((f) => f.label.replace(/ \(.*\)/, '')), out = [];
  if (names.length) out.push([`${names.length} detail${names.length === 1 ? '' : 's'} about you`, names.join(', '), 'details']);
  if (!(S.profile.quals || []).length) out.push(['Your qualifications', 'Each degree with university, month and year, and marks. Item 12 of the form.', 'details']);
  const ys = r.ays.filter((y) => !r.per[y].started);
  if (ys.length) out.push([`Teaching and service for ${ys.length} year${ys.length === 1 ? '' : 's'}`, `${ys.join(', ')}: classes assigned and taken, exam duties, student activities, committees.`, 'yearly']);
  const no = list().filter((e) => !e.proof).length;
  if (no) out.push([`Proof for ${no} entr${no === 1 ? 'y' : 'ies'}`, 'Choose the certificate, order or first page, so it is listed in your enclosures.', 'research']);
  return out;
}
const notices = () => (local ? '<p class="panel">Login is not switched on yet, so your work is saved only in this browser. Use Save a copy, under Get my application, to keep it safe.</p>' : '')
  + (user && isBlank(S) && stored() && !isBlank(stored()) ? '<div class="panel"><strong>Work saved earlier in this browser was found.</strong><p class="small">Bring it in only if it is yours.</p><div class="row"><button class="go" data-act="bring">Bring it into my account</button></div></div>' : '');
function overview() {
  if (!r.st) return `${notices()}<section><h2>Start with three answers</h2><p>Choose your promotion, your highest degree and the date of your last promotion. The page then works out your target and what is missing.</p><div><button class="go" data-go="details">Enter my details</button></div></section>`;
  const left = r.checks.filter((c) => c.ok !== true), done = r.checks.filter((c) => c.ok === true);
  const li = (c) => `<li><div><strong>${esc(c.label)}</strong><br><span class="state ${c.ok === true ? 'yes' : c.ok === false ? 'no' : ''}">${c.ok === true ? 'Met' : c.ok === false ? 'Short' : 'To fill'}</span><small>${esc(c.detail)}</small></div>${c.ok === true ? '<span></span>' : `<button data-go="${c.go}">${c.go.includes(':') ? 'Add' : 'Open'}</button>`}</li>`;
  return `${notices()}<div class="two"><section>
    <h2>${left.length ? `${left.length} condition${left.length === 1 ? '' : 's'} left` : 'Every listed condition is met'}</h2>
    ${left.length ? `<ul class="list">${left.map(li).join('')}</ul>` : '<p>Check your proofs, then get your application. The committee verifies every claim and gives the final score.</p><div><button class="go" data-go="apply">Get my application</button></div>'}
    ${gaps().length ? `<h2>Still blank in your form</h2><ul class="list">${gaps().map(([t, d, go]) => `<li><div><strong>${esc(t)}</strong><br><small>${esc(d)}</small></div><button data-go="${go}">Fill</button></li>`).join('')}</ul>` : ''}
    ${done.length ? `<h3>Already met</h3><ul class="list">${done.map(li).join('')}</ul>` : ''}</section>
    <section><h2>Where your research points come from</h2>${groupBars()}${adder()}
      <h3>Before you rely on this</h3>
      <p class="small">You may choose UGC 2010: the UGC notification of 6 June 2024 allows it for teachers who qualify up to 31-12-2024. Your printed form states this choice.</p>
      <p class="small">G.O.Ms.No.20 (2023) says only papers in journals listed in Scopus, Web of Science or UGC-CARE are counted. Keep proof of the listing with each paper.</p>
      ${r.am ? '<p class="small">G.O.Ms.No.14, clause VII(b), names the 2016 amendment. The University also decides if proceedings papers count as book chapters, and what one e-learning module is.</p>' : ''}
      ${r.relax ? `<h3>Relaxation applied</h3><p class="small">This score uses Table A of G.O.Ms.No.14, which G.O.Ms.No.20, clause 2.4.1.1, tells the committee to apply. Get the University to confirm in writing that it covers you. Without it you need ${R.AM[S.profile.stage].teaching} for teaching, ${R.AM[S.profile.stage].research} for research and ${R.AM[S.profile.stage].both} together.</p>` : ''}
      ${r.leave ? `<h3>If study leave is left out</h3><p class="small">You worked about ${R.show(r.leave.worked)} of the ${r.leave.total} years. Projected from that time: teaching <strong>${R.show(r.leave.one)}</strong> a year, service <strong>${R.show(r.leave.twoSum)}</strong> in the whole period. The UGC notice of 05-09-2018 applies this rule to UGC 2010 scores too. The counters above do not include it.</p>` : ''}
      ${compare()}
      ${r.research.total && !r.am ? `<p class="small">UGC's 2013 amendment limits how much each kind of research can count. G.O.Ms.No.38 does not print those limits. If the committee applies them, your ${R.show(r.research.total)} becomes about <strong>${R.show(r.research.capped)}</strong>${r.research.capped < r.research.target ? `, below the ${r.research.target} you need` : ''}.</p>` : ''}
      ${r.research.target && r.research.total < r.research.target && S.profile.stage !== '1-2' && !r.am ? '<p class="small">If this period alone falls short, the G.O. also allows the research minimum to be met over two stages taken together. This page counts the present period only.</p>' : ''}
      ${r.am && S.profile.stage === '4-5' ? '<p class="small">Table III of the 2016 amendment lets you combine the assessment periods of Stages 2 and 3 to reach the minimum, if required. This page counts the present period only.</p>' : ''}
    </section></div>`;
}
const compare = () => {
  if (!R.AM[S.profile.stage]) return '';
  const o = R.evaluate({ ...S.profile, rules: r.am ? 'go38' : 'am2016' }, S.years, list());
  return `<p class="small">Under ${r.am ? 'G.O.Ms.No.38' : 'the 2016 amendment'} your research would be <strong>${R.show(o.research.total)} of ${o.research.target}</strong>. Change the scoring rules under My details.</p>`;
};
const groupBars = () => { const max = Math.max(r.research.target, ...Object.values(r.research.groups), 1); return `<div class="g">${Object.entries(r.names).map(([g, n]) => `<span>${n}</span><strong>${R.show(r.research.groups[g])}</strong><div class="bar"><i style="width:${100 * r.research.groups[g] / max}%"></i></div>`).join('')}</div>${r.research.courseLost ? `<p class="small">Courses stop at 30 points, so ${R.show(r.research.courseLost)} are not counted.</p>` : ''}${r.research.talkLost ? `<p class="small">Conference papers and lectures stop at ${R.show(r.min.research * .2)} points, so ${R.show(r.research.talkLost)} are not counted.</p>` : ''}`; };

/* details */
const PF = {
  promo: [
    { id: 'stage', label: 'Promotion you are applying for', type: 'select', opts: Object.entries(R.STAGES).map(([k, s]) => [k, `${s.short}: to ${s.toTitle}`]), wide: 1 },
    { id: 'rules', label: 'Scoring rules', type: 'select', def: 'go38', opts: [['go38', 'G.O.Ms.No.38: UGC 2010 as first issued'], ['am2016', 'UGC 2010 with the 4th Amendment, 2016']], wide: 1, when: (p) => !!R.AM[p.stage], help: 'The University decides which applies. Your entries stay the same when you change this.' },
    { id: 'degree', label: 'Highest degree', type: 'select', opts: [['phd', 'Ph.D.'], ['mphil', 'M.Phil., or M.Tech. and similar professional P.G.'], ['none', "Master's degree only"]] },
    { id: 'faculty', label: 'Faculty', type: 'select', opts: [['sci', 'Engineering or sciences'], ['arts', 'Languages, humanities, social sciences or management']], help: 'Changes the project and consultancy limits.' },
    { id: 'appointed', label: 'Date of appointment in the University', type: 'date' },
    { id: 'lastPromotion', label: 'Date of last promotion', type: 'date', help: 'Never promoted? Leave blank. Your appointment date is used.' },
    { id: 'relax', label: 'G.O.Ms.No.14 relaxation, clause VII(b)', type: 'select', def: 'no', opts: [['no', 'Not applied'], ['yes', 'Applied: teaching score exempt']], wide: 1, when: (p) => p.rules === 'am2016' && !!R.RELAX[p.stage], help: 'Choose Applied only if the University agrees in writing. Enclose its letter.' },
    { id: 'leaveFrom', label: 'Study leave began on', type: 'date' }, { id: 'leaveTo', label: 'Study leave ended on', type: 'date', help: 'As in your orders. Used only for a separate projection, never for the scores claimed.' }, { id: 'leaveWorked', label: 'Kept working after leave began, until', type: 'date', help: 'Only if you have proof. That time is then counted as worked in the projection.' },
    { id: 'stage3', label: 'Date you entered Level 12 (AGP 8000)', type: 'date', when: (p) => p.stage === '4-5' },
    { id: 'eligible', label: 'Date of eligibility, only if later than worked out', type: 'date', help: 'Leave blank to use the earliest date.' }],
  you: [{ id: 'name', label: 'Name' }, { id: 'dob', label: 'Date of birth', type: 'date' }, { id: 'department', label: 'Department' }, { id: 'campus', label: 'Campus', type: 'select', opts: ['RGUKT RK Valley', 'RGUKT Nuzvid', 'RGUKT Ongole', 'RGUKT Srikakulam'].map((x) => [x, x]) },
    { id: 'designation', label: 'Present designation and pay with AGP' }, { id: 'caste', label: 'Caste (SC, ST, BC or PH)' }, { id: 'mobile', label: 'Mobile', type: 'tel' }, { id: 'landline', label: 'Land line', type: 'tel' }, { id: 'email', label: 'E-mail', type: 'email' }, { id: 'address', label: 'Address', type: 'area', wide: 1 }],
  exp: [{ id: 'pgYears', label: 'Years teaching P.G. classes' }, { id: 'ugYears', label: 'Years teaching U.G. classes' }, { id: 'pgCourses', label: 'P.G. courses taught', type: 'area' }, { id: 'ugCourses', label: 'U.G. courses taught', type: 'area' }, { id: 'researchYears', label: 'Years of research, without degree study' }, { id: 'specialisation', label: 'Field of specialisation' }, { id: 'literary', label: 'Literary, cultural or sports activities', type: 'area', wide: 1 }],
  sign: [{ id: 'signPlace', label: 'Place' }, { id: 'signDate', label: 'Date of signing', type: 'date' }, { id: 'enclosures', label: 'Other enclosures, one on each line', type: 'area', wide: 1, help: 'Entries with a proof chosen are listed for you. Add orders and certificates here.' }],
};
const ROWS = {
  quals: ['Qualifications', 'Add a qualification', [['exam', 'Examination'], ['board', 'Board or University'], ['year', 'Month and year'], ['marks', '% of marks'], ['division', 'Division'], ['subject', 'Subject']]],
  posts: ['Posts held in RGUKT', 'Add a post', [['designation', 'Designation'], ['department', 'Department'], ['institution', 'Institute'], ['nature', 'Nature of duty'], ['from', 'From', 'date'], ['to', 'To', 'date'], ['pay', 'Pay scale with AGP']]],
  prior: ['Posts held before RGUKT', 'Add an earlier post', [['designation', 'Designation'], ['institution', 'Institution'], ['ratified', 'Ratified by University (Yes or No)'], ['nature', 'Nature of duty'], ['pay', 'Pay band with AGP'], ['from', 'Joined', 'date'], ['to', 'Left', 'date']]],
};
function field(f, v, name, idp) {
  const id = `${idp}-${f.id}`, a = `id="${id}" name="${name}"`, val = v ?? f.def ?? '';
  if (f.type === 'check') return `<label class="tick wide"><input type="checkbox" ${a} ${v ? 'checked' : ''}>${esc(f.label)}</label>`;
  const inner = f.type === 'select' ? `<select ${a}><option value="">Choose</option>${f.opts.map(([k, t]) => `<option value="${esc(k)}" ${k === val ? 'selected' : ''}>${esc(t)}</option>`).join('')}</select>`
    : f.type === 'area' ? `<textarea ${a} rows="3">${esc(val)}</textarea>`
    : `<input ${a} type="${f.type === 'number' ? 'text' : f.type || 'text'}" ${f.type === 'number' ? 'inputmode="decimal"' : ''} value="${esc(val)}">`;
  const mine = idp === 'p', src = mine && S.profile.src?.[f.id];
  return `<label class="${f.wide ? 'wide' : ''}${mine && blank(f.id) ? ' todo' : ''}"><span>${esc(f.label)}${mine && MUST.includes(f.id) ? ' <span class="state no tag">To fill</span>' : ''}</span>${inner}${src ? `<small class="src">From your ${esc(src)}</small>` : ''}${f.help ? `<small>${esc(f.help)}</small>` : ''}</label>`;
}
function details() {
  const p = S.profile, form = (k) => `<div class="form">${PF[k].filter((f) => !f.when || f.when(p)).map((f) => field(f, p[f.id], f.id, 'p')).join('')}</div>`;
  const rows = (k) => { const [t, add, cols] = ROWS[k]; return `<details id="d-${k}"><summary>${t} <span class="sum">${(p[k] || []).length}</span></summary>${(p[k] || []).map((row, i) => `<div class="panel" style="margin-bottom:10px"><div class="form">${cols.map(([id, label, type]) => field({ id, label, type }, row[id], `${k}.${i}.${id}`, `p-${k}-${i}`)).join('')}</div><div><button class="plain" data-act="rmrow" data-k="${k}" data-i="${i}">Remove</button></div></div>`).join('')}<button data-act="addrow" data-k="${k}">${add}</button></details>`; };
  return `${notices()}<section><div class="row between"><h2>Your promotion</h2>${where()}</div>${form('promo')}<p id="worked">${worked()}</p></section>
    <section><h2>About you</h2>${form('you')}</section>
    <section><h2>Service record</h2><div>${rows('quals')}${rows('posts')}${rows('prior')}
      <details id="d-exp"><summary>Teaching and research experience</summary>${form('exp')}</details>
      <details id="d-past"><summary>Claim service before RGUKT</summary><label class="tick"><input type="checkbox" id="p-pastService" name="pastService" ${p.pastService ? 'checked' : ''}>Add the past service check list (G.O.Ms.No.20) to my application</label>
      ${p.pastService ? APPLICATION.PAST.map(([id, t]) => { const q = p['past_' + id] || {}; return `<div class="panel" style="margin-top:10px"><strong>${esc(t)}</strong><div class="form">${field({ id: 'yn', label: 'Answer', type: 'select', opts: [['Yes', 'Yes'], ['No', 'No']] }, q.yn, `past_${id}.yn`, 'past-' + id)}${field({ id: 'annexure', label: 'Annexure number' }, q.annexure, `past_${id}.annexure`, 'past-' + id)}${field({ id: 'details', label: 'Details', wide: 1 }, q.details, `past_${id}.details`, 'past-' + id)}</div></div>`; }).join('') : ''}</details></div></section>
    <section><h2>Declaration and enclosures</h2>${form('sign')}</section>`;
}
const needs = () => (r.relax ? `${r.min.both} points for service and research together. Teaching needs no score` : r.am ? `${r.min.research} research points, ${r.min.teaching} teaching points a year, ${r.min.service} for service and development, and ${r.min.both} for service and research together` : `${r.st.research} research points, and 100 teaching and service points a year`);
const worked = () => (!r.st ? 'Choose your promotion to see your target.' : !r.from || !r.need ? `You need ${needs()}. Add your degree and dates to work out the period.`
  : `Your assessment period is ${R.fmt(r.from)} to ${R.fmt(r.to)}. In it you need ${needs()}.${r.to > R.CUTOFF ? ' This date is after the 31-12-2024 cut-off for the present notice.' : ''}`);

/* yearly */
const yearSum = (y) => { const s = r.per[y]; return !s.started ? 'Not filled' : r.am ? `Teaching ${R.show(s.one)}, service ${R.show(s.two)}` : `${R.show(s.both)} of 100`; };
const yearNote = (y) => { const s = r.per[y]; if (r.am) return !s.started ? 'Fill this year to see its score.' : `Teaching is ${R.show(s.one)} of ${r.min.teaching} needed in each year. Service adds ${R.show(s.two)} to the ${r.min.service} needed over the whole period.`; const bad = [s.one < 75 && `teaching is ${R.show(s.one)}, needs 75`, s.two < 15 && `service is ${R.show(s.two)}, needs 15`, s.both < 100 && `together ${R.show(s.both)}, needs 100`].filter(Boolean); return !s.started ? 'Fill this year to see its score.' : bad.length ? `Short this year: ${bad.join('; ')}. The average over all years is what counts.` : 'This year meets all three minimums.'; };
const classBoxes = (y, v, help) => (v.fromClasses ? `<div class="wide panel"><strong>Classes taken: ${esc(v.taught)} of ${esc(v.assigned)}</strong><small>Added up from ${v.fromClasses} semester entr${v.fromClasses === 1 ? 'y' : 'ies'}. Edit them under Supporting entries.</small></div>`
  : `<label>Classes assigned in the year<input id="y-${y}-assigned" name="${y}.assigned" inputmode="numeric" value="${esc(v.assigned)}"></label><label>Classes you took<input id="y-${y}-taught" name="${y}.taught" inputmode="numeric" value="${esc(v.taught)}"><small>${help}</small></label>`);
function yearly() {
  if (!r.ays.length) return '<section><h2>Teaching by year</h2><p>Enter your promotion, degree and dates first. Your academic years will then appear here.</p><div><button class="go" data-go="details">Enter my details</button></div></section>';
  const merged = R.withClasses(S.years, list());
  const back = (y, w) => { const n = list().filter((e) => R.TYPES[e.type]?.ev === (w.ev || w.id) && R.whenOf(e).start && R.acYear(R.whenOf(e).start) === y).length; return n ? `${n} supporting entr${n === 1 ? 'y' : 'ies'}` : ''; };
  return `<section><div class="row between"><h2>Teaching and service, year by year</h2>${where()}</div><p>${r.am ? 'Enter the hours you actually spent and can prove. The 2016 amendment turns hours into points.' : 'Claim what you can prove. The G.O. sets only the maximum for each line, so the committee may lower a claim.'}</p>
    <div>${r.ays.map((y, i) => { const v = merged[y] || {}, s = r.per[y]; return `<details id="y-${y}" ${i === 0 && !s.started ? 'open' : ''}><summary><strong>${y}</strong> <span class="sum" id="ys-${y}">${yearSum(y)}</span></summary><div class="form">
      ${r.am ? classBoxes(y, v, 'For item 20 of the form. The points come from the hours below.') : ''}
      ${r.rows.map((w) => r.am ? `<label>${w.label}, hours in the year<input id="y-${y}-${w.id}" name="${y}.${w.id}" inputmode="decimal" value="${esc(v[w.id])}"><small><span id="yo-${y}-${w.id}">${R.show(s.row[w.id])}</span> of ${w.max} points. ${w.help} ${back(y, w)}</small></label>` : w.id === 'lectures'
        ? classBoxes(y, v, '100% earns 50 points. Your university may give none below 80%.')
        : `<label>${w.label}: <span><span id="yo-${y}-${w.id}">${R.show(s.row[w.id])}</span> of ${w.max}</span><input type="range" id="y-${y}-${w.id}" name="${y}.${w.id}" min="0" max="${w.max}" step="1" value="${s.row[w.id]}"><small>${w.help} ${back(y, w)}</small></label>`).join('')}
      <p class="wide" id="yn-${y}">${yearNote(y)}</p>
      <div class="wide row"><button data-act="add" data-type="class">Add classes by semester</button>${i ? `<button data-act="copyyear" data-y="${y}" data-from="${r.ays[i - 1]}">Copy ${r.ays[i - 1]}</button>` : ''}</div></div></details>`; }).join('')}</div></section>
    <section><h2>Supporting entries</h2><p>These fill items 20 to 24 of the University form and back up the claims above.</p>${entryList((e) => R.TYPES[e.type]?.ev)}<div class="types">${typeButtons((t) => t.ev)}</div></section>`;
}

/* research */
const typeButtons = (f) => Object.entries(R.TYPES).filter(([, t]) => f(t)).map(([k, t]) => { const u = r.am ? R.UPTO_AM[k] : t.upto; return `<button data-act="add" data-type="${k}"><span>${t.name}</span>${u ? `<small>${u}</small>` : ''}</button>`; }).join('');
const told = (i) => `${i.why.replace(/([^.])$/, '$1.')}${i.ask ? ` ${i.ask}` : ''}`;
function entryList(f) {
  const es = list().filter(f).sort((a, b) => R.whenOf(b).start.localeCompare(R.whenOf(a).start));
  return es.length ? `<ul class="list">${es.map((e) => { const i = r.items[e.id], t = R.TYPES[e.type]; return `<li><div><strong>${esc(e.title)}</strong><br><small>${t.name}${R.whenOf(e).start ? `, ${R.fmt(R.whenOf(e).start)}` : ''}. ${i.inside === null && t.group ? 'Add a date so it can be counted.' : i.inside === false && t.group ? `Outside your assessment period, so not counted.` : esc(told(i))}${e.proof ? ` Proof: ${esc(e.proof.name)}.` : ' No proof chosen.'}</small></div>
    <div><div class="fig pts ${i.counted ? '' : 'off'}">${t.group ? R.show(i.counted) : ''}</div><button class="plain" data-act="edit" data-id="${esc(e.id)}">Edit</button></div></li>`; }).join('')}</ul>` : '<p class="small">Nothing added yet.</p>';
}
function research() {
  const scored = (e) => !R.TYPES[e.type]?.ev;
  return `<section><div class="row between"><h2>Research, courses and talks</h2>${where()}</div>${r.from ? `<p>Only work dated ${R.fmt(r.from)} to ${R.fmt(r.to)} earns points.</p>` : '<p>Enter your dates under My details. Until then nothing can be counted.</p>'}${adder()}${entryList(scored)}</section>
    <div class="two"><section><h2>Ways to earn points</h2><div class="types">${typeButtons((t) => !t.ev)}</div></section><section><h2>So far</h2>${groupBars()}</section></div>`;
}

/* apply */
function apply() {
  const miss = gaps().filter((g) => g[2] === 'details');
  const noproof = list().filter((e) => !e.proof).length, left = r.checks.length - r.met;
  return `<section><h2>Get your application</h2><p>The file holds the University's form, items 1 to 27, and your UGC 2010 score sheet as an annexure. Everything comes from what you entered.</p>
    <ul class="list">
      <li><div><strong>${left ? `${left} condition${left === 1 ? '' : 's'} not met yet` : r.checks.length ? 'Listed conditions met' : 'Promotion not chosen'}</strong></div>${left || !r.checks.length ? '<button data-go="overview">See</button>' : ''}</li>
      <li><div><strong>${miss.length ? 'Some details are blank' : 'Main details filled'}</strong>${miss.length ? `<br><small>${esc(miss.map((g) => `${g[0]}: ${g[1]}`).join(' '))}</small>` : ''}</div>${miss.length ? '<button data-go="details">Fill</button>' : ''}</li>
      <li><div><strong>${noproof ? `${noproof} entr${noproof === 1 ? 'y has' : 'ies have'} no proof chosen` : 'Every entry has a proof'}</strong></div>${noproof ? '<button data-go="research">See</button>' : ''}</li>
    </ul>
    <div class="row"><button class="go" data-act="make" data-k="word">Word file</button><button data-act="make" data-k="pdf">PDF</button><button data-go="evaluate">Check it first</button></div></section>
    <section><h2>Handing it in</h2><p>This page does not send anything to the University. Give three printed sets with proofs, and a soft copy, to the Director of your campus by 13-01-2027, 5:00 PM. Sign it by hand, and get the Head of the Institution's certificate signed.</p></section>
    <section><h2>Keep a copy</h2><p>Save everything you entered as a file, or load one you saved earlier. The certificates themselves are not in it.</p><div class="row"><button data-act="backup">Save a copy</button><button data-act="restore">Load a copy</button></div></section>`;
}
async function make(kind, btn) {
  btn.disabled = true; const was = btn.textContent; btn.textContent = 'Preparing…';
  try {
    const blob = await APPLICATION[kind](APPLICATION.blocks(S.profile, S.years, list()));
    const filename = `CAS-2010-${(S.profile.name || 'application').replace(/[^A-Za-z0-9]+/g, '-').slice(0, 40)}.${kind === 'word' ? 'docx' : 'pdf'}`;
    saveFile(blob, filename);
  } catch { toast('The file could not be made. Check your connection and try again.'); }
  btn.disabled = false; btn.textContent = was;
}

/* ---------- entry dialog ---------- */
const newId = () => 'e' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
function pick() {
  const sec = (h, f) => `<h3>${h}</h3><div class="types">${typeButtons(f)}</div>`;
  dlg.innerHTML = `<div><div class="row between"><h2>What are you adding?</h2><button data-act="close">Close</button></div>${sec('Earns research points', (t) => t.group)}${sec('Supports teaching and service', (t) => t.ev)}${sec('Other', (t) => !t.group && !t.ev)}</div>`;
  if (!dlg.open) dlg.showModal();
}
function begin(type, extra = {}) {
  const e = { type };
  for (const f of R.TYPES[type].fields) if (f.def !== undefined) e[f.id] = f.def;
  draft = { ...draft, isNew: true, e: { ...e, ...extra, type, id: newId() } }; dialog();
}
function dialog() {
  const { e, isNew, file, hint } = draft, t = R.TYPES[e.type];
  dlg.innerHTML = `<form id="ef" novalidate><div class="row between"><h2>${t.name}</h2><button type="button" data-act="close">Close</button></div>
    ${hint ? `<p class="panel">${esc(hint)}</p>` : ''}
    <div class="form">${t.fields.filter((f) => !f.when || f.when(e)).map((f) => field(f, e[f.id], f.id, 'e')).join('')}
      <div class="wide lb">Proof<div class="row"><span style="font-weight:400">${file ? esc(file.name) : e.proof ? esc(e.proof.name) : 'None chosen'}</span><button type="button" data-act="attach">${file || e.proof ? 'Change file' : 'Choose the proof file'}</button></div><small>Only the file name is saved, for your list of enclosures. Keep the file itself with you.</small></div></div>
    <div class="live"><p id="live"></p><div class="row between"><button class="go" type="submit">Save</button>${isNew ? '' : '<button type="button" class="plain" data-act="delete">Delete this entry</button>'}</div></div></form>`;
  live(); if (!dlg.open) dlg.showModal();
}
function live() {
  const { e } = draft, t = R.TYPES[e.type], after = R.evaluate(S.profile, S.years, [...list().filter((x) => x.id !== e.id), e]), i = after.items[e.id];
  let h = esc(told(i));
  if (t.group) {
    const change = Math.round((after.research.total - r.research.total) * 100) / 100, T = after.research.target;
    h = `<strong class="fig pts" style="float:right">${R.show(i.pts)}</strong>${esc(told(i))} `;
    if (i.inside === null) h += r.from ? 'Add the date to count it.' : 'Enter your promotion dates under My details to count it.';
    else if (!i.inside) h += `<strong>Outside your assessment period (${R.fmt(r.from)} to ${R.fmt(r.to)}), so it will not count.</strong>`;
    else h += `Research total ${change ? `goes from ${R.show(r.research.total)} to ${R.show(after.research.total)}` : `stays at ${R.show(r.research.total)}`}${T ? ` of ${T}` : ''}.`;
  }
  $('live').innerHTML = h;
}
function saveEntry() {
  const { e, file } = draft, t = R.TYPES[e.type], bad = t.fields.find((f) => f.req && (!f.when || f.when(e)) && !String(e[f.id] ?? '').trim());
  if (bad) { $('live').innerHTML = `<strong>Please fill in: ${esc(bad.label)}</strong>`; $('e-' + bad.id).focus(); return; }
  if (e.from && e.to && e.to < e.from) { $('live').innerHTML = '<strong>The end date is before the start date.</strong>'; $('e-to').focus(); return; }
  if (file) e.proof = { name: file.name };
  const before = r.research.total;
  const clean = Object.fromEntries(Object.entries(e).filter(([, v]) => v !== undefined && v !== ''));
  put('entries', e.id, clean); draw(); closeDialog();
  const gain = r.research.total - before, T = r.research.target;
  toast(gain > 0 ? `Saved. ${R.show(gain)} research points added${T ? (r.research.total >= T ? '. You have enough now' : `. ${more(r.research.total, T)} more to go`) : ''}.` : `Saved.`);
}
function removeEntry() {
  const e = S.entries[draft.e.id]; put('entries', e.id, null); draw(); closeDialog();
  toast('Entry deleted.', 'Undo', () => { put('entries', e.id, e); draw(); });
}
function closeDialog() { draft = null; dlg.close(); }
dlg.addEventListener('cancel', (ev) => { ev.preventDefault(); closeDialog(); });

$('file').addEventListener('change', () => { const f = $('file').files[0]; if (f && draft?.e) { draft.file = f; dialog(); } });

/* ---------- small things ---------- */
let toastT, toastEnd;
function toast(msg, label, fn, end) {
  clearTimeout(toastT); toastEnd?.(); toastEnd = end || null;
  const el = $('toast'); el.innerHTML = `<span>${esc(msg)}</span>${label ? `<button>${esc(label)}</button>` : ''}`; el.hidden = false;
  (dlg.open ? dlg : document.body).append(el);
  const hide = (run) => { el.hidden = true; if (run) toastEnd?.(); toastEnd = null; };
  if (label) el.querySelector('button').onclick = () => { clearTimeout(toastT); hide(false); fn(); };
  toastT = setTimeout(() => hide(true), label ? 9000 : 5000);
}
const later = (fn) => { clearTimeout(typing?.t); if (typing && typing.key !== fn.key) typing.fn(); typing = { key: fn.key, fn, t: setTimeout(() => { typing = null; fn(); }, 500) }; };
const settle = () => { if (typing) { clearTimeout(typing.t); const f = typing.fn; typing = null; f(); } };

view.addEventListener('input', (ev) => {
  const el = ev.target; if (!el.name || !ready) return;
  const v = el.type === 'checkbox' ? el.checked : el.value, parts = el.name.split('.');
  if (here() === 'yearly') {
    const [y, k] = parts, next = { ...(S.years[y] || {}), [k]: el.type === 'range' ? +v : v }; S.years[y] = next; refresh();
    $('ys-' + y).textContent = yearSum(y); $('yn-' + y).textContent = yearNote(y); const o = $(`yo-${y}-${k}`); if (o) o.textContent = r.am ? R.show(r.per[y].row[k]) : v;
    later(Object.assign(() => put('years', y, S.years[y]), { key: y })); return;
  }
  const p = structuredClone(S.profile);
  if (parts.length === 3) p[parts[0]][parts[1]][parts[2]] = v; else if (parts.length === 2) (p[parts[0]] ??= {})[parts[1]] = v; else { p[el.name] = v; if (p.src) delete p.src[el.name]; }
  S.profile = p; refresh(); const w = $('worked'); if (w) w.textContent = worked();
  if (parts.length === 1) { const l = el.closest('label'); l?.classList.toggle('todo', blank(el.name)); l?.querySelector('.src')?.remove(); }
  later(Object.assign(() => put('cas', 'profile', S.profile), { key: 'p' }));
  if (['stage', 'rules', 'pastService'].includes(el.name)) { settle(); draw(); $('p-' + el.name)?.focus(); }
});
view.addEventListener('focusout', settle);
dlg.addEventListener('input', (ev) => {
  const el = ev.target; if (!draft?.e || !el.name) return;
  draft.e[el.name] = el.type === 'checkbox' ? el.checked : el.value;
  // Redraw only when the answer changes which questions apply.
  if (R.TYPES[draft.e.type].fields.some((f) => f.when) && el.name === 'kind') { dialog(); $(el.id)?.focus(); } else live();
});
dlg.addEventListener('submit', (ev) => { ev.preventDefault(); saveEntry(); });

document.addEventListener('click', (ev) => {
  const b = ev.target.closest('[data-act],[data-go]'); if (!b || !ready) return;
  if (b.dataset.go) { const [v, type] = b.dataset.go.split(':'); if (here() === v) scrollTo(0, 0); else location.hash = v; if (type) { draft = null; begin(type); } return; }
  const { act, type, id, k, i, y } = b.dataset;
  if (act === 'pick') { draft = null; pick(); }
  else if (act === 'add') { if (!dlg.open) draft = null; begin(type); }
  else if (act === 'edit') { draft = { e: { ...S.entries[id] } }; dialog(); }
  else if (act === 'delete') removeEntry();
  else if (act === 'close') closeDialog();
  else if (act === 'attach') { $('file').value = ''; $('file').click(); }
  else if (act === 'signout') leave();
  else if (act === 'backup') { settle(); saveFile(new Blob([JSON.stringify(S, null, 1)], { type: 'application/json' }), `CAS-copy-${new Date().toISOString().slice(0, 10)}.json`); }
  else if (act === 'restore') $('restore').click();
  else if (act === 'bring') { if (bringIn(stored())) localStorage.removeItem(LS); draw(); }
  else if (act === 'make') { settle(); make(k, b); }
  else if (act === 'copyyear') { settle(); const old = S.years[y]; put('years', y, { ...S.years[b.dataset.from] }); draw(); toast(`Copied ${b.dataset.from} into ${y}. Change what differed.`, 'Undo', () => { put('years', y, old || null); draw(); }); }
  else if (act === 'addrow') { settle(); put('cas', 'profile', { ...S.profile, [k]: [...(S.profile[k] || []), {}] }); draw(); $(`p-${k}-${S.profile[k].length - 1}-${ROWS[k][2][0][0]}`)?.focus(); }
  else if (act === 'rmrow') { settle(); const old = S.profile; put('cas', 'profile', { ...old, [k]: old[k].filter((_, n) => n !== +i) }); draw(); toast('Removed.', 'Undo', () => { put('cas', 'profile', { ...S.profile, [k]: old[k] }); draw(); }); }
});

EVALUATE.wire(draw, () => { settle(); return APPLICATION.blocks(S.profile, S.years, list()); });
refresh();
connect();
}
