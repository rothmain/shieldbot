"""Turn pages.json (pymupdf4llm output) into cleaned per-unit Markdown.
Usage: python3 -I sb_segment.py CONVDIR REFSKETCHDIR OUTDIR
Writes OUTDIR/units.json and OUTDIR/images/*.png
"""
import json, os, re, shutil, sys, glob

conv, refdir, out, figdir = sys.argv[1:5]
pages = json.load(open(f'{conv}/pages.json'))
figs = {int(k): v for k, v in json.load(open(f'{figdir}/figs.json')).items()}

def place_figures(pno, md):
    """Drop the layout engine's images on pages we have our own figures for; insert ours after the text above them."""
    if pno not in figs:
        return md
    md = re.sub(r'!\[[^\]]*\]\([^)]*\)\n?', '', md)
    for f in reversed(figs[pno]):
        tag = f'\n\n![](images/{f["file"]})\n\n'
        words = re.findall(r'[A-Za-z0-9]+', f['before'])[-4:]
        pos = None
        if words:
            m = None
            for m in re.finditer(r'[\W_]*'.join(map(re.escape, words)), md):
                break
            if m:
                nxt = md.find('\n\n', m.end())
                pos = len(md) if nxt < 0 else nxt
        if pos is None:
            pos = 0
        md = md[:pos] + tag + md[pos:]
    return md
os.makedirs(f'{out}/images', exist_ok=True)

# ---------- official sketches (Parallax example code) ----------
official = {}
for f in glob.glob(f'{refdir}/**/*.ino', recursive=True):
    name = os.path.splitext(os.path.basename(f))[0]
    src = open(f, encoding='latin-1').read().replace('\r\n', '\n').replace('\t', '  ').rstrip() + '\n'
    official[name.lower()] = src

# ---------- page-level cleanup ----------
FOOTERS = [
    r'^\s*#*\s*\**\s*Chapter \d+\s*•[^\n]*$',
    r'^\s*#*\s*\**[^\n]*•\s*Chapter \d+\s*\**\s*$',
    r'^\s*\d+\s*•\s*Robotics with the BOE Shield-Bot\s*$',
    r'^\s*Robotics with the BOE Shield-Bot\s*•\s*\d+\s*$',
    r'^\s*Chapter \d+\s*•\s*[^\n]*$',
    r'^\s*[^\n]*•\s*Chapter \d+\s*$',
]
def clean_page(t):
    t = re.sub(r'<!-- Start of picture text -->.*?<!-- End of picture text -->', '', t, flags=re.S)
    for f in FOOTERS:
        t = re.sub(f, '', t, flags=re.M)
    return t

text = ''
for p in pages:
    if p['page'] < 9:      # cover, legal, TOC
        continue
    text += f'\n<!--page {p["page"]}-->\n' + clean_page(place_figures(p['page'], p['text']))
text = text.replace('The Daniel Rothmain Shield-Bot robot is the focus of the activities and projects in this book.', '')
text = re.sub(r'Daniel Rothmain', 'Parallax', text)
FIXES = {
    r'The robot\?s Board of Education Shield mounts.*?underneath the Board of Education Shield\.':
        'The robot’s Board of Education Shield mounts on a metal chassis along with servo motors, wheels, and a battery pack.  An Arduino Uno module—the programmable brain—plugs in underneath the BOE Shield.',
    r'Ph\*\* \*\*~~ot~~ otransistor': 'Phototransistor',
    r'capacit ~~or~~ in ~~this~~ circuit as a tiny re <mark>ch</mark> argeable battery, and think of each phototransistor as ~~a~~ light- <mark>cont</mark> rolled':
        'capacitor in this circuit as a tiny rechargeable battery, and think of each phototransistor as a light-controlled',
    r'drain ~~th~~ rough': 'drain through',
    r'in ~~tu~~ rn depends': 'in turn depends',
    r'sel ~~e~~ cted': 'selected',
}
for a, b in FIXES.items():
    text = re.sub(a, b, text, flags=re.S)

# ---------- images: rename + collect ----------
used_images = set()
def img_sub(m):
    src = m.group(1)
    base = os.path.basename(src)
    if src.startswith('images/sb-p'):
        used_images.add((base, base)); return m.group(0)
    new = 'sb-' + base.replace('src.pdf-', '')
    used_images.add((base, new))
    return f'![]({"images/" + new})'
