/**
 * Rothduino — teacher/admin side of the web app.
 * Every function here checks the caller is staff. Names are shown to staff only and are never sent to the AI.
 *
 * Teachers: Overview & marks, Students, Classes, Code reviews, Feedback.
 * Admins (and whoever deployed the app): also Online tools, AI settings, Staff.
 */

function requireAdmin_() {
  const me = requireTeacher_();
  if (me.role !== 'admin') throw new Error('Only admins can change this.');
  return me;
}

// ---------- shared helpers ----------
function names_() {
  const out = {};
  readTable_(roster_(), 'Students').forEach(s => out[s['Student ID']] = {
    name: s['Full name'] || '', email: s['Board email'] || '', status: s['Status'] || '',
    consent: /^(y|yes|true)$/i.test(String(s['AI consent']).trim()), notes: s['Notes'] || '', row: s._row,
  });
  return out;
}

function isActiveEnrolment_(e) {
  return !e['Status'] || e['Status'] === 'Active';
}

function activeClass_(enrolments) {
  const cls = {};
  enrolments.filter(isActiveEnrolment_).forEach(e => cls[e['Student ID']] = e['Class code']);
  return cls;
}

/** Remove rows matching a test, copying them to the Archive sheet first. Returns how many were removed. */
function archiveRows_(ss, sheetName, test, reason) {
  const sh = ss.getSheetByName(sheetName);
  const values = sh.getDataRange().getValues();
  const headers = values.shift();
  const keep = [], gone = [];
  values.forEach(r => {
    const o = {}; headers.forEach((h, j) => o[h] = r[j]);
    (r.some(c => c !== '' && c !== null) && test(o) ? gone : keep).push(r);
  });
  if (!gone.length) return 0;
  let arc = ss.getSheetByName('Archive');
  if (!arc) {
    arc = ss.insertSheet('Archive');
    arc.appendRow(['Archived at', 'From sheet', 'Student ID', 'Unit ID', 'Reason', 'Row data (JSON)']);
  }
  const now = new Date();
  const iS = headers.indexOf('Student ID'), iU = headers.indexOf('Unit ID');
  const arcRows = gone.map(r => {
    const o = {}; headers.forEach((h, j) => o[h] = r[j] instanceof Date ? r[j].toISOString() : r[j]);
    return [now, sheetName, iS >= 0 ? r[iS] : '', iU >= 0 ? r[iU] : '', reason, JSON.stringify(o)];
  });
  arc.getRange(arc.getLastRow() + 1, 1, arcRows.length, 6).setValues(arcRows);
  // Rewrite the sheet without the removed rows.
  const n = values.length;
  if (n) sh.getRange(2, 1, n, headers.length).clearContent();
  if (keep.length) sh.getRange(2, 1, keep.length, headers.length).setValues(keep);
  return gone.length;
}

const STUDENT_WORK_SHEETS = ['QuizResponses', 'QuizAttempts', 'CodeSubmissions', 'UnitFeedback', 'UnitBypasses'];

