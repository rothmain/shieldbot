"""Build ShieldBot_Course.xlsx (same layout as Rothduino_Course) from units.json + question files.
Usage: python3 -I sb_workbook.py BUILDDIR QDIR OUT.xlsx
"""
import glob, json, random, re, sys
from openpyxl import Workbook
from openpyxl.styles import Font, PatternFill, Alignment
from openpyxl.utils import get_column_letter
from openpyxl.worksheet.table import Table, TableStyleInfo

build, qdir, out = sys.argv[1:4]
data = json.load(open(f'{build}/units.json'))
F = 'Arial'
HDR_FILL = PatternFill('solid', start_color='1F3864')
HDR_FONT = Font(name=F, bold=True, color='FFFFFF')
BODY = Font(name=F, size=10)
CREDIT = ('Adapted from "Robotics with the BOE Shield-Bot for Arduino" by Andy Lindsay, '
          '© Parallax Inc., used under Parallax\'s terms for educational duplication with Parallax products.')

def sheet(wb, title, headers, rows, widths=None, wrap=(), idx=None):
    ws = wb.create_sheet(title, idx) if idx is not None else wb.create_sheet(title)
    ws.append(headers)
    for r in rows: ws.append(list(r))
    for c in ws[1]:
        c.fill, c.font = HDR_FILL, HDR_FONT
    for row in ws.iter_rows(min_row=2):
        for c in row:
            c.font = BODY
            c.alignment = Alignment(vertical='top', wrap_text=headers[c.column - 1] in wrap)
            if isinstance(c.value, str) and c.value.startswith('='):
                c.data_type = 's'
    for i, h in enumerate(headers, 1):
        ws.column_dimensions[get_column_letter(i)].width = (widths or {}).get(h, max(12, min(40, len(h) + 4)))
    ws.freeze_panes = 'A2'
    if ws.max_row > 1:
        t = Table(displayName=re.sub(r'\W', '', title), ref=f'A1:{get_column_letter(len(headers))}{ws.max_row}')
        t.tableStyleInfo = TableStyleInfo(name='TableStyleLight9', showRowStripes=True)
        ws.add_table(t)
    return ws

def full_sketches(md):
    return [b.strip() for b in re.findall(r'```cpp\n(.*?)```', md, re.S) if 'void setup' in b and 'void loop' in b]

# ---------- chapters + units ----------
chapters = [(int(k), v) for k, v in data['chapters'].items()]
units, unit_rows = data['units'], []
sort_in_ch = {}
for i, u in enumerate(units):
    uid = i + 1
    u['uid'] = uid
    sort_in_ch[u['chapter']] = sort_in_ch.get(u['chapter'], 0) + 1
    title = u['title'] if u['kind'] != 'intro' else f"Chapter {u['chapter']} Introduction"
    ref = ''
    if u['kind'] == 'challenges':
        sols = full_sketches(u['solutions'])
        ref = '\n\n---\n\n'.join(sols)
        requires = bool(sols)
    else:
        requires = bool(full_sketches(u['md']))
    unit_rows.append((uid, u['chapter'], title, sort_in_ch[u['chapter']], requires, u['md'], ref,
                      u['solutions'] or ''))

# ---------- questions (options shuffled so the answer isn't always A) ----------
q_rows = []
n = 0
for f in sorted(glob.glob(f'{qdir}/ch*.txt'), key=lambda p: int(re.search(r'ch(\d+)', p).group(1))):
    for ln in open(f, encoding='utf-8'):
        ln = ln.rstrip('\n')
        if not ln.strip(): continue
        p = [x.replace('{OR}', '||') for x in ln.split('|')]
        ui, q, opts, correct, exp = int(p[0]), p[1], p[2:6], p[6], p[7]
        n += 1
        right = opts['ABCD'.index(correct)]
        rnd = random.Random(f'sbq-{n}')
        rnd.shuffle(opts)
        new_correct = 'ABCD'[opts.index(right)]
        q_rows.append([f'sbq-{n:04d}', units[ui]['uid'], q, *opts, new_correct, exp, n])
# per-unit sort order
seen = {}
for r in q_rows:
    seen[r[1]] = seen.get(r[1], 0) + 1
    r[9] = seen[r[1]]

