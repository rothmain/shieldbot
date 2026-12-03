/**
 * Rothduino for HDSB — Apps Script web app
 * ------------------------------------------------------------
 * Course content + anonymous student work live in Rothduino_Course.
 * Names live ONLY in Rothduino_Roster. Nothing from the roster is ever sent to the AI.
 *
 * Lives inside the Rothduino_Course sheet: Extensions > Apps Script.
 * Deploy: Deploy > New deployment > Web app
 *   Execute as: Me      Who has access: Anyone within Halton District School Board
 *
 * First run: setup(), then indexImages(), then testAi() (also on the Rothduino menu in the sheet).
 */

// ---------- configuration ----------
const DEFAULTS = {
  COURSE_SHEET_ID: '',               // filled in by setup(): the sheet this script lives in
  ROSTER_SHEET_ID: '13MQAstzWyNs_tS9T7B8H5iV0xo7XpuYNmHf9qItrrYI',  // shared by every course
  IMAGES_FOLDER_ID: '',              // Drive folder holding this course's lesson images
  CREDIT: 'Adapted from "Robotics with the BOE Shield-Bot for Arduino" by Andy Lindsay, © Parallax Inc.',
  AI_PROVIDER: 'gemini_api',        // 'gemini_api' (API key) or 'vertex' (board Google Cloud project)
  GEMINI_MODEL: 'gemini-3.5-flash', // check with listGeminiModels() and change if needed
  GEMINI_API_KEY: '',               // only for gemini_api
  VERTEX_PROJECT: '',               // only for vertex
  VERTEX_LOCATION: 'northamerica-northeast1',
  PASS_PERCENT: '80',
  CODE_COOLDOWN_SECONDS: '20',
};

function cfg(key) {
  const v = PropertiesService.getScriptProperties().getProperty(key);
  return v === null || v === '' ? DEFAULTS[key] : v;
}

/** Run once from the editor. Writes any missing settings to Script Properties. */
function setup() {
  const props = PropertiesService.getScriptProperties();
  Object.keys(DEFAULTS).forEach(k => {
    // Empty values are left out: the Script Properties screen won't save a blank value.
    if (props.getProperty(k) === null && DEFAULTS[k] !== '') props.setProperty(k, DEFAULTS[k]);
  });
  if (!props.getProperty('COURSE_SHEET_ID')) {
    props.setProperty('COURSE_SHEET_ID', SpreadsheetApp.getActive().getId());
  }
  // Touch both files so the authorization prompt covers them.
  Logger.log('Course: ' + SpreadsheetApp.openById(cfg('COURSE_SHEET_ID')).getName());
  Logger.log('Roster: ' + SpreadsheetApp.openById(cfg('ROSTER_SHEET_ID')).getName());
  say_('Setup done. Next, under Project Settings > Script Properties:\n' +
       (cfg('IMAGES_FOLDER_ID') ? '' : '- set IMAGES_FOLDER_ID to the Drive folder with this course\'s images\n') +
       '- add GEMINI_API_KEY (or AI_PROVIDER = vertex and VERTEX_PROJECT).');
}

// ---------- menu in the Course sheet ----------
function onOpen() {
  SpreadsheetApp.getUi().createMenu('Rothduino')
    .addItem('Refresh app (after editing content)', 'clearCache')
    .addItem('Re-index lesson images', 'indexImages')
    .addItem('Test the AI code check', 'testAi')
    .addItem('List available Gemini models', 'listGeminiModels')
    .addSeparator()
    .addItem('First-time setup', 'setup')
    .addToUi();
}

// ---------- web app entry ----------
function doGet() {
  return HtmlService.createTemplateFromFile('Index').evaluate()
    .setTitle('Rothduino')
    .addMetaTag('viewport', 'width=device-width, initial-scale=1');
}

// ---------- sheet helpers ----------
function course_() { return SpreadsheetApp.openById(cfg('COURSE_SHEET_ID')); }
function roster_() { return SpreadsheetApp.openById(cfg('ROSTER_SHEET_ID')); }

/** Read a sheet into an array of objects keyed by header. */
function readTable_(ss, name) {
  const sh = ss.getSheetByName(name);
  if (!sh) throw new Error('Missing sheet: ' + name);
  const values = sh.getDataRange().getValues();
  const headers = values.shift().map(String);
  return values
    .filter(r => r.some(c => c !== '' && c !== null))
    .map((r, i) => {
      const o = { _row: i + 2 };
      headers.forEach((h, j) => o[h] = r[j]);
      return o;
    });
}

