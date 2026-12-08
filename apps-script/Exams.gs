/**
 * Rothduino — exams.
 *
 * A teacher picks activities, a time limit and a grade. When a student starts, the app picks the questions
 * that best separate strong and weak answers (from past quiz results), sized to fit the time, and freezes
 * that set for the attempt. The timer is checked on the server, so refreshing the page doesn't reset it.
 */

const EXAM_HEADERS = ['Exam ID', 'Title', 'Description', 'Unit IDs', 'Duration (min)', 'Grade', 'Seconds/question override',
                      'Shuffle questions', 'Shuffle answers', 'Enabled', 'Show answers after', 'Class codes'];
const EXAM_ATTEMPT_HEADERS = ['Exam ID', 'Student ID', 'Started at', 'Submitted at', 'Elapsed seconds', 'Question order',
                              'Score correct', 'Score total', 'Submitted?'];
const EXAM_RESPONSE_HEADERS = ['Exam ID', 'Student ID', 'Question ID', 'Selected', 'Correct?', 'Answered at', 'Seconds taken'];
const SECONDS_PER_QUESTION = { 10: 90, 11: 75, 12: 60 };
const EXAM_GRACE_SECONDS = 20;

function examSheets_() {
  const ss = course_();
  const make = (name, headers) => {
    let sh = ss.getSheetByName(name);
    if (!sh) { sh = ss.insertSheet(name); sh.appendRow(headers); sh.setFrozenRows(1); }
    else ensureColumns_(ss, name, headers);
    return sh;
  };
  make('Exams', EXAM_HEADERS);
  make('ExamAttempts', EXAM_ATTEMPT_HEADERS);
  make('ExamResponses', EXAM_RESPONSE_HEADERS);
  return ss;
}

const truthy_ = v => v === true || /^(true|yes|y|1)$/i.test(String(v).trim());

function examFromRow_(e) {
  return {
    id: String(e['Exam ID']), title: e['Title'] || '', description: e['Description'] || '',
    unitIds: String(e['Unit IDs'] || '').split(/[,\s]+/).filter(Boolean).map(Number),
    duration: Number(e['Duration (min)']) || 60, grade: Number(e['Grade']) || 11,
    secOverride: Number(e['Seconds/question override']) || 0,
    shuffleQ: truthy_(e['Shuffle questions']), shuffleA: truthy_(e['Shuffle answers']), enabled: truthy_(e['Enabled']),
    showAnswers: e['Show answers after'] === '' || e['Show answers after'] === undefined ? true : truthy_(e['Show answers after']),
    classCodes: String(e['Class codes'] || '').split(/[,\s]+/).filter(Boolean), _row: e._row,
  };
}

// ---------- the selection algorithm (same approach as the Lovable version) ----------
function median_(a) {
  const n = a.filter(v => typeof v === 'number' && isFinite(v) && v > 0).sort((x, y) => x - y);
  if (!n.length) return null;
  const m = Math.floor(n.length / 2);
  return n.length % 2 ? n[m] : (n[m - 1] + n[m]) / 2;
}

/** Past quiz results for these questions: how many answered, share correct, and timing samples. */
function questionStats_(qids) {
  const want = new Set(qids);
  const stats = {}, times = [];
  readTable_(course_(), 'QuizResponses').forEach(r => {
    if (!want.has(r['Question ID'])) return;
    const s = stats[r['Question ID']] = stats[r['Question ID']] || { n: 0, correct: 0, secs: [] };
    s.n++; if (r['Correct?'] === true) s.correct++;
    const t = Number(r['Seconds taken']);
    if (t > 0 && t < 900) { s.secs.push(t); times.push(t); }
  });
  Object.keys(stats).forEach(k => stats[k].p = stats[k].n ? stats[k].correct / stats[k].n : 0.5);
  return { stats: stats, times: times };
}

function secondsPerQuestion_(exam, times) {
  if (exam.secOverride > 0) return { sec: exam.secOverride, source: 'teacher setting' };
  const med = median_(times);
  if (med && times.length >= 10) return { sec: Math.max(20, Math.round(med * 1.25)), source: 'past quiz timing (median ' + Math.round(med) + 's + 25%)' };
  return { sec: SECONDS_PER_QUESTION[exam.grade] || 75, source: 'grade ' + exam.grade + ' default' };
}

/** 4·p·(1−p) peaks for questions about half the class gets right; little data is blended toward neutral. */
function informationScore_(s) {
  if (!s) return 0.5;
  const disc = 4 * s.p * (1 - s.p), conf = Math.min(1, s.n / 5);
  return conf * disc + (1 - conf) * 0.5;
}