// ---------- everything the admin page needs ----------
function adminGetData() {
  const me = requireTeacher_();
  const ss = course_();
  ensureColumns_(ss, 'Classes', ['Name', 'Quiz questions']);
  ensureColumns_(ss, 'CodeSubmissions', CODE_REVIEW_COLUMNS);
  ensureColumns_(roster_(), 'Students', ['AI consent']);
  const outline = outline_();
  const units = outline.units.map(u => ({ id: u.id, title: u.title, chapterId: u.chapterId,
                                         questionCount: u.questionCount, requiresCode: u.requiresCode }));
  ensureColumns_(ss, 'Classes', ['Hidden units']);
  const hiddenByClass = {};
  readTable_(ss, 'Classes').forEach(c => hiddenByClass[c['Class code']] = hiddenUnitsOf_(c));
  const people = names_();
  const enrol = readTable_(ss, 'Enrolments');
  const clsOf = activeClass_(enrol);
  const attempts = readTable_(ss, 'QuizAttempts');
  const subs = readTable_(ss, 'CodeSubmissions');
  const bypasses = readTable_(ss, 'UnitBypasses');
  const pass = Number(cfg('PASS_PERCENT'));

  // Students in this course = anyone enrolled or with work here.
  const ids = new Set(enrol.filter(isActiveEnrolment_).map(e => e['Student ID']));
  attempts.concat(subs).forEach(r => { if (String(r['Student ID']).startsWith('RD-')) ids.add(r['Student ID']); });

  // Marks grid: best and latest quiz score per student per unit, code status, bypass.
  const grid = {};
  const cell = (s, u) => { grid[s] = grid[s] || {}; return grid[s][u] = grid[s][u] || { best: null, latest: null, n: 0, code: '', bypass: false }; };
  attempts.forEach(a => {
    if (!ids.has(a['Student ID'])) return;
    const c = cell(a['Student ID'], a['Unit ID']);
    const sc = Number(a['Score']);
    c.best = c.best === null ? sc : Math.max(c.best, sc);
    if (!c.latestN || a['Attempt #'] > c.latestN) { c.latest = sc; c.latestN = a['Attempt #']; }
    c.n++;
  });
  subs.forEach(s => {
    if (!ids.has(s['Student ID'])) return;
    const c = cell(s['Student ID'], s['Unit ID']);
    c.code = s['Teacher decision'] === DECISION.pending ? 'pending' : isVerified_(s) ? 'done' : 'todo';
  });
  bypasses.forEach(b => { if (ids.has(b['Student ID'])) cell(b['Student ID'], b['Unit ID']).bypass = true; });

  const students = Array.from(ids).map(id => {
    const p = people[id] || {};
    const row = grid[id] || {};
    let done = 0, scoreSum = 0, scoreN = 0, countable = 0, byp = 0;
    const hidden = hiddenByClass[clsOf[id]] || new Set();
    units.forEach(u => {
      if (hidden.has(u.id) || (!u.questionCount && !u.requiresCode)) return;   // hidden-for-their-class and reading-only activities aren't counted
      countable++; if (row[u.id] && row[u.id].bypass) byp++;
      const c = row[u.id];
      if (c && c.best !== null) { scoreSum += c.best; scoreN++; }
      const quizOk = !u.questionCount || (c && c.latest !== null && c.latest >= pass);
      const codeOk = !u.requiresCode || (c && c.code === 'done');
      if ((quizOk && codeOk && c) || (c && c.bypass)) done++;
    });
    return { id: id, name: p.name || '', email: p.email || '', consent: !!p.consent, notes: p.notes || '',
             status: p.status || '', classCode: clsOf[id] || '', unitsDone: done, countable: countable, unlockedAll: countable > 0 && byp === countable,
             avgScore: scoreN ? Math.round(scoreSum / scoreN) : null };
  }).sort((a, b) => (a.name || a.email).localeCompare(b.name || b.email));

  // Roster students not yet in this course, so they can be added to a class.
  const others = Object.keys(people).filter(id => !ids.has(id) && people[id].status !== 'Left')
    .map(id => ({ id: id, name: people[id].name, email: people[id].email }));

  const classes = readTable_(ss, 'Classes').map(c => ({
    code: c['Class code'], name: c['Name'] || '', course: c['Course code'], grade: c['Grade'],
    year: c['School year'], semester: c['Semester'], quizLength: c['Quiz questions'] || '', hidden: [...hiddenUnitsOf_(c)],
  }));
  const feedback = readTable_(ss, 'UnitFeedback').map(f => ({
    studentId: f['Student ID'], name: (people[f['Student ID']] || {}).name || '', unitId: f['Unit ID'],
    text: f['Feedback'], at: f['Created'] instanceof Date ? f['Created'].toISOString() : String(f['Created'] || ''),
  })).sort((a, b) => b.at.localeCompare(a.at));

  const out = {
    me: me, isAdmin: me.role === 'admin', passPercent: pass, units: units,
    chapters: outline.chapters.map(c => ({ id: c.id, title: c.title })),
    countable: units.filter(u => u.questionCount || u.requiresCode).length, students: students, others: others,
    classes: classes, grid: grid, feedback: feedback, reviews: getReviewQueue(),
  };
  if (me.role === 'admin') {
    out.tools = readTable_(ss, 'OnlineTools').map(t => ({ id: t['Tool ID'], title: t['Title'], description: t['Description'],
                                                          url: t['URL'], sort: t['Sort order'] }));
    out.prompts = readTable_(ss, 'Prompts').map(p => ({ key: p['Prompt key'], label: p['Label'], text: p['Prompt text'] }));
    out.settings = adminSettings_();
    out.staff = readTable_(roster_(), 'Staff').map(s => ({ id: s['Staff ID'], name: s['Name'], email: s['Email'], role: s['Role'] }));
  }
  return out;
}

