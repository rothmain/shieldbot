"""Find figure regions (raster images + vector drawings) on each page and render them.
Usage: python3 -I sb_figures.py PDF OUTDIR [pages...]
Writes OUTDIR/figs/*.png and OUTDIR/figs.json: {page: [{file, rect, before_text}]}
"""
import json, os, sys
import pymupdf

pdf, out = sys.argv[1], sys.argv[2]
only = [int(x) for x in sys.argv[3:]]
os.makedirs(f'{out}/figs', exist_ok=True)
doc = pymupdf.open(pdf)

def is_mono(font):
    f = font.lower()
    return 'courier' in f or 'mono' in f or 'consol' in f

def body_text(s, lab):
    # a long line of prose that merely sits beside the figure; keep it out
    return len(s[2]) > 40

def merge(rects, pad=8):
    rects = [pymupdf.Rect(r) for r in rects]
    changed = True
    while changed:
        changed = False
        outl = []
        while rects:
            r = rects.pop()
            grown = pymupdf.Rect(r.x0 - pad, r.y0 - pad, r.x1 + pad, r.y1 + pad)
            for o in outl:
                if grown.intersects(o):
                    o |= r; changed = True; break
            else:
                outl.append(r)
        rects = outl
    return rects

result = {}
for pno in range(8, len(doc)):
    if only and pno + 1 not in only:
        continue
    page = doc[pno]
    H, W = page.rect.height, page.rect.width
    body = pymupdf.Rect(0, 45, W, H - 45)           # skip running header/footer
    spans = []
    for b in page.get_text('dict')['blocks']:
        for l in b.get('lines', []):
            for s in l['spans']:
                if s['text'].strip():
                    spans.append((pymupdf.Rect(s['bbox']), s['font'], s['text']))
    cand = []
    for info in page.get_image_info():
        r = pymupdf.Rect(info['bbox']) & body
        if r.width > 20 and r.height > 20:
            cand.append(r)
    try:
        draws = [d for d in page.get_drawings()
                 if not (d['rect'].width > W * 0.9 and d['rect'].height > H * 0.9)]
        clusters = page.cluster_drawings(drawings=draws) if draws else []
    except Exception:
        clusters = []
    for r in clusters:
        r = pymupdf.Rect(r) & body
        if r.width < 25 or r.height < 25:
            continue
        inside = [s for s in spans if r.contains(s[0])]
        chars = sum(len(s[2]) for s in inside)
        mono = sum(len(s[2]) for s in inside if is_mono(s[1]))
        if chars and mono / chars > 0.5:        # shaded code box
            continue
        if chars > 600:                          # text box / table, not a figure
            continue
        if r.width > W * 0.8 and r.height > H * 0.6:
            continue
        cand.append(r)
    figs = []
    for i, r in enumerate(sorted(merge(cand), key=lambda r: (r.y0, r.x0))):
        if r.width < 40 or r.height < 30:
            continue
        # include labels sitting just around the figure
        lab = pymupdf.Rect(r)
        lab.x0, lab.x1 = min(lab.x0, 48), max(lab.x1, W - 48)   # full text width keeps side labels
        for _ in range(3):
            zone = pymupdf.Rect(lab.x0 - 70, lab.y0 - 16, lab.x1 + 70, lab.y1 + 16)
            for s in spans:
                if not is_mono(s[1]) and len(s[2]) < 45 and zone.intersects(s[0]) and s[0].height < 16 \
                        and not body_text(s, lab) and body.contains(s[0]):
                    lab |= s[0]
        lab = (lab + (-3, -3, 3, 3)) & body
        name = f'sb-p{pno + 1:03d}-{i + 1}.png'
        page.get_pixmap(clip=lab, dpi=130).save(f'{out}/figs/{name}')
        above = [s for s in spans if s[0].y1 <= lab.y0 + 2 and not lab.contains(s[0])]
        above.sort(key=lambda s: (s[0].y1, s[0].x0))
        before = ' '.join(s[2] for s in above[-4:]).strip()
        figs.append({'file': name, 'rect': list(lab), 'before': before})
    if figs:
        result[pno + 1] = figs
json.dump(result, open(f'{out}/figs.json', 'w'), indent=1)
print(sum(len(v) for v in result.values()), 'figures on', len(result), 'pages')


def trim_whitespace(folder):
    """Crop away empty white margins around each rendered figure."""
    import glob
    from PIL import Image, ImageChops
    for f in glob.glob(f'{folder}/*.png'):
        im = Image.open(f).convert('RGB')
        diff = ImageChops.difference(im, Image.new('RGB', im.size, (255, 255, 255)))
        box = diff.convert('L').point(lambda v: 255 if v > 12 else 0).getbbox()
        if box:
            pad = 8
            box = (max(0, box[0] - pad), max(0, box[1] - pad), min(im.width, box[2] + pad), min(im.height, box[3] + pad))
            im.crop(box).save(f)


trim_whitespace(f'{out}/figs')