text = re.sub(r'!\[[^\]]*\]\(([^)]+)\)', img_sub, text)

# ---------- code tables -> fenced code ----------
def cell_lines(cell):
    cell = cell.strip()
    parts = re.split(r'<br>', cell)
    lines = []
    for p in parts:
        p = p.strip()
        p = re.sub(r'^`(.*)`$', r'\1', p)
        p = p.replace('`', '')
        lines.append(p)
    return lines

def table_to_code(block):
    rows = [r for r in block.strip().split('\n') if r.strip().startswith('|')]
    rows = [r for r in rows if not re.match(r'^\|[\s\-|:]+\|$', r.strip())]
    lines = []
    for r in rows:
        cells = r.strip().strip('|').split('|')
        cols = [cell_lines(c) for c in cells]
        n = max(len(c) for c in cols)
        for i in range(n):
            segs = [c[i] for c in cols if i < len(c) and c[i]]
            lines.append('  '.join(segs))
    return '```cpp\n' + '\n'.join(lines) + '\n```'

def is_code_table(block):
    cells = re.findall(r'\|([^|\n]*)', block)
    cells = [c.strip() for c in cells if c.strip() and not re.match(r'^[\-:]+$', c.strip())]
    if not cells: return False
    codeish = sum(1 for c in cells if c.startswith('`') or c.startswith('<br>`'))
    return codeish / len(cells) >= 0.6

def tables(t):
    out, buf = [], []
    for line in t.split('\n'):
        if line.strip().startswith('|'):
            buf.append(line); continue
        if buf:
            blk = '\n'.join(buf)
            out.append(table_to_code(blk) if is_code_table(blk) else blk)
            buf = []
        out.append(line)
    if buf:
        blk = '\n'.join(buf); out.append(table_to_code(blk) if is_code_table(blk) else blk)
    return '\n'.join(out)
text = tables(text)

# ---------- merge code fences split by page breaks / table pieces ----------
_ln, _in = [], False
for line in text.split('\n'):
    if line.strip().startswith('```'):
        line = '```' if _in else '```cpp'
        _in = not _in
    _ln.append(line)
text = '\n'.join(_ln)
def fix_header(m):
    lines = []
    for l in m.group(1).split('\n'):
        l = l.strip()
        if not l: continue
        l = re.sub(r'^(?:[-*>]|\d+\.)\s*', '', l).strip()
        l = l.strip('`').strip()
        if l in ('/', '*/', '/*'): l = '*/' if l != '/*' else l
        lines.append(l if l == '*/' else '  ' + l)
    if lines and lines[-1] != '*/': lines.append('*/')
    return '```cpp\n/*\n' + '\n'.join(lines) + '\n```\n```cpp\n'
text = re.sub(r'```cpp\n/\*?\s*\n```\s*\n((?:[ \t]*(?:[-*>]|\d+\.)[^\n]*\n\s*)+?)(?:<!--page \d+-->\s*)*```cpp\n', fix_header, text)
merge = re.compile(r'\n```\s*(?:\n|<!--page \d+-->)*\s*```cpp\n')
while True:
    new = merge.sub('\n', text)
    if new == text: break
    text = new

# ---------- normalise code: indent by braces, align comments, swap in official sketches ----------
stats = {'official': 0, 'reindented': 0}
def fix_code(m):
    body = m.group(1)
    first = '\n'.join(body.strip().split('\n')[:3])
    sk = re.search(r'Robotics with the BOE Shield\s*[-–]\s*(\w+)', first)
    if sk:
        key = sk.group(1).lower()
        cands = [k for k in official if k == key] or [k for k in official if k.startswith(key) and len(key) >= 6]
        if len(cands) == 1:
            stats['official'] += 1
            return '```cpp\n' + official[cands[0]] + '```'
    lines = [l.rstrip() for l in body.split('\n')]
    while lines and not lines[-1].strip(): lines.pop()
    while lines and not lines[0].strip(): lines.pop(0)
    depth, outl = 0, []
    for l in lines:
        s = l.strip()
        code, _, com = s.partition('//') if not s.startswith('//') else ('', '', s[2:])
        code = code.rstrip()
        if code.startswith('}'): depth = max(0, depth - 1)
        ind = '  ' * depth
        if s.startswith('//'):
            outl.append((ind + s, None))
        elif com:
            outl.append((ind + code, '//' + com))
        else:
            outl.append((ind + code, None))
        opens = code.count('{') - code.count('}') + (1 if code.startswith('}') else 0)
        depth = max(0, depth + opens)
    width = min(44, max([len(c) for c, k in outl if k] + [0]) + 2)
    res = [(c.ljust(width) + k) if k else c for c, k in outl]
    stats['reindented'] += 1
    return '```cpp\n' + '\n'.join(res) + '\n```'