// ---------- one student's detail ----------
function adminStudentDetail(studentId) {
  requireTeacher_();
  const ss = course_();
  const qs = {};
  readTable_(ss, 'Questions').forEach(q => qs[q['Question ID']] = q);
  const responses = readTable_(ss, 'QuizResponses').filter(r => r['Student ID'] === studentId);
  // Latest answer to each question.
  const latest = {};
  responses.forEach(r => {
    const t = r['Answered at'] instanceof Date ? r['Answered at'].getTime() : 0;
    if (!latest[r['Question ID']] || t >= latest[r['Question ID']].t) latest[r['Question ID']] = { t: t, r: r };
  });
  const quiz = {};
  Object.keys(latest).forEach(qid => {
    const r = latest[qid].r, q = qs[qid] || {};
    const u = r['Unit ID'];
    (quiz[u] = quiz[u] || []).push({
      question: q['Question'] || qid, selected: r['Selected'], correct: q['Correct'] || '',
      isCorrect: r['Correct?'] === true, options: { A: q['Option A'], B: q['Option B'], C: q['Option C'], D: q['Option D'] },
      sort: q['Sort order'] || 0,
    });
  });
  Object.keys(quiz).forEach(u => quiz[u].sort((a, b) => a.sort - b.sort));
  const attempts = {};
  readTable_(ss, 'QuizAttempts').filter(a => a['Student ID'] === studentId).forEach(a => {
    (attempts[a['Unit ID']] = attempts[a['Unit ID']] || []).push({ n: a['Attempt #'], score: a['Score'],
      at: a['Attempted at'] instanceof Date ? a['Attempted at'].toISOString() : '' });
  });
  const code = {};
  readTable_(ss, 'CodeSubmissions').filter(c => c['Student ID'] === studentId).forEach(c => {
    code[c['Unit ID']] = { row: c._row, code: c['Submitted code'], feedback: c['AI feedback'], aiResult: c['AI result'] || '',
                           decision: c['Teacher decision'] || '', note: c['Teacher note'] || '', tries: c['Tries'],
                           verified: isVerified_(c) };
  });
  const bypass = {};
  readTable_(ss, 'UnitBypasses').filter(b => b['Student ID'] === studentId).forEach(b => bypass[b['Unit ID']] = b['Reason'] || true);
  const history = {};
  allCodeHistory_(studentId).forEach(h => (history[h.unitId] = history[h.unitId] || []).push(h));
  return { quiz: quiz, attempts: attempts, code: code, bypass: bypass, history: history };
}

// ---------- student actions ----------
function adminUpdateStudent(studentId, fields) {
  requireTeacher_();
  const ss = roster_();
  return withLock_(() => {
    const s = readTable_(ss, 'Students').find(x => x['Student ID'] === studentId);
    if (!s) throw new Error('Student not found in the Roster.');
    const upd = {};
    if ('name' in fields) upd['Full name'] = String(fields.name || '');
    if ('notes' in fields) upd['Notes'] = String(fields.notes || '');
    if ('consent' in fields) upd['AI consent'] = fields.consent ? 'Yes' : 'No';
    if ('status' in fields) upd['Status'] = String(fields.status || '');
    updateRow_(ss, 'Students', s._row, upd);
    CacheService.getScriptCache().remove('namePattern');
    return true;
  });
}

/** Pre-register a student (before they sign in) so you can set consent and class. */
function adminAddStudent(email, name, consent, classCode) {
  requireTeacher_();
  email = String(email || '').trim().toLowerCase();
  if (!/^[^@\s]+@[^@\s]+$/.test(email)) throw new Error('Enter the student\'s board email.');
  const ss = roster_();
  const id = withLock_(() => {
    const students = readTable_(ss, 'Students');
    const found = students.find(s => String(s['Board email']).toLowerCase() === email);
    if (found) return found['Student ID'];
    const nid = newId_('RD', new Set(students.map(s => s['Student ID'])));
    appendRow_(ss, 'Students', { 'Student ID': nid, 'Full name': String(name || ''), 'Board email': email,
                                 'First active': '', 'Status': 'Active', 'AI consent': consent ? 'Yes' : 'No' });
    return nid;
  });
  if (classCode) adminAssignClass(id, classCode);
  CacheService.getScriptCache().remove('namePattern');
  return id;
}