/** Plan an exam: how many questions, from which activities, chosen how. */
function planExam_(exam) {
  const all = readTable_(course_(), 'Questions').filter(q => exam.unitIds.indexOf(q['Unit ID']) >= 0);
  const byUnit = {};
  all.forEach(q => (byUnit[q['Unit ID']] = byUnit[q['Unit ID']] || []).push(q));
  const st = questionStats_(all.map(q => q['Question ID']));
  const pace = secondsPerQuestion_(exam, st.times);
  const target = Math.min(all.length, Math.max(1, Math.round(exam.duration * 60 / pace.sec)));
  // Share questions across activities in proportion to each pool, largest remainders first.
  const usable = exam.unitIds.filter(u => (byUnit[u] || []).length);
  const totalPool = usable.reduce((s, u) => s + byUnit[u].length, 0);
  const alloc = {}, fr = [];
  let left = target;
  usable.forEach(u => {
    const share = byUnit[u].length / totalPool * target;
    alloc[u] = Math.min(byUnit[u].length, Math.floor(share)); left -= alloc[u];
    fr.push({ u: u, f: share - Math.floor(share) });
  });
  fr.sort((a, b) => b.f - a.f).forEach(x => { if (left > 0 && alloc[x.u] < byUnit[x.u].length) { alloc[x.u]++; left--; } });
  usable.forEach(u => { if (left > 0 && alloc[u] < byUnit[u].length) { alloc[u]++; left--; } });
  const picked = [];
  usable.forEach(u => {
    byUnit[u].map(q => ({ q: q, s: informationScore_(st.stats[q['Question ID']]), n: (st.stats[q['Question ID']] || {}).n || 0 }))
      .sort((a, b) => b.s - a.s || b.n - a.n || String(a.q['Question ID']).localeCompare(String(b.q['Question ID'])))
      .slice(0, alloc[u]).forEach(x => picked.push(x.q['Question ID']));
  });
  return { questionIds: picked, target: target, pool: all.length, pace: pace, alloc: alloc };
}

function seededShuffle_(arr, seed) {
  const a = arr.slice();
  let s = seed >>> 0 || 1;
  const rnd = () => { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; };
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); const t = a[i]; a[i] = a[j]; a[j] = t; }
  return a;
}

// ---------- student side ----------
function examVisibleTo_(exam, me) {
  if (!exam.enabled) return false;
  if (me.role !== 'student' || !exam.classCodes.length) return true;
  const enr = readTable_(course_(), 'Enrolments').filter(e => e['Student ID'] === me.id && (!e['Status'] || e['Status'] === 'Active'));
  return enr.some(e => exam.classCodes.indexOf(e['Class code']) >= 0);
}

/** Exams on the student's dashboard. */
function studentExams_(me) {
  const ss = examSheets_();
  const attempts = readTable_(ss, 'ExamAttempts').filter(a => a['Student ID'] === me.id);
  return readTable_(ss, 'Exams').map(examFromRow_).filter(e => examVisibleTo_(e, me)).map(e => {
    const a = attempts.find(x => String(x['Exam ID']) === e.id);
    return { id: e.id, title: e.title, description: e.description, duration: e.duration,
             done: !!a && truthy_(a['Submitted?']), started: !!a && !truthy_(a['Submitted?']),
             score: a && truthy_(a['Submitted?']) ? { correct: a['Score correct'], total: a['Score total'] } : null };
  });
}

function examForStudent_(examId, me) {
  const ss = examSheets_();
  const row = readTable_(ss, 'Exams').find(e => String(e['Exam ID']) === String(examId));
  if (!row) throw new Error('Exam not found.');
  const exam = examFromRow_(row);
  if (!examVisibleTo_(exam, me)) throw new Error('This exam is not open.');
  return exam;
}

/** Overview shown before starting (or the result, if already done). */
function getExam(examId) {
  const me = whoAmI_();
  const exam = examForStudent_(examId, me);
  const a = readTable_(course_(), 'ExamAttempts').find(x => String(x['Exam ID']) === exam.id && x['Student ID'] === me.id);
  if (a && truthy_(a['Submitted?'])) return { status: 'done', review: examReview_(exam, me, a) };
  if (a) { const ses = examSession_(exam, me, a); return ses.status === 'done' ? ses : { status: 'in_progress', session: ses }; }
  const plan = planExam_(exam);
  return { status: 'ready', exam: { id: exam.id, title: exam.title, description: exam.description, duration: exam.duration,
                                    questionCount: plan.questionIds.length } };
}