/** Append one row, matching object keys to the sheet's headers. */
function appendRow_(ss, name, obj) {
  const sh = ss.getSheetByName(name);
  const headers = sh.getRange(1, 1, 1, sh.getLastColumn()).getValues()[0];
  const row = headers.map(h => (h in obj ? obj[h] : ''));
  sh.getRange(sh.getLastRow() + 1, 1, 1, row.length).setValues([row]);
}

function updateRow_(ss, name, rowNum, obj) {
  const sh = ss.getSheetByName(name);
  const headers = sh.getRange(1, 1, 1, sh.getLastColumn()).getValues()[0];
  headers.forEach((h, j) => { if (h in obj) sh.getRange(rowNum, j + 1).setValue(obj[h]); });
}

function withLock_(fn) {
  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try { return fn(); } finally { lock.releaseLock(); }
}

// ---------- identity (roster stays server-side) ----------
const ID_ALPHABET = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'; // no 0/O, 1/I/L

function newId_(prefix, existing) {
  let id;
  do {
    id = prefix + '-';
    for (let i = 0; i < 6; i++) id += ID_ALPHABET[Math.floor(Math.random() * ID_ALPHABET.length)];
  } while (existing.has(id));
  return id;
}

/**
 * Returns {id, role} for the signed-in user. Staff get role 'teacher'/'admin'.
 * A new student gets a permanent RD- ID on first visit; returning students are matched by board email.
 */
function whoAmI_() {
  const email = (Session.getActiveUser().getEmail() || '').toLowerCase();
  if (!email) throw new Error('Could not read your board email. Make sure you are signed in with your HDSB account.');
  const cache = CacheService.getScriptCache();
  const cached = cache.get('who:' + email);
  if (cached) return JSON.parse(cached);

  const ss = roster_();
  const staff = readTable_(ss, 'Staff').find(s => String(s['Email']).toLowerCase() === email);
  const owner = (Session.getEffectiveUser().getEmail() || '').toLowerCase();
  let me;
  if (email === owner && !staff) {
    me = { id: 'OWNER', role: 'admin' };           // you, the person who deployed it
  } else if (staff) {
    me = { id: staff['Staff ID'], role: staff['Role'] || 'teacher' };
  } else {
    me = withLock_(() => {
      const students = readTable_(ss, 'Students');
      const found = students.find(s => String(s['Board email']).toLowerCase() === email);
      if (found) return { id: found['Student ID'], role: 'student' };
      const id = newId_('RD', new Set(students.map(s => s['Student ID'])));
      appendRow_(ss, 'Students', {
        'Student ID': id, 'Full name': '', 'Board email': email,
        'First active': new Date(), 'Status': 'Active',
      });
      return { id: id, role: 'student' };
    });
  }
  cache.put('who:' + email, JSON.stringify(me), 600);
  return me;
}

// ---------- content ----------
function outline_() {
  const cache = CacheService.getScriptCache();
  const hit = cache.get('outline');
  if (hit) return JSON.parse(hit);
  const ss = course_();
  const chapters = readTable_(ss, 'Chapters').sort((a, b) => a['Sort order'] - b['Sort order']);
  const chOrder = {};
  chapters.forEach((c, i) => chOrder[c['Chapter ID']] = i);
  const units = readTable_(ss, 'Units')
    .map(u => ({ id: u['Unit ID'], chapterId: u['Chapter ID'], title: u['Title'],
                 sort: u['Sort order'], requiresCode: u['Requires code check'] === true }))
    .sort((a, b) => (chOrder[a.chapterId] - chOrder[b.chapterId]) || (a.sort - b.sort));
  const qCount = {};
  readTable_(ss, 'Questions').forEach(q => qCount[q['Unit ID']] = (qCount[q['Unit ID']] || 0) + 1);
  units.forEach(u => u.questionCount = qCount[u.id] || 0);
  const out = {
    chapters: chapters.map(c => ({ id: c['Chapter ID'], title: c['Title'], description: c['Description'] })),
    units: units,
    tools: readTable_(ss, 'OnlineTools').map(t => ({ title: t['Title'], description: t['Description'], url: t['URL'] })),
  };
  cache.put('outline', JSON.stringify(out), 600);
  return out;
}