function adminSetBypass(studentId, unitId, on, reason) {
  const me = requireTeacher_();
  unitId = Number(unitId);
  if (on && !String(reason || '').trim()) throw new Error('Add a note saying why this activity is unlocked.');
  const ss = course_();
  return withLock_(() => {
    if (on) {
      const exists = readTable_(ss, 'UnitBypasses').some(b => b['Student ID'] === studentId && b['Unit ID'] === unitId);
      if (!exists) appendRow_(ss, 'UnitBypasses', { 'Student ID': studentId, 'Unit ID': unitId, 'Bypassed by': me.id,
                                                   'Reason': String(reason || ''), 'Created': new Date() });
    } else {
      archiveRows_(ss, 'UnitBypasses', o => o['Student ID'] === studentId && Number(o['Unit ID']) === unitId, 'Unlock removed by ' + me.id);
    }
    return true;
  });
}

/**
 * Unlock every activity for one or more students (e.g. an accommodation, a late transfer, or a student who already
 * knows the material). Each unlock is a UnitBypasses row with the reason and who did it. on=false removes them.
 */
function adminUnlockAll(studentIds, on, reason) {
  const me = requireTeacher_();
  if (on && !String(reason || '').trim()) throw new Error('Add a note saying why these activities are unlocked.');
  const ids = new Set([].concat(studentIds));
  const ss = course_();
  const units = outline_().units.filter(u => u.questionCount || u.requiresCode).map(u => u.id);
  return withLock_(() => {
    if (!on) return { rows: archiveRows_(ss, 'UnitBypasses', o => ids.has(o['Student ID']), 'Unlock-all removed by ' + me.id) };
    const have = new Set(readTable_(ss, 'UnitBypasses').map(b => b['Student ID'] + '|' + Number(b['Unit ID'])));
    const rows = [];
    ids.forEach(id => units.forEach(u => { if (!have.has(id + '|' + u)) rows.push({ 'Student ID': id, 'Unit ID': u, 'Bypassed by': me.id,
      'Reason': String(reason).trim(), 'Created': new Date() }); }));
    appendRows_(ss, 'UnitBypasses', rows);
    return { rows: rows.length };
  });
}

/** Group edits on the Students tab. action: 'consent' (value true/false), 'class' (value = class code or '' for none). */
function adminBulkStudents(studentIds, action, value) {
  requireTeacher_();
  const ids = new Set([].concat(studentIds));
  if (!ids.size) throw new Error('Select some students first.');
  if (action === 'consent') {
    const ss = roster_();
    ensureColumns_(ss, 'Students', ['AI consent']);
    withLock_(() => readTable_(ss, 'Students').filter(s => ids.has(s['Student ID']))
      .forEach(s => updateRow_(ss, 'Students', s._row, { 'AI consent': value ? 'Yes' : 'No' })));
    return { updated: ids.size };
  }
  if (action === 'class') {
    const ss = course_();
    withLock_(() => {
      const enr = readTable_(ss, 'Enrolments');
      ids.forEach(id => {
        const cur = enr.filter(e => e['Student ID'] === id && isActiveEnrolment_(e));
        if (value && cur.length === 1 && cur[0]['Class code'] === value) return;
        cur.forEach(e => updateRow_(ss, 'Enrolments', e._row, { 'Status': 'Removed' }));
        if (value) appendRow_(ss, 'Enrolments', { 'Student ID': id, 'Class code': value, 'Start': new Date(), 'Status': 'Active' });
      });
    });
    return { updated: ids.size };
  }
  throw new Error('Unknown group action.');
}

