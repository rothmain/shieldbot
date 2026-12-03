"""Convert the Shield-Bot PDF to per-page Markdown + images. Usage: python3 -I sb_convert.py PDF OUTDIR"""
import json, sys, time, pymupdf, pymupdf4llm

pdf, out = sys.argv[1], sys.argv[2]
doc = pymupdf.open(pdf)
t = time.time()
chunks = pymupdf4llm.to_markdown(
    doc, page_chunks=True, write_images=True, image_path=f'{out}/img', image_format='png', dpi=120,
    use_ocr=False, header=False, footer=False,
)
pages = [{'page': c['metadata'].get('page_number', i + 1), 'text': c['text']} for i, c in enumerate(chunks)]
json.dump(pages, open(f'{out}/pages.json', 'w'))
print(len(pages), 'pages in', round(time.time() - t), 's')