/** Progress and unlock state for one student (staff see everything unlocked). */
function progress_(me, outline) {
  const ss = course_();
  const pass = Number(cfg('PASS_PERCENT'));
  const latestScore = {}, verified = {}, bypass = {};
  readTable_(ss, 'QuizAttempts').filter(a => a['Student ID'] === me.id)
    .forEach(a => { // keep the highest attempt number per unit
      const u = a['Unit ID'];
      if (!latestScore[u] || a['Attempt #'] > latestScore[u].n) latestScore[u] = { n: a['Attempt #'], score: a['Score'] };
    });
  readTable_(ss, 'CodeSubmissions').filter(c => c['Student ID'] === me.id)
    .forEach(c => { if (c['Verified?'] === true) verified[c['Unit ID']] = true; });
  readTable_(ss, 'UnitBypasses').filter(b => b['Student ID'] === me.id)
    .forEach(b => bypass[b['Unit ID']] = true);

  const isStaff = me.role !== 'student';
  const state = {};
  outline.units.forEach((u, i) => {
    const score = latestScore[u.id] ? latestScore[u.id].score : null;
    const quizDone = u.questionCount === 0 || (score !== null && score >= pass);
    const codeDone = !u.requiresCode || verified[u.id] === true;
    let unlocked = i === 0 || isStaff;
    if (!unlocked) {
      const prev = outline.units[i - 1];
      unlocked = (state[prev.id].quizDone && state[prev.id].codeDone) || bypass[prev.id] === true;
    }
    state[u.id] = { unlocked: unlocked, score: score, quizDone: quizDone, codeDone: codeDone };
  });
  return state;
}

/** Called by the page: everything the dashboard needs. */
function getDashboard() {
  const me = whoAmI_();
  const outline = outline_();
  const state = progress_(me, outline);
  return {
    role: me.role, id: me.id, passPercent: Number(cfg('PASS_PERCENT')), credit: cfg('CREDIT'),
    chapters: outline.chapters.map(c => ({
      title: c.title, description: c.description,
      units: outline.units.filter(u => u.chapterId === c.id).map(u => Object.assign({}, u, state[u.id])),
    })),
    tools: outline.tools,
  };
}

/** Called by the page: one unit's lesson, quiz questions (no answers) and the student's code status. */
function getUnit(unitId) {
  unitId = Number(unitId);
  const me = whoAmI_();
  const outline = outline_();
  const state = progress_(me, outline)[unitId];
  if (!state || !state.unlocked) throw new Error('This activity is still locked.');
  const ss = course_();
  const unit = readTable_(ss, 'Units').find(u => u['Unit ID'] === unitId);
  const questions = readTable_(ss, 'Questions').filter(q => q['Unit ID'] === unitId)
    .sort((a, b) => a['Sort order'] - b['Sort order'])
    .map(q => ({ id: q['Question ID'], text: q['Question'],
                 options: { A: q['Option A'], B: q['Option B'], C: q['Option C'], D: q['Option D'] } }));
  const sub = readTable_(ss, 'CodeSubmissions')
    .find(c => c['Student ID'] === me.id && c['Unit ID'] === unitId);
  return {
    id: unitId, title: unit['Title'], requiresCode: unit['Requires code check'] === true,
    content: resolveImages_(String(unit['Content (Markdown)'])),
    questions: questions, score: state.score, passPercent: Number(cfg('PASS_PERCENT')),
    code: sub ? { code: sub['Submitted code'], verified: sub['Verified?'] === true,
                  feedback: sub['AI feedback'], tries: sub['Tries'] } : null,
  };
}