/** Start (or resume) an attempt. The question set is frozen at the start. */
function startExam(examId) {
  const me = whoAmI_();
  const exam = examForStudent_(examId, me);
  const ss = course_();
  return withLock_(() => {
    let a = readTable_(ss, 'ExamAttempts').find(x => String(x['Exam ID']) === exam.id && x['Student ID'] === me.id);
    if (a && truthy_(a['Submitted?'])) throw new Error('You have already submitted this exam.');
    if (!a) {
      let ids = planExam_(exam).questionIds;
      if (exam.shuffleQ) ids = seededShuffle_(ids, fnv_(me.id + ':' + exam.id + ':' + Date.now()));
      appendRow_(ss, 'ExamAttempts', { 'Exam ID': exam.id, 'Student ID': me.id, 'Started at': new Date(),
                                       'Question order': JSON.stringify(ids), 'Submitted?': false });
      a = readTable_(ss, 'ExamAttempts').find(x => String(x['Exam ID']) === exam.id && x['Student ID'] === me.id);
    }
    return examSession_(exam, me, a);
  });
}

function examSession_(exam, me, a) {
  const started = a['Started at'] instanceof Date ? a['Started at'].getTime() : Date.now();
  const remaining = Math.round(exam.duration * 60 - (Date.now() - started) / 1000);
  if (remaining < -EXAM_GRACE_SECONDS) {   // time ran out while away: submit what's there
    return { status: 'done', review: finishExam_(exam, me) };
  }
  const order = JSON.parse(a['Question order'] || '[]');
  const qs = {};
  readTable_(course_(), 'Questions').forEach(q => qs[q['Question ID']] = q);
  const answers = {};
  readTable_(course_(), 'ExamResponses').filter(r => String(r['Exam ID']) === exam.id && r['Student ID'] === me.id)
    .forEach(r => answers[r['Question ID']] = r['Selected']);
  return {
    id: exam.id, title: exam.title, remaining: Math.max(0, remaining), duration: exam.duration, answers: answers,
    questions: order.filter(id => qs[id]).map(id => {
      const q = qs[id];
      let letters = ['A', 'B', 'C', 'D'].filter(k => q['Option ' + k] !== '' && q['Option ' + k] !== null);
      if (exam.shuffleA) letters = seededShuffle_(letters, fnv_(me.id + ':' + id));
      return { id: id, text: q['Question'], options: letters.map(k => ({ key: k, text: q['Option ' + k] })) };
    }),
  };
}

/** Save or change one answer while the exam is running. */
function saveExamAnswer(examId, questionId, choice, seconds) {
  const me = whoAmI_();
  const exam = examForStudent_(examId, me);
  const ss = course_();
  return withLock_(() => {
    const a = readTable_(ss, 'ExamAttempts').find(x => String(x['Exam ID']) === exam.id && x['Student ID'] === me.id);
    if (!a || truthy_(a['Submitted?'])) throw new Error('This exam is not in progress.');
    const started = a['Started at'] instanceof Date ? a['Started at'].getTime() : 0;
    if ((Date.now() - started) / 1000 > exam.duration * 60 + EXAM_GRACE_SECONDS) throw new Error('Time is up.');
    if (JSON.parse(a['Question order'] || '[]').indexOf(questionId) < 0) throw new Error('That question is not on your exam.');
    const q = readTable_(ss, 'Questions').find(x => x['Question ID'] === questionId);
    const ok = String(choice).toUpperCase() === String(q['Correct']).trim().toUpperCase();
    const cur = readTable_(ss, 'ExamResponses').find(r => String(r['Exam ID']) === exam.id && r['Student ID'] === me.id && r['Question ID'] === questionId);
    const row = { 'Exam ID': exam.id, 'Student ID': me.id, 'Question ID': questionId, 'Selected': String(choice).toUpperCase(),
                  'Correct?': ok, 'Answered at': new Date() };
    if (cur) {
      row['Seconds taken'] = (Number(cur['Seconds taken']) || 0) + (Number(seconds) || 0);
      updateRow_(ss, 'ExamResponses', cur._row, row);
    } else {
      row['Seconds taken'] = Number(seconds) || '';
      appendRow_(ss, 'ExamResponses', row);
    }
    return true;
  });
}

function submitExam(examId) {
  const me = whoAmI_();
  const exam = examForStudent_(examId, me);
  return withLock_(() => finishExam_(exam, me));
}

