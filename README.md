# Shield-Bot Course (HDSB)

A Google Sheets + Apps Script learning app for the BOE Shield-Bot robot. It's built on the same
engine as Rothduino: lessons, quizzes, and AI feedback on students' Arduino code.

> **Credit:** Lesson content is adapted from *Robotics with the BOE Shield-Bot for Arduino* by
> Andy Lindsay, © Parallax Inc. It is used under Parallax's terms for educational duplication
> with Parallax products, with students charged no more than the cost of duplication.
> Example sketches match Parallax's published example code.

## What's here

| Folder | Contents |
| --- | --- |
| `apps-script/` | `Code.gs`, `Admin.gs`, `Index.html`, `AdminView.html`, `Review.html`, `appsscript.json`: the same script as Rothduino (it serves whichever course sheet it's bound to) |
| `content/lessons/` | 58 lessons as Markdown: 8 chapters, each with an Introduction, its Activities and a Summary and Challenges unit |
| `content/questions/` | Quiz questions, one file per chapter (`unit|question|A|B|C|D|correct|explanation`) |
| `content/solutions/` | The book's challenge solutions (teacher only; used as hidden reference code for the AI check) |
| `content/images/` | Lesson figures, referenced as `images/sb-pNNN-N.png` |
| `tools/` | The conversion pipeline (below) |

No student data is kept in this repository.

## Setup (HDSB account)

1. Upload `ShieldBot_Course.xlsx` to your HDSB Drive and open it as a Google Sheet.
2. Unzip the images into a Drive folder (for example `ShieldBot_Images`).
3. In the sheet, go to Extensions > Apps Script and paste in the six files from `apps-script/` (`Index`, `AdminView` and `Review` are HTML files).
4. Reload the sheet and run **Rothduino > First-time setup**. This links the script to the sheet and the shared Roster.
5. In Script Properties, set `IMAGES_FOLDER_ID` to the images folder, plus the AI settings (same as Rothduino).
6. Run **Re-index lesson images**, then **Test the AI code check**.
7. Deploy > Web app: execute as **Me**, access **Anyone within Halton District School Board**.

Students keep the same `RD-` ID as in Rothduino, because both courses share one Roster.
See the Rothduino `hdsb-apps-script/README.md` for how the AI code check follows the HDSB GenAI guidelines
(teacher review, AI consent column, labelling).

## Rebuilding the content from the PDF

```sh
python3 -I tools/sb_convert.py book.pdf conv            # PDF -> per-page Markdown
python3 -I tools/sb_figures.py book.pdf figs            # figures rendered from each page
python3 -I tools/sb_segment.py conv SKETCHES build figs # split into units, fix code, place figures
python3 -I tools/sb_workbook.py build content/questions ShieldBot_Course.xlsx
```

`SKETCHES` is a folder of Parallax's example `.ino` files; matching sketches replace the
PDF-extracted code so the reference code is exact.

Needs `pymupdf`, `pymupdf4llm`, `openpyxl` and `Pillow`.