// ---------- quiz ----------
/** answers: {questionId: 'A'|'B'|'C'|'D'}, seconds: {questionId: n} */
function submitQuiz(unitId, answers, seconds) {
  unitId = Number(unitId);
  const me = whoAmI_();
  const outline = outline_();
  if (!progress_(me, outline)[unitId].unlocked) throw new Error('This activity is still locked.');
  const ss = course_();
  const qs = readTable_(ss, 'Questions').filter(q => q['Unit ID'] === unitId);
  const now = new Date();
  let correct = 0;
  const results = qs.map(q => {
    const sel = String(answers[q['Question ID']] || '');
    const ok = sel.toUpperCase() === String(q['Correct']).trim().toUpperCase();
    if (ok) correct++;
    return { id: q['Question ID'], selected: sel, correct: String(q['Correct']).trim().toUpperCase(),
             isCorrect: ok, explanation: q['Explanation'] };
  });
  const score = qs.length ? Math.round(100 * correct / qs.length) : 100;
  withLock_(() => {
    const sh = ss.getSheetByName('QuizResponses');
    const headers = sh.getRange(1, 1, 1, sh.getLastColumn()).getValues()[0];
    const rows = results.map(r => headers.map(h => ({
      'Student ID': me.id, 'Question ID': r.id, 'Unit ID': unitId, 'Selected': r.selected,
      'Correct?': r.isCorrect, 'Answered at': now, 'Seconds taken': (seconds && seconds[r.id]) || '',
    })[h] ?? ''));
    if (rows.length) sh.getRange(sh.getLastRow() + 1, 1, rows.length, headers.length).setValues(rows);
    const prev = readTable_(ss, 'QuizAttempts').filter(a => a['Student ID'] === me.id && a['Unit ID'] === unitId);
    appendRow_(ss, 'QuizAttempts', { 'Student ID': me.id, 'Unit ID': unitId,
      'Attempt #': prev.length + 1, 'Score': score, 'Attempted at': now });
  });
  return { score: score, passed: score >= Number(cfg('PASS_PERCENT')), results: results };
}

// ---------- code check ----------
/** Called by the page when a student submits code. */
function submitCode(unitId, code) {
  unitId = Number(unitId);
  const me = whoAmI_();
  code = String(code || '');
  if (code.trim().length < 10) throw new Error('Paste your full sketch first.');
  if (code.length > 20000) throw new Error('That is too long for one sketch (20,000 characters max).');

  const cache = CacheService.getScriptCache();
  const coolKey = 'cool:' + me.id;
  if (cache.get(coolKey)) throw new Error('Give it a few seconds before submitting again.');
  cache.put(coolKey, '1', Number(cfg('CODE_COOLDOWN_SECONDS')));

  const outline = outline_();
  if (!progress_(me, outline)[unitId].unlocked) throw new Error('This activity is still locked.');
  const ss = course_();
  const unit = readTable_(ss, 'Units').find(u => u['Unit ID'] === unitId);
  // A unit can carry hidden reference code (e.g. challenge solutions); otherwise use the lesson's code blocks.
  const hidden = String(unit['Reference code'] || '').trim();
  const expected = hidden ? [hidden] : extractCodeBlocks_(String(unit['Content (Markdown)']));
  if (!expected.length) throw new Error('This activity has no code to check.');

  // What is stored: names replaced. What is sent: names replaced AND comments removed.
  const stored = scrubNames_(code);
  const sent = stripComments_(stored);
  const result = evaluateCode_(sent, expected.join('\n\n---\n\n'), unit['Title']);

  withLock_(() => {
    const existing = readTable_(ss, 'CodeSubmissions')
      .find(c => c['Student ID'] === me.id && c['Unit ID'] === unitId);
    const row = { 'Student ID': me.id, 'Unit ID': unitId, 'Submitted code': stored,
                  'Verified?': result.is_verified, 'Submitted at': new Date(), 'AI feedback': result.feedback };
    if (existing) {
      // Once verified, a later failed attempt doesn't take the unlock away.
      if (existing['Verified?'] === true && !result.is_verified) row['Verified?'] = true;
      row['Tries'] = (Number(existing['Tries']) || 0) + 1;
      updateRow_(ss, 'CodeSubmissions', existing._row, row);
    } else {
      row['Tries'] = 1;
      appendRow_(ss, 'CodeSubmissions', row);
    }
  });
  return { verified: result.is_verified, feedback: result.feedback };
}

function extractCodeBlocks_(md) {
  const out = [];
  const re = /```(?:\w+)?\s*\n([\s\S]*?)```/g;
  let m;
  while ((m = re.exec(md)) !== null) { const c = m[1].trim(); if (c.length > 10) out.push(c); }
  return out;
}

/** Remove // and /* *\/ comments without touching text inside "strings" or 'c'. */
function stripComments_(src) {
  let out = '', i = 0, inStr = null;
  while (i < src.length) {
    const c = src[i], n = src[i + 1];
    if (inStr) {
      out += c;
      if (c === '\\') { out += n || ''; i += 2; continue; }
      if (c === inStr) inStr = null;
      i++;
    } else if (c === '"' || c === "'") {
      inStr = c; out += c; i++;
    } else if (c === '/' && n === '/') {
      while (i < src.length && src[i] !== '\n') i++;
    } else if (c === '/' && n === '*') {
      i += 2;
      while (i < src.length && !(src[i] === '*' && src[i + 1] === '/')) { if (src[i] === '\n') out += '\n'; i++; }
      i += 2;
    } else { out += c; i++; }
  }
  return out.replace(/[ \t]+$/gm, '').replace(/\n{3,}/g, '\n\n');
}