function finishExam_(exam, me) {
  const ss = course_();
  const a = readTable_(ss, 'ExamAttempts').find(x => String(x['Exam ID']) === exam.id && x['Student ID'] === me.id);
  if (!a) throw new Error('No attempt to submit.');
  if (!truthy_(a['Submitted?'])) {
    const order = JSON.parse(a['Question order'] || '[]');
    const resp = readTable_(ss, 'ExamResponses').filter(r => String(r['Exam ID']) === exam.id && r['Student ID'] === me.id);
    const correct = resp.filter(r => r['Correct?'] === true && order.indexOf(r['Question ID']) >= 0).length;
    const started = a['Started at'] instanceof Date ? a['Started at'].getTime() : Date.now();
    updateRow_(ss, 'ExamAttempts', a._row, { 'Submitted at': new Date(), 'Submitted?': true, 'Score correct': correct,
      'Score total': order.length, 'Elapsed seconds': Math.min(exam.duration * 60, Math.round((Date.now() - started) / 1000)) });
  }
  const done = readTable_(ss, 'ExamAttempts').find(x => String(x['Exam ID']) === exam.id && x['Student ID'] === me.id);
  return examReview_(exam, me, done);
}

function examReview_(exam, me, a) {
  const out = { title: exam.title, correct: Number(a['Score correct']) || 0, total: Number(a['Score total']) || 0,
                elapsed: Number(a['Elapsed seconds']) || 0, showAnswers: exam.showAnswers, questions: [] };
  if (!exam.showAnswers) return out;
  const qs = {};
  readTable_(course_(), 'Questions').forEach(q => qs[q['Question ID']] = q);
  const ans = {};
  readTable_(course_(), 'ExamResponses').filter(r => String(r['Exam ID']) === exam.id && r['Student ID'] === me.id)
    .forEach(r => ans[r['Question ID']] = r['Selected']);
  out.questions = JSON.parse(a['Question order'] || '[]').filter(id => qs[id]).map(id => {
    const q = qs[id];
    return { text: q['Question'], selected: ans[id] || '', correct: String(q['Correct']).trim().toUpperCase(),
             explanation: q['Explanation'] || '', options: { A: q['Option A'], B: q['Option B'], C: q['Option C'], D: q['Option D'] } };
  });
  return out;
}

// ---------- teacher side ----------
function adminExams() {
  requireTeacher_();
  const ss = examSheets_();
  const attempts = readTable_(ss, 'ExamAttempts');
  return readTable_(ss, 'Exams').map(examFromRow_).map(e => {
    const plan = planExam_(e);
    const mine = attempts.filter(a => String(a['Exam ID']) === e.id);
    const sub = mine.filter(a => truthy_(a['Submitted?']) && !isPreviewId_(a['Student ID']));
    const avg = sub.length ? Math.round(100 * sub.reduce((s, a) => s + (Number(a['Score correct']) / Math.max(1, Number(a['Score total']))), 0) / sub.length) : null;
    return Object.assign({}, e, { plan: { count: plan.questionIds.length, pool: plan.pool, pace: plan.pace },
                                  submitted: sub.length, inProgress: mine.length - sub.length, average: avg });
  });
}

/** Preview the plan for unsaved settings, so the teacher sees the question count as they adjust. */
function adminPreviewExam(e) {
  requireTeacher_();
  const plan = planExam_({ unitIds: (e.unitIds || []).map(Number), duration: Number(e.duration) || 60,
                           grade: Number(e.grade) || 11, secOverride: Number(e.secOverride) || 0 });
  return { count: plan.questionIds.length, pool: plan.pool, pace: plan.pace };
}

function adminSaveExam(e) {
  requireTeacher_();
  const ss = examSheets_();
  if (!String(e.title || '').trim()) throw new Error('Give the exam a title.');
  if (!(e.unitIds || []).length) throw new Error('Pick at least one activity.');
  const data = {
    'Title': e.title, 'Description': e.description || '', 'Unit IDs': e.unitIds.join(','),
    'Duration (min)': Number(e.duration) || 60, 'Grade': Number(e.grade) || 11,
    'Seconds/question override': Number(e.secOverride) > 0 ? Number(e.secOverride) : '',
    'Shuffle questions': !!e.shuffleQ, 'Shuffle answers': !!e.shuffleA, 'Enabled': !!e.enabled,
    'Show answers after': e.showAnswers !== false, 'Class codes': (e.classCodes || []).join(','),
  };
  return withLock_(() => {
    const cur = e.id ? readTable_(ss, 'Exams').find(x => String(x['Exam ID']) === String(e.id)) : null;
    if (cur) updateRow_(ss, 'Exams', cur._row, data);
    else appendRow_(ss, 'Exams', Object.assign({ 'Exam ID': 'ex' + Date.now() }, data));
    return true;
  });
}