/** Show or hide activities for one class. Hidden activities are skipped in that class's unlock order. */
function adminSetUnitsEnabled(unitIds, on, classCode) {
  requireTeacher_();
  const ss = course_();
  ensureColumns_(ss, 'Classes', ['Hidden units']);
  const ids = [].concat(unitIds).map(Number);
  return withLock_(() => {
    const cls = readTable_(ss, 'Classes').find(c => c['Class code'] === classCode);
    if (!cls) throw new Error('Pick a class first.');
    const hidden = hiddenUnitsOf_(cls);
    ids.forEach(id => on ? hidden.delete(id) : hidden.add(id));
    updateRow_(ss, 'Classes', cls._row, { 'Hidden units': [...hidden].sort((a, b) => a - b).join(',') });
    return [...hidden];
  });
}

/** Clear a student's work in this course (one unit, or everything). Removed rows are kept on the Archive sheet. */
function adminResetStudent(studentId, unitId) {
  const me = requireTeacher_();
  const ss = course_();
  const u = unitId === null || unitId === undefined || unitId === '' ? null : Number(unitId);
  return withLock_(() => {
    let n = 0;
    STUDENT_WORK_SHEETS.forEach(sh => n += archiveRows_(ss, sh,
      o => o['Student ID'] === studentId && (u === null || Number(o['Unit ID']) === u),
      (u === null ? 'Student reset' : 'Unit ' + u + ' reset') + ' by ' + me.id));
    return n;
  });
}

/** Take a student out of this course: archive their work and mark their enrolment Removed. The Roster keeps their ID. */
function adminRemoveFromCourse(studentId) {
  requireTeacher_();
  const n = adminResetStudent(studentId, null);
  adminAssignClass(studentId, null);
  return n;
}

// ---------- classes ----------
function adminSaveClass(cls, originalCode) {
  requireTeacher_();
  const ss = course_();
  ensureColumns_(ss, 'Classes', ['Name', 'Quiz questions']);
  const code = String(cls.code || '').trim();
  if (!code) throw new Error('Give the class a code, for example TEJ3M-P3-2627.');
  return withLock_(() => {
    const rows = readTable_(ss, 'Classes');
    const clash = rows.find(c => c['Class code'] === code && c['Class code'] !== originalCode);
    if (clash) throw new Error('A class with that code already exists.');
    const data = { 'Class code': code, 'Name': cls.name || '', 'Course code': cls.course || '', 'Grade': cls.grade || '',
                   'School year': cls.year || '', 'Semester': cls.semester || '',
                   'Quiz questions': Number(cls.quizLength) > 0 ? Number(cls.quizLength) : '' };
    const cur = originalCode ? rows.find(c => c['Class code'] === originalCode) : null;
    if (cur) {
      updateRow_(ss, 'Classes', cur._row, data);
      if (originalCode !== code) {  // carry enrolments over to the new code
        readTable_(ss, 'Enrolments').filter(e => e['Class code'] === originalCode)
          .forEach(e => updateRow_(ss, 'Enrolments', e._row, { 'Class code': code }));
      }
    } else {
      appendRow_(ss, 'Classes', data);
    }
    return true;
  });
}

/** Delete a class. Its students become unassigned and keep all their work. */
function adminDeleteClass(code) {
  requireTeacher_();
  const ss = course_();
  return withLock_(() => {
    readTable_(ss, 'Enrolments').filter(e => e['Class code'] === code && isActiveEnrolment_(e))
      .forEach(e => updateRow_(ss, 'Enrolments', e._row, { 'Status': 'Removed' }));
    const c = readTable_(ss, 'Classes').find(x => x['Class code'] === code);
    if (c) ss.getSheetByName('Classes').deleteRow(c._row);
    return true;
  });
}

/** Put a student in a class (or none). Keeps enrolment history: the old enrolment is marked Removed. */
function adminAssignClass(studentId, code) {
  requireTeacher_();
  const ss = course_();
  return withLock_(() => {
    const enr = readTable_(ss, 'Enrolments').filter(e => e['Student ID'] === studentId && isActiveEnrolment_(e));
    if (code && enr.some(e => e['Class code'] === code)) return true;
    enr.forEach(e => updateRow_(ss, 'Enrolments', e._row, { 'Status': 'Removed' }));
    if (code) appendRow_(ss, 'Enrolments', { 'Student ID': studentId, 'Class code': code, 'Start': new Date(), 'Status': 'Active' });
    return true;
  });
}

/**
 * Reset a class for a new start: every student in it has their work in this course archived.
 * Their enrolments are marked Completed (keepStudents=false) or left in place (keepStudents=true).
 */
