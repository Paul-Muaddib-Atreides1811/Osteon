# Osteon

Personal study app for surgical anatomy. Plain HTML, CSS and JavaScript, no framework. `tools/build-web.py` makes the app that is published.

| Path | What it holds |
|---|---|
| `js/schema.js` | Regions and entry types. Field flags (`card`, `quiz`, `list`) drive the atlas, editor, flashcards and quiz |
| `data/*.js` | Anatomy content only |
| `js/store.js` | Saves on the device |
| `js/web.js` | Offline copy, plate pictures, and sync through a private GitHub repository |
| `js/srs.js` | Spaced repetition scheduling |
| `js/viewer.js` | The 3D body: camera, layers, picking, labels |
| `js/explore.js` | Explorer screen, walk-throughs and 3D quiz |
| `js/link.js`, `data/links.js` | Connect words in the text to parts of the 3D model |
| `js/plates.js` | Atlas pages and cover-the-label plates |
| `js/skeleton.js` | Flat region map, used only where 3D is unavailable |
| `data/refs.js` | Sobotta and Yokochi page numbers |
| `models/*` | 3D geometry, built by `tools/build-models.mjs` and packed by `tools/pack-models.mjs`. `js/mesh.js` reads it |
| `tools/check-links.js` | Reports text that names no part of the model |
| `js/app.js` | Views and actions |
| `tools/check.js` | Content validator: run `node tools/check.js` after editing data |

**Add content:** use "Add an entry" in the app, or add a line to a data file.
**Add a type** (for example, fracture classifications): add one object to `TYPES`; no other code changes.
**Keep ids stable:** an entry's id comes from its type and name, and review history hangs on it. Renaming a built-in entry in a data file resets its cards.

The text is written from Netter's Concise Orthopaedic Anatomy, 2nd edition, with printed page numbers. No book pages are included.

The files in `models/` derive from BodyParts3D (The Database Center for Life Science, CC BY-SA 2.1 Japan) and Z-Anatomy (CC BY-SA 4.0). They were cut down, mirrored, simplified, recoloured and partly renamed, and are shared under CC BY-SA 4.0.

The live app is `dist/web`, made by `python3 tools/build-web.py` and copied to the `main` branch. Before a release, run `node tools/check.js`, `node tools/check-save.js` and `node tools/check-quiz.js`.