function adminDeleteExam(id) {
  const me = requireTeacher_();
  const ss = examSheets_();
  return withLock_(() => {
    archiveRows_(ss, 'ExamResponses', o => String(o['Exam ID']) === String(id), 'Exam deleted by ' + me.id);
    archiveRows_(ss, 'ExamAttempts', o => String(o['Exam ID']) === String(id), 'Exam deleted by ' + me.id);
    archiveRows_(ss, 'Exams', o => String(o['Exam ID']) === String(id), 'Exam deleted by ' + me.id);
    return true;
  });
}

/** Let one student take an exam again (their attempt is archived). */
function adminResetExamAttempt(id, studentId) {
  const me = requireTeacher_();
  const ss = examSheets_();
  return withLock_(() => {
    const test = o => String(o['Exam ID']) === String(id) && o['Student ID'] === studentId;
    archiveRows_(ss, 'ExamResponses', test, 'Exam attempt reset by ' + me.id);
    archiveRows_(ss, 'ExamAttempts', test, 'Exam attempt reset by ' + me.id);
    return true;
  });
}

/** Results and item analysis for one exam. */
function adminExamResults(id) {
  requireTeacher_();
  const ss = examSheets_();
  const names = names_();
  const attempts = readTable_(ss, 'ExamAttempts').filter(a => String(a['Exam ID']) === String(id));
  const resp = readTable_(ss, 'ExamResponses').filter(r => String(r['Exam ID']) === String(id));
  const qs = {};
  readTable_(ss, 'Questions').forEach(q => qs[q['Question ID']] = q);
  const units = {};
  readTable_(ss, 'Units').forEach(u => units[u['Unit ID']] = u['Title']);
  const pct = a => Number(a['Score total']) ? Number(a['Score correct']) / Number(a['Score total']) : 0;
  const sub = attempts.filter(a => truthy_(a['Submitted?']) && !isPreviewId_(a['Student ID'])).sort((a, b) => pct(b) - pct(a));
  // Upper and lower 27% groups for a discrimination index per question.
  const k = Math.max(1, Math.round(sub.length * 0.27));
  const upper = new Set(sub.slice(0, k).map(a => a['Student ID'])), lower = new Set(sub.slice(-k).map(a => a['Student ID']));
  const items = {};
  resp.filter(r => !isPreviewId_(r['Student ID'])).forEach(r => {
    const it = items[r['Question ID']] = items[r['Question ID']] || { n: 0, correct: 0, up: [0, 0], lo: [0, 0], secs: [], picks: { A: 0, B: 0, C: 0, D: 0 } };
    it.n++; if (r['Correct?'] === true) it.correct++;
    it.picks[r['Selected']] = (it.picks[r['Selected']] || 0) + 1;
    if (upper.has(r['Student ID'])) { it.up[1]++; if (r['Correct?'] === true) it.up[0]++; }
    if (lower.has(r['Student ID'])) { it.lo[1]++; if (r['Correct?'] === true) it.lo[0]++; }
    if (Number(r['Seconds taken']) > 0) it.secs.push(Number(r['Seconds taken']));
  });
  return {
    attempts: attempts.map(a => ({ studentId: a['Student ID'], name: isPreviewId_(a['Student ID']) ? 'Student preview (' + a['Student ID'].slice(3) + ')' : (names[a['Student ID']] || {}).name || (names[a['Student ID']] || {}).email || a['Student ID'],
      submitted: truthy_(a['Submitted?']), correct: Number(a['Score correct']) || 0, total: Number(a['Score total']) || 0,
      elapsed: Number(a['Elapsed seconds']) || 0 })).sort((a, b) => String(a.name).localeCompare(String(b.name))),
    items: Object.keys(items).map(qid => {
      const it = items[qid], q = qs[qid] || {};
      const pu = it.up[1] ? it.up[0] / it.up[1] : null, pl = it.lo[1] ? it.lo[0] / it.lo[1] : null;
      return { id: qid, text: q['Question'] || qid, unit: units[q['Unit ID']] || '', correctKey: String(q['Correct'] || '').trim().toUpperCase(),
               n: it.n, p: it.n ? it.correct / it.n : null, disc: pu !== null && pl !== null ? pu - pl : null,
               secs: median_(it.secs), picks: it.picks,
               options: { A: q['Option A'], B: q['Option B'], C: q['Option C'], D: q['Option D'] } };
    }).sort((a, b) => (a.p ?? 1) - (b.p ?? 1)),
  };
}