prompt = (
    "You are a friendly, encouraging Arduino/programming teacher reviewing a student's code submission for the BOE Shield-Bot robot.\n\n"
    "You will receive:\n- The student's submitted code\n- The expected/reference code from the lesson (sometimes several sketches separated by ---)\n- The unit/lesson title for context\n\n"
    "Your job is to analyze the student's code and determine:\n"
    "1. Whether it is correct (functionally equivalent to the expected code). If several reference sketches are given, matching any one of them is enough.\n"
    "2. Ensure the code will run on the Arduino in the submitted form as a complete program (sketch).\n"
    "3. Provide constructive feedback.\n"
    "4. Do not give direct answers as to how to fix the code, rather provide clues as to how to fix it.\n"
    "5. If the code is not sufficient, use the feedback heading \"More work is needed.\"\n"
    "6. Give the student the information they need to be successful in completing the task.\n\n"
    "CRITICAL FEEDBACK FORMAT - Use the \"feedback sandwich\" approach:\n"
    "1. Start with POSITIVE feedback - what the student did well, correct concepts used, good practices\n"
    "2. If there are issues, provide CONSTRUCTIVE criticism - specific things to fix, but framed helpfully\n"
    "3. End with MORE POSITIVE encouragement and clear next steps\n\n"
    "Use markdown formatting. Keep feedback concise but warm (3-5 short paragraphs max)."
)

wb = Workbook()
ws = wb.active; ws.title = 'README'
ws['A1'] = 'Shield-Bot Course Workbook'; ws['A1'].font = Font(name=F, bold=True, size=14)
lines = [
    ('Credit', CREDIT),
    ('Purpose', 'Course content and anonymous student work for the Shield-Bot course. Students appear only as RD- IDs from the shared Rothduino Roster, so one ID follows a student across both courses.'),
    ('Content', f'{len(chapters)} chapters, {len(units)} units, {len(q_rows)} quiz questions. Lessons are Markdown; example sketches were checked against Parallax\'s published example code.'),
    ('Reference code', 'Hidden from students. Used by the AI code check for "Summary and Challenges" units (the book\'s project solutions). Solutions column keeps the book\'s full answer key for you.'),
    ('Images', 'Lessons reference images/sb-pNNN-N.png. Upload the images zip to a Drive folder and set IMAGES_FOLDER_ID to it, then run Rothduino > Re-index lesson images.'),
    ('Quiz questions', 'Drafted from the lesson text for teacher review. Answer positions are shuffled.'),
    ('Student data', 'Enrolments, QuizResponses, QuizAttempts, CodeSubmissions, UnitFeedback and UnitBypasses start empty.'),
]
for i, (k, v) in enumerate(lines, 3):
    ws.cell(i, 1, k).font = Font(name=F, bold=True)
    c = ws.cell(i, 2, v); c.font = Font(name=F); c.alignment = Alignment(wrap_text=True, vertical='top')
ws.column_dimensions['A'].width = 18; ws.column_dimensions['B'].width = 110

sheet(wb, 'Chapters', ['Chapter ID', 'Title', 'Description', 'Sort order'],
      [(k, v, '', k) for k, v in sorted(chapters)], widths={'Title': 44, 'Description': 50})
sheet(wb, 'Units', ['Unit ID', 'Chapter ID', 'Title', 'Sort order', 'Requires code check', 'Content (Markdown)',
                    'Reference code', 'Solutions (teacher only)'], unit_rows,
      widths={'Title': 46, 'Content (Markdown)': 70, 'Reference code': 40, 'Solutions (teacher only)': 40})
sheet(wb, 'Questions', ['Question ID', 'Unit ID', 'Question', 'Option A', 'Option B', 'Option C', 'Option D', 'Correct',
                        'Explanation', 'Sort order'], q_rows,
      widths={'Question': 50, 'Explanation': 50, 'Option A': 26, 'Option B': 26, 'Option C': 26, 'Option D': 26},
      wrap=('Question',))