text = re.sub(r'```cpp\n(.*?)```', fix_code, text, flags=re.S)

# ---------- split into units ----------
heads = list(re.finditer(r'^#+\s*\**\s*(Chapter (\d+)\. [^*\n]+|Activity (\d+): [^*\n]+|Chapter (\d+) (Summary|Challenges))\s*\**\s*$', text, flags=re.M))
units, chapters = [], {}
cur_ch = None
for i, h in enumerate(heads):
    seg = text[h.start(): heads[i + 1].start() if i + 1 < len(heads) else len(text)]
    title = re.sub(r'\s+', ' ', h.group(1)).strip()
    if h.group(2):
        cur_ch = int(h.group(2)); chapters[cur_ch] = title.split('. ', 1)[1]
        kind = 'intro'; title = 'Introduction'
    elif h.group(3):
        kind = 'activity'
    else:
        kind = h.group(5).lower(); cur_ch = int(h.group(4))
    if title.lower().startswith('index'): break
    units.append({'chapter': cur_ch, 'kind': kind, 'title': title, 'md': seg})

# drop the index at the end of the book
if units and re.search(r'^#+\s*\**Index', units[-1]['md'], flags=re.M):
    units[-1]['md'] = re.split(r'^#+\s*\**Index\**\s*$', units[-1]['md'], flags=re.M)[0]

# merge each Summary into that chapter's Challenges unit
merged = []
for u in units:
    if u['kind'] == 'summary':
        u['kind'] = 'challenges'; u['title'] = f"Chapter {u['chapter']} Summary and Challenges"
        merged.append(u)
    elif u['kind'] == 'challenges' and merged and merged[-1]['kind'] == 'challenges' and merged[-1]['chapter'] == u['chapter']:
        merged[-1]['md'] += '\n' + u['md']
    else:
        merged.append(u)
units = merged

# split solutions out of challenges (kept as hidden reference, not shown to students)
for u in units:
    u['solutions'] = ''
    if u['kind'] == 'challenges':
        parts = re.split(r'^(#+\s*\**\s*(?:Question|Exercise|Project) Solutions\s*\**\s*)$', u['md'], flags=re.M)
        if len(parts) > 1:
            body, sol = parts[0], ''
            for j in range(1, len(parts), 2):
                sol += parts[j] + parts[j + 1]
            # keep non-solution headings that follow (e.g. "Projects") in the body
            u['md'], u['solutions'] = body, sol

def finalize(md):
    md = re.sub(r'<!--page \d+-->\n?', '', md)
    md = re.sub(r'\n{3,}', '\n\n', md).strip() + '\n'
    return md
for u in units:
    u['md'] = finalize(u['md']); u['solutions'] = finalize(u['solutions']) if u['solutions'] else ''
    u['code_blocks'] = len(re.findall(r'```cpp', u['md']))

for base, new in used_images:
    src = f'{figdir}/figs/{base}' if base.startswith('sb-p') else f'{conv}/img/{base}'
    if os.path.exists(src): shutil.copy(src, f'{out}/images/{new}')

json.dump({'chapters': chapters, 'units': units}, open(f'{out}/units.json', 'w'), indent=1)
print('chapters', chapters)
print('units', len(units), stats, 'images', len(used_images))
for u in units:
    print(u['chapter'], u['kind'][:5], u['title'][:55].ljust(55), len(u['md']), 'code', u['code_blocks'], 'sol', len(u['solutions']))
