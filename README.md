# Osteon

Personal study app for surgical anatomy. Plain HTML, CSS and JavaScript, no framework. `tools/build-web.py` makes the app that is published.

| Path | What it holds |
|---|---|
| `js/schema.js` | Regions and entry types. Field flags (`card`, `quiz`, `list`) drive the atlas, editor, flashcards and quiz |
| `data/*.js` | Anatomy content only |
| `js/store.js` | Saves on the device |
| `js/web.js` | Offline copy, plate pictures, and sync through a private GitHub repository |
| `SYNC.md` | How sync, conflicts and backups work, and what the token's storage cannot protect |
| `js/srs.js` | Spaced repetition scheduling. Fields added in 5.0 (`last`, `n`, `bad`, `since`) are optional, so older records need no conversion |
| `js/questions.js` | Multiple-choice questions by topic, written from the entries and their links |
| `js/results.js`, `js/stats.js` | Saved quizzes, and the progress page with what to revise |
| `js/viewer.js` | The 3D body: camera, layers, picking, labels |
| `js/explore.js` | Explorer screen, walk-throughs and 3D quiz |
| `js/link.js`, `data/links.js` | Connect words in the text to parts of the 3D model |
| `js/plates.js` | Atlas pages and cover-the-label plates |
| `js/skeleton.js` | Flat region map, used only where 3D is unavailable |
| `data/refs.js` | Sobotta and Yokochi page numbers |
| `data/db.js` | Other names, class, blood supply, variations, subspecialties and later entries, each with its source |
| `data/practice.js` | Clinical anatomy: mechanism, assessment and imaging of injuries, purpose and limits of tests, what is lost with a nerve or vessel, the imaging entries, and the studies behind the figures |
| `data/approach.js` | Surgical approaches: the learning fields, 13 later approaches, the structures on each side of the way in, sources |
| `data/pictures.js`, `images/` | Films and scans from open-access papers, each with its caption, authors, DOI and licence |
| `js/relate.js` | Works out relationships from the entries' own text, and ranks search |
| `models/*` | 3D geometry, built by `tools/build-models.mjs` and packed by `tools/pack-models.mjs`. `js/mesh.js` reads it |
| `js/mri.js`, `css/mri.css` | The MRI workstation: viewer, study list, reading panel, own DICOM files |
| `data/mri.js` | MRI studies, structures, signs, checklists and sequences, written by hand |
| `data/mri-series.js`, `mri/` | Slices and their geometry, made by `tools/build-mri.py` from the open archives |
| `tools/mri-marks/` | The hand marks behind the MRI outlines, with the steps to correct one |
| `tools/check-mri.js` | The MRI workstation in a browser: scrolling, tools, planes, outlines, files, offline. Run after `tools/build-web.py` |
| `tools/check-all.js` | Runs every check below, three at a time. Browser checks need Playwright |
| `tools/check-store.js` | Saving, merging, backup and restore without a browser |
| `tools/check-pages.js` | Every page and entry: errors, dead links, doubled ids, nameless controls, keyboard focus |
| `tools/check-webkit.js` | The same app in WebKit, the engine family of Safari (Linux: `apt install webkit2gtk-driver xvfb`). Not a replacement for a real iPad |
| `tools/check-update.js` | An update downloads only the changed files, and a broken one (a file missing, cut off or out of date) leaves the old version working. Run after `tools/build-web.py` |
| `tools/check-links.js` | Reports text that names no part of the model |
| `js/app.js` | Views and actions |
| `tools/load.js` | Loads the data files for the checks, in the order `index.html` lists them |
| `tools/check.js` | Content validator: run `node tools/check.js` after editing data, or `node tools/check.js osteon-report.md` to write the full report. `tools/ids.txt` holds the ids that must never change |
| `tools/serve.js` | The local web server the browser checks share |
| `tools/check-library.js` | Folding and Back in the Library, in a browser |
| `tools/check-learn.js` | Quiz topics, answer recording, scheduling, progress numbers and advice, in a browser, starting from 4.2 records. Run after `tools/build-web.py` |
| `tools/check-approach.js` | Opens every surgical approach in a browser: the ten parts, its quiz, its 3D views. Run after `tools/build-web.py` |

**Add content:** use "Add an entry" in the app, or add a line to a data file.
**Add a type** (for example, fracture classifications): add one object to `TYPES`; no other code changes.
**Keep ids stable:** an entry's id comes from its type and name, and review history hangs on it. Renaming a built-in entry in a data file resets its cards.

The text is written mainly from Netter's Concise Orthopaedic Anatomy, 2nd edition, with printed page numbers. Surgical approaches come mainly from Campbell's Operative Orthopaedics, 14th edition. MRI texts were checked against five imaging books, named on the Sources page. Other sources are named in the entry and on the Sources page. No book pages are included.

The files in `models/` derive from BodyParts3D (The Database Center for Life Science, CC BY-SA 2.1 Japan) and Z-Anatomy (CC BY-SA 4.0). They were cut down, mirrored, simplified, recoloured and partly renamed, and are shared under CC BY-SA 4.0.

The pictures in `images/` come from articles in the PubMed Central open-access collection (US National Library of Medicine, which does not endorse this app). Each keeps the licence of its article, written in `data/pictures.js`; only licences that allow sharing changed copies are used, some for non-commercial use only.

The live app is `dist/web`, made by `python3 tools/build-web.py` and copied to the `main` branch. Before a release, run `node tools/check-all.js`: every check, about 90 seconds.