function adminResetClass(code, keepStudents) {
  const me = requireTeacher_();
  const ss = course_();
  const members = readTable_(ss, 'Enrolments').filter(e => e['Class code'] === code && isActiveEnrolment_(e));
  const ids = new Set(members.map(e => e['Student ID']));
  return withLock_(() => {
    let n = 0;
    STUDENT_WORK_SHEETS.forEach(sh => n += archiveRows_(ss, sh, o => ids.has(o['Student ID']), 'Class ' + code + ' reset by ' + me.id));
    if (!keepStudents) members.forEach(e => updateRow_(ss, 'Enrolments', e._row, { 'Status': 'Completed' }));
    return { students: ids.size, rows: n };
  });
}

// ---------- reviews & feedback ----------
// getReviewQueue() and decideSubmission() live in Code.gs and are shared with the sheet sidebar.

// ---------- online tools (admin) ----------
function adminSaveTool(tool) {
  requireAdmin_();
  const ss = course_();
  return withLock_(() => {
    const rows = readTable_(ss, 'OnlineTools');
    const data = { 'Title': tool.title || '', 'Description': tool.description || '', 'URL': tool.url || '',
                   'Sort order': Number(tool.sort) || rows.length + 1 };
    const cur = tool.id ? rows.find(t => String(t['Tool ID']) === String(tool.id)) : null;
    if (cur) updateRow_(ss, 'OnlineTools', cur._row, data);
    else appendRow_(ss, 'OnlineTools', Object.assign({ 'Tool ID': 't' + Date.now() }, data));
    CacheService.getScriptCache().remove('outline');
    return true;
  });
}

function adminDeleteTool(id) {
  requireAdmin_();
  const ss = course_();
  return withLock_(() => {
    const cur = readTable_(ss, 'OnlineTools').find(t => String(t['Tool ID']) === String(id));
    if (cur) ss.getSheetByName('OnlineTools').deleteRow(cur._row);
    CacheService.getScriptCache().remove('outline');
    return true;
  });
}

// ---------- AI settings (admin) ----------
const EDITABLE_SETTINGS = ['AI_CODE_CHECK', 'AI_THINKING', 'AI_FALLBACK_MODEL', 'AI_SPEED_GUARD', 'PASS_PERCENT', 'CODE_COOLDOWN_SECONDS', 'AI_PROVIDER', 'GEMINI_MODEL', 'VERTEX_PROJECT',
                           'VERTEX_LOCATION', 'AI_DISCLOSURE', 'CREDIT', 'IMAGES_FOLDER_ID',
                           'COURSE_TITLE', 'COURSE_TAGLINE', 'LOGO_FILE_ID'];

function adminSettings_() {
  const s = {};
  EDITABLE_SETTINGS.forEach(k => s[k] = cfg(k) || '');
  s.apiKeySet = !!PropertiesService.getScriptProperties().getProperty('GEMINI_API_KEY');
  return s;
}

/** apiKey is write-only: it is saved if given and never sent back to the page. */
function adminSaveSettings(values, apiKey) {
  requireAdmin_();
  const props = PropertiesService.getScriptProperties();
  EDITABLE_SETTINGS.forEach(k => {
    if (!(k in values)) return;
    const v = String(values[k] ?? '').trim();
    if (v) props.setProperty(k, v); else props.deleteProperty(k);
  });
  if (apiKey) props.setProperty('GEMINI_API_KEY', String(apiKey).trim());
  return adminSettings_();
}

function adminClearApiKey() {
  requireAdmin_();
  PropertiesService.getScriptProperties().deleteProperty('GEMINI_API_KEY');
  return adminSettings_();
}

function adminSavePrompt(key, text) {
  requireAdmin_();
  const ss = course_();
  return withLock_(() => {
    const cur = readTable_(ss, 'Prompts').find(p => p['Prompt key'] === key);
    if (!cur) throw new Error('Prompt not found.');
    updateRow_(ss, 'Prompts', cur._row, { 'Prompt text': String(text || ''), 'Updated': new Date() });
    return true;
  });
}

function adminUseRecommendedPrompt() {
  requireAdmin_();
  installRecommendedPrompt();
  return readTable_(course_(), 'Prompts').map(p => ({ key: p['Prompt key'], label: p['Label'], text: p['Prompt text'] }));
}