/** Replace any roster or staff name (or email name) with [name]. Words used in the lessons are left alone. */
function scrubNames_(text) {
  const cache = CacheService.getScriptCache();
  let pattern = cache.get('namePattern');
  if (pattern === null) {
    const ss = roster_();
    const lessons = readTable_(course_(), 'Units').map(u => u['Content (Markdown)']).join(' ').toLowerCase();
    const tokens = new Set();
    readTable_(ss, 'Students').concat(readTable_(ss, 'Staff')).forEach(p => {
      const name = String(p['Full name'] || p['Name'] || '');
      const local = String(p['Board email'] || p['Email'] || '').split('@')[0];
      name.split(/[\s\-.']+/).concat([local]).forEach(t => {
        if (t.length >= 3 && !new RegExp('\\b' + escapeRe_(t.toLowerCase()) + '\\b').test(lessons)) tokens.add(t);
      });
    });
    pattern = Array.from(tokens).sort((a, b) => b.length - a.length).map(escapeRe_).join('|');
    cache.put('namePattern', pattern, 600);
  }
  return pattern ? text.replace(new RegExp('\\b(' + pattern + ')\\b', 'gi'), '[name]') : text;
}

function escapeRe_(s) { return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); }

/** Sends ONLY code + lesson code + unit title. Returns {is_verified, feedback}. */
function evaluateCode_(studentCode, expectedCode, unitTitle) {
  const promptRow = readTable_(course_(), 'Prompts').find(p => p['Prompt key'] === 'code_evaluation_system');
  const system = String(promptRow['Prompt text'])
    .replace(/You MUST return your analysis using the provided tool\.?/i, '')
    + '\n\nReturn JSON with "is_verified" (true only if the sketch is complete, would compile and run on an Arduino, and does what the lesson asks) and "feedback" (Markdown).';
  const user = '## Lesson\n' + unitTitle +
    '\n\n## Expected/reference code from the lesson\n```cpp\n' + expectedCode + '\n```' +
    '\n\n## Student submission\n```cpp\n' + studentCode + '\n```';
  const body = {
    systemInstruction: { parts: [{ text: system }] },
    contents: [{ role: 'user', parts: [{ text: user }] }],
    generationConfig: {
      temperature: 0.2,
      responseMimeType: 'application/json',
      responseSchema: {
        type: 'OBJECT',
        properties: { is_verified: { type: 'BOOLEAN' }, feedback: { type: 'STRING' } },
        required: ['is_verified', 'feedback'],
      },
    },
  };
  const model = cfg('GEMINI_MODEL');
  let url, headers;
  if (cfg('AI_PROVIDER') === 'vertex') {
    const loc = cfg('VERTEX_LOCATION');
    url = 'https://' + loc + '-aiplatform.googleapis.com/v1/projects/' + cfg('VERTEX_PROJECT') +
          '/locations/' + loc + '/publishers/google/models/' + model + ':generateContent';
    headers = { Authorization: 'Bearer ' + ScriptApp.getOAuthToken() };
  } else {
    if (!cfg('GEMINI_API_KEY')) throw new Error('The AI key is not set up yet. Tell your teacher.');
    url = 'https://generativelanguage.googleapis.com/v1beta/models/' + model + ':generateContent';
    headers = { 'x-goog-api-key': cfg('GEMINI_API_KEY') };
  }
  const res = UrlFetchApp.fetch(url, { method: 'post', contentType: 'application/json', headers: headers,
                                        payload: JSON.stringify(body), muteHttpExceptions: true });
  if (res.getResponseCode() !== 200) {
    console.error('AI error ' + res.getResponseCode() + ': ' + res.getContentText().slice(0, 500));
    throw new Error('The code checker is busy or unavailable. Try again in a minute.');
  }
  const data = JSON.parse(res.getContentText());
  const text = data.candidates && data.candidates[0].content.parts.map(p => p.text || '').join('');
  const parsed = JSON.parse(text);
  return { is_verified: parsed.is_verified === true, feedback: String(parsed.feedback || '') };
}