sheet(wb, 'OnlineTools', ['Tool ID', 'Title', 'Description', 'URL', 'Sort order'], [
    ('t1', 'Arduino Language Reference', 'Functions, data types and libraries', 'https://www.arduino.cc/reference/en/', 1),
    ('t2', 'Parallax Shield-Bot tutorial', 'The original online tutorial and example code downloads',
     'https://learn.parallax.com/courses/robotics-with-the-board-of-education-shield-for-arduino/', 2),
], widths={'Title': 30, 'Description': 50, 'URL': 60})
sheet(wb, 'Prompts', ['Prompt key', 'Label', 'Prompt text', 'Updated'],
      [('code_evaluation_system', 'Code Evaluation System Prompt', prompt, None)],
      widths={'Prompt key': 26, 'Label': 30, 'Prompt text': 100}, wrap=('Prompt text',))
sheet(wb, 'Classes', ['Class code', 'Course code', 'Grade', 'School year', 'Semester'], [])
sheet(wb, 'Enrolments', ['Student ID', 'Class code', 'Start', 'Status'], [])
sheet(wb, 'QuizResponses', ['Student ID', 'Question ID', 'Unit ID', 'Selected', 'Correct?', 'Answered at', 'Seconds taken'], [])
sheet(wb, 'QuizAttempts', ['Student ID', 'Unit ID', 'Attempt #', 'Score', 'Attempted at'], [])
sheet(wb, 'CodeSubmissions', ['Student ID', 'Unit ID', 'Submitted code', 'Verified?', 'Tries', 'Submitted at', 'AI feedback'], [],
      widths={'Submitted code': 60, 'AI feedback': 60})
sheet(wb, 'UnitFeedback', ['Student ID', 'Unit ID', 'Feedback', 'Created'], [], widths={'Feedback': 70})
sheet(wb, 'UnitBypasses', ['Student ID', 'Unit ID', 'Bypassed by', 'Reason', 'Created'], [], widths={'Reason': 50})
sheet(wb, 'Exams', ['Exam ID', 'Title', 'Description', 'Unit IDs', 'Duration (min)', 'Grade', 'Seconds/question override',
                    'Shuffle questions', 'Shuffle answers', 'Enabled'], [])

ws = wb.create_sheet('Summary', 1)
hdr = ['Unit ID', 'Title', 'Questions', 'Quiz answers', '% correct', 'Code submissions', 'Verified', 'Avg tries', 'Bypasses', 'Feedback notes']
ws.append(hdr)
for c in ws[1]: c.fill, c.font = HDR_FILL, HDR_FONT
for i in range(len(units)):
    r = i + 2
    ws[f'A{r}'] = f'=Units!A{r}'
    ws[f'B{r}'] = f'=Units!C{r}'
    ws[f'C{r}'] = f'=COUNTIF(Questions!B:B,A{r})'
    ws[f'D{r}'] = f'=COUNTIF(QuizResponses!C:C,A{r})'
    ws[f'E{r}'] = f'=IF(D{r}=0,"",COUNTIFS(QuizResponses!C:C,A{r},QuizResponses!E:E,TRUE)/D{r})'
    ws[f'F{r}'] = f'=COUNTIF(CodeSubmissions!B:B,A{r})'
    ws[f'G{r}'] = f'=COUNTIFS(CodeSubmissions!B:B,A{r},CodeSubmissions!D:D,TRUE)'
    ws[f'H{r}'] = f'=IF(F{r}=0,"",AVERAGEIF(CodeSubmissions!B:B,A{r},CodeSubmissions!E:E))'
    ws[f'I{r}'] = f'=COUNTIF(UnitBypasses!B:B,A{r})'
    ws[f'J{r}'] = f'=COUNTIF(UnitFeedback!B:B,A{r})'
    ws[f'E{r}'].number_format = '0.0%'; ws[f'H{r}'].number_format = '0.0'
    for c in ws[r]: c.font = BODY
for i, w in enumerate([9, 46, 11, 13, 11, 17, 10, 10, 10, 15], 1):
    ws.column_dimensions[get_column_letter(i)].width = w
ws.freeze_panes = 'A2'
wb.save(out)
req = sum(1 for r in unit_rows if r[4])
print('units', len(unit_rows), 'code-check units', req, 'questions', len(q_rows),
      'answer spread', {k: sum(1 for r in q_rows if r[7] == k) for k in 'ABCD'})
print('max cell', max(len(r[5]) for r in unit_rows), max(len(r[7]) for r in unit_rows))