// ---------- AI diagnostics ----------
/** A small, known test: the first lesson sketch with one deliberate mistake (Serial -> serial). */
function aiTestCase_() {
  const unit = readTable_(course_(), 'Units').find(u => extractCodeBlocks_(String(u['Content (Markdown)'])).length);
  if (!unit) throw new Error('No unit with example code to test with.');
  const ref = extractCodeBlocks_(String(unit['Content (Markdown)']));
  return { title: unit['Title'], code: stripComments_(ref[0].replace(/Serial\.begin/, 'serial.begin')), ref: ref.join('\n\n---\n\n'),
           task: lessonTask_(String(unit['Content (Markdown)'] || '')) };
}

/** Runs one real code check with the saved settings and reports exactly what happened, including any error. */
function adminTestAi() {
  requireAdmin_();
  const t = aiTestCase_();
  const base = { unit: t.title, model: cfg('GEMINI_MODEL'), thinking: cfg('AI_THINKING') };
  try {
    const r = evaluateCode_(t.code, t.ref, t.title, true, t.task);
    return Object.assign(base, { ok: true, result: AI_RESULT[r.status], feedback: r.feedback, seconds: r.seconds, diag: r.diag, tries: r.tries });
  } catch (e) {
    return Object.assign(base, { ok: false, error: e.detail || e.message, tries: e.tries || [] });
  }
}