// ---------- images ----------
/** Run once (and again if you add images): maps image file names in the images folder to Drive file IDs. */
function indexImages() {
  // Accept either the bare ID or the whole folder link.
  const raw = String(cfg('IMAGES_FOLDER_ID') || '').trim();
  const folderId = (raw.match(/folders\/([\w-]+)/) || [null, raw])[1];
  if (!folderId) {
    say_('IMAGES_FOLDER_ID is not set.\n\nOpen the images folder in Drive and copy the ID from its address ' +
         '(the part after /folders/). Then in Extensions > Apps Script > Project Settings > Script Properties, ' +
         'add IMAGES_FOLDER_ID with that ID and run this again.');
    return;
  }
  const map = {};
  (function walk(folder) {
    const files = folder.getFiles();
    while (files.hasNext()) {
      const f = files.next();
      if (/^image\//.test(f.getMimeType())) map[f.getName()] = f.getId();
    }
    const subs = folder.getFolders();
    while (subs.hasNext()) walk(subs.next());
  })(DriveApp.getFolderById(folderId));
  PropertiesService.getScriptProperties().setProperty('IMAGE_MAP', JSON.stringify(map));

  // Report any lesson images that weren't found.
  const missing = [];
  readTable_(course_(), 'Units').forEach(u => {
    (String(u['Content (Markdown)']).match(/(?:unit-images|\bimages)\/[^\s)"']+/g) || []).forEach(p => {
      const name = p.split('/').pop();
      if (!map[name]) missing.push(u['Title'] + ': ' + name);
    });
  });
  say_(Object.keys(map).length + ' images indexed. Missing: ' + (missing.length ? '\n' + missing.join('\n') : 'none'));
}

/** Swap old Supabase image links for inline images from Drive (works for any HDSB user, no sharing needed). */
function resolveImages_(md) {
  const map = JSON.parse(PropertiesService.getScriptProperties().getProperty('IMAGE_MAP') || '{}');
  const cache = CacheService.getScriptCache();
  // Old Lovable/Supabase links, or relative links like images/sb-p104-1.png
  return md.replace(/(?:https:\/\/[a-z0-9]+\.supabase\.co\/storage\/v1\/object\/public\/unit-images\/|\bimages\/)[^\s)"']+/g, url => {
    const name = url.split('/').pop();
    const id = map[name];
    if (!id) return url;
    const key = 'img:' + id;
    const hit = cache.get(key);
    if (hit) return hit;
    const blob = DriveApp.getFileById(id).getBlob();
    const dataUri = 'data:' + blob.getContentType() + ';base64,' + Utilities.base64Encode(blob.getBytes());
    if (dataUri.length < 95000) cache.put(key, dataUri, 21600);
    return dataUri;
  });
}

// ---------- tools for you (run from the editor) ----------
/** Sends Activity 1's reference code (with one deliberate mistake) to the AI and logs the result. */
function testAi() {
  const unit = readTable_(course_(), 'Units')[0];
  const ref = extractCodeBlocks_(String(unit['Content (Markdown)']));
  const broken = ref[0].replace('Serial.begin', 'serial.begin');
  Logger.log('Sending:\n' + stripComments_(scrubNames_(broken)));
  const r = evaluateCode_(stripComments_(broken), ref.join('\n\n---\n\n'), unit['Title']);
  say_('Verified: ' + r.is_verified + '\n\n' + r.feedback);
}

/** Lists the Gemini models your key can use (gemini_api only). */
function listGeminiModels() {
  const res = UrlFetchApp.fetch('https://generativelanguage.googleapis.com/v1beta/models?pageSize=200',
    { headers: { 'x-goog-api-key': cfg('GEMINI_API_KEY') }, muteHttpExceptions: true });
  const models = (JSON.parse(res.getContentText()).models || [])
    .filter(m => (m.supportedGenerationMethods || []).indexOf('generateContent') >= 0).map(m => m.name);
  say_(models.join('\n') || res.getContentText());
}

/** Clears cached content after you edit the Course sheet (otherwise changes show within 10 minutes). */
function clearCache() {
  CacheService.getScriptCache().removeAll(['outline', 'namePattern']);
  say_('Done. Students will see your content changes on their next page load.');
}

/** Show a message in the sheet when run from the menu; just log it when run from the editor. */
function say_(msg) {
  Logger.log(msg);
  try { SpreadsheetApp.getUi().alert(msg); } catch (e) { /* not opened from the sheet */ }
}