/** Gemini models this key can use for text, fastest families first (cached for 6 hours). Null for Vertex. */
function availableModels_() {
  if (cfg('AI_PROVIDER') === 'vertex' || !cfg('GEMINI_API_KEY')) return null;
  const cache = CacheService.getScriptCache(), hit = cache.get('aiModels');
  if (hit) return JSON.parse(hit);
  const res = UrlFetchApp.fetch('https://generativelanguage.googleapis.com/v1beta/models?pageSize=1000',
    { headers: { 'x-goog-api-key': cfg('GEMINI_API_KEY') }, muteHttpExceptions: true });
  if (res.getResponseCode() !== 200) return null;
  const rank = id => /flash-lite/.test(id) ? 0 : /flash/.test(id) ? 1 : /pro/.test(id) ? 2 : 3;
  const list = (JSON.parse(res.getContentText()).models || [])
    .filter(m => (m.supportedGenerationMethods || []).indexOf('generateContent') >= 0)
    .map(m => ({ id: String(m.name).replace(/^models\//, ''), name: m.displayName || '' }))
    .filter(m => /^gemini-/.test(m.id) && !/(image|tts|audio|live|embedding|computer|robotics|nano|veo|imagen|aqa|exp)/i.test(m.id))
    .sort((a, b) => rank(a.id) - rank(b.id) || (a.id < b.id ? 1 : -1));
  cache.put('aiModels', JSON.stringify(list), 21600);
  return list;
}

function adminListModels() {
  requireAdmin_();
  return availableModels_() || [];
}

/**
 * Runs the same test sketch through several model and thinking settings, one after another, and reports the time,
 * thinking tokens and any error for each, so the fastest setting that works can be picked with real numbers.
 */
function adminCompareAi() {
  requireAdmin_();
  if (cfg('AI_PROVIDER') !== 'vertex' && !cfg('GEMINI_API_KEY')) throw new Error('Save an API key first.');
  const t = aiTestCase_();
  const prompt = aiPrompt_(t.code, t.ref, t.title, true, t.task);
  const avail = availableModels_();
  const has = id => !avail || avail.some(m => m.id === id);
  const cur = cfg('GEMINI_MODEL'), curLevel = String(cfg('AI_THINKING') || 'default').toLowerCase();
  const newestFlash = avail ? (avail.find(m => /flash/.test(m.id) && !/lite|preview|latest/.test(m.id)) || {}).id : null;
  const combos = [[cur, curLevel], [cur, 'minimal'], [cur, 'low']]
    .concat(AI_FAST_MODELS.filter(has).slice(0, 2).map(m => [m, 'minimal']))
    .concat(newestFlash && newestFlash !== cur ? [[newestFlash, 'low']] : []);
  const seen = {}, results = [], started = Date.now();
  combos.forEach(([model, level]) => {
    const key = model + '|' + level;
    if (seen[key] || !model) return;
    seen[key] = true;
    if ((Date.now() - started) / 1000 > 200) { results.push({ model: model, thinking: level, ok: false, error: 'Skipped (out of time)' }); return; }
    const r = aiCall_(model, level === 'default' ? '' : level, prompt);
    results.push(Object.assign({}, r.diag, { thinking: level, ok: r.ok, error: r.error || '',
      result: r.ok ? AI_RESULT[r.status] : '', feedback: r.ok ? r.feedback.slice(0, 600) : '', current: model === cur && level === curLevel }));
  });
  return { unit: t.title, results: results };
}

/** How long real checks have been taking, per model (from the CodeHistory log), and whether the speed guard is active. */
function adminAiSpeed() {
  requireAdmin_();
  const ss = course_();
  historySheet_(ss);
  const rows = readCols_(ss, 'CodeHistory', ['Submitted at', 'AI model', 'AI seconds', 'AI error'])
    .filter(r => r['AI seconds'] !== '' && r['AI seconds'] !== null).slice(-30);
  const by = {};
  rows.forEach(r => {
    const m = r['AI model'] || (r['AI error'] ? 'failed' : 'unknown');
    const b = by[m] = by[m] || { model: m, checks: 0, total: 0, max: 0 };
    const sec = Number(r['AI seconds']) || 0;
    b.checks++; b.total += sec; b.max = Math.max(b.max, sec);
  });
  const cur = cfg('GEMINI_MODEL');
  const c = CacheService.getScriptCache();
  return {
    current: cur, fallback: fallbackModel_(cur), guardOn: String(cfg('AI_SPEED_GUARD') || 'on').toLowerCase() !== 'off',
    guarding: !!c.get('guard:' + cur), recentCurrent: recentSecs_(cur),
    models: Object.keys(by).map(k => ({ model: k, checks: by[k].checks, avg: Math.round(by[k].total / by[k].checks * 10) / 10, max: by[k].max }))
      .sort((a, b) => b.checks - a.checks),
    last: rows.slice(-1).map(r => ({ model: r['AI model'], seconds: r['AI seconds'] }))[0] || null,
  };
}

/** Save a model and thinking level (from the comparison, or the recommended fast setting). */
function adminUseAi(model, thinking) {
  requireAdmin_();
  const props = PropertiesService.getScriptProperties();
  if (!model) {   // recommended: the first fast model this key can use, thinking minimal
    const avail = availableModels_();
    model = AI_FAST_MODELS.find(m => !avail || avail.some(x => x.id === m)) || AI_FAST_MODELS[0];
    thinking = 'minimal';
  }
  props.setProperty('GEMINI_MODEL', String(model));
  props.setProperty('AI_THINKING', String(thinking || 'minimal'));
  return adminSettings_();
}

// ---------- staff (admin) ----------
function adminSaveStaff(email, name, role) {
  requireAdmin_();
  email = String(email || '').trim().toLowerCase();
  if (!/^[^@\s]+@[^@\s]+$/.test(email)) throw new Error('Enter a board email address.');
  role = role === 'admin' ? 'admin' : 'teacher';
  const ss = roster_();
  return withLock_(() => {
    const rows = readTable_(ss, 'Staff');
    const cur = rows.find(s => String(s['Email']).toLowerCase() === email);
    if (cur) updateRow_(ss, 'Staff', cur._row, { 'Name': name || cur['Name'], 'Role': role });
    else appendRow_(ss, 'Staff', { 'Staff ID': newId_('ST', new Set(rows.map(s => s['Staff ID']))), 'Name': name || '',
                                   'Email': email, 'Role': role });
    CacheService.getScriptCache().remove('who:' + email);
    return true;
  });
}

function adminRemoveStaff(staffId) {
  const me = requireAdmin_();
  if (staffId === me.id) throw new Error('You can\'t remove yourself.');
  const ss = roster_();
  return withLock_(() => {
    const cur = readTable_(ss, 'Staff').find(s => s['Staff ID'] === staffId);
    if (cur) {
      ss.getSheetByName('Staff').deleteRow(cur._row);
      CacheService.getScriptCache().remove('who:' + String(cur['Email']).toLowerCase());
    }
    return true;
  });
}
