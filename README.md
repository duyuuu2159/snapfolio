> **Development has moved.** [Open the maintained project](https://github.com/duyuuu2159/duyu-offline/tree/main/apps/snapfolio). This repository preserves the original versions and history.

# Snapfolio

[简体中文](README.zh-CN.md) · [Data model](docs/formats.md) · [Example review](examples/fogbound-review.json) · [MIT](LICENSE)

**Send a contact sheet. Get the decisions back, not a zip of renamed images.**

Snapfolio turns a folder’s worth of JPEG, PNG or WebP files into a local proofing desk. Export a standalone HTML copy for a reviewer. They open it in a browser, mark picks, stars and notes, then send a small JSON file back. No account, server, uploads, web fonts or runtime dependencies.

![The desk with twelve original hand-coded coastal illustrations](docs/desktop-en.jpg)

**Language links.** Open `snapfolio.html?lang=zh-CN` or append `?lang=en` to the editor URL to choose the initial UI language. Without a recognised value the usual default applies. The language switch stays available.

## Try it in one minute

Open **index.html** in the extracted source tree, keeping `src` beside it. Or open the single-file **snapfolio.html** if you have a release. Choose **EN** at the top, or use the **…** menu on a narrow screen.

1. In the illustrated *Fogbound* sample choose **Import review** and open [fogbound-review.json](examples/fogbound-review.json).
2. Inspect the three changed frames, then apply. The sailboat becomes a five-star pick. Select **Picks** to see it alongside the lighthouse, train and mountain cabin.
3. Undo once. The entire review is rolled back.

## Your own shoot

1. **Import.** Use **Add photos** or drop files. The first successful import replaces the demo. Subsequent batches append and start fresh undo history. Click the title pencil to rename. Use **All → Manual**, then drag to reorder or use a frame’s **…** menu to move it to a specific position.
2. **Save a project.** Choose **Export → Save project** or Ctrl/⌘ + S. The downloaded HTML contains all previews, filenames and decisions. Open it later to continue. Changes are in memory, **not automatically saved**. Keep the saved project: reimporting original files creates different IDs.
3. **Send a review copy.** Filter and sort, then choose **Export → Review copy**. Only visible frames are included. By default the title and filenames are anonymized and all stars, picks and notes start blank. Inspect the options before sending. The recipient can save any embedded preview.
4. **Review locally.** Click a frame to inspect it. Use ← / → to navigate, 0–5 to rate, P to toggle a pick, Esc to exit. Click the current star value again to clear it. Add a note in the viewer or the per-frame menu. **Save JSON** downloads a file containing only the fields you touched. Send that file back yourself; nothing is transmitted automatically.
5. **Merge and save again.** In your original project, choose **Import review**, preview the proposed changes, then confirm. Frame IDs survive renaming the project, sorting, duplicate filenames and changes in position. Missing frames are reported and skipped. A different album is rejected. Later imports override earlier changes to the same field only when confirmed.

[Viewer detail](docs/viewer.jpg) · [Touch layout](docs/mobile-zh.jpg)

## Outputs

| File | Includes | Scope |
| --- | --- | --- |
| Project HTML | Editable desk, all JPEG previews, titles, filenames, ratings, notes | Entire album |
| Review HTML | Local viewer, optional names and existing decisions | Visible frames, current order |
| Author JSON | Complete picks, ratings and notes, no images or filenames | Entire album |
| Reviewer JSON | Explicit edits, including an explicit zero, false or empty note | Touched fields |
| CSV | Order, ID, filename, pick, stars, note, source dimensions | Visible frames, current order |
| Print / PDF | Uncropped previews, optional filename, checkbox and rating | A4 portrait, 6, 12 or 20 per page |

**Layout** switches thumbnail crop/fit, filenames and print columns. The print dialog also offers filename and column controls. Use A4 portrait at 100%, disable browser headers and footers, then print or choose your browser's PDF destination. Notes are not printed. The size slider changes the screen grid only. The **…** menu carries extra actions on small screens.

## Scope and privacy

- Use a modern browser with Canvas, `createImageBitmap`, `<dialog>` and ES2023 arrays. Tests run on Chromium; other engines and physical devices were not verified.
- Limit: 120 frames, 40 MiB input per file, 50 MP, 22,000 px per side. The two embedded JPEG representations together have a 48 MiB data-URL text budget. Unreadable, unsupported and over-limit files are reported. Import is sequential; stopping cancels the entire pending batch. Split large shoots, particularly on mobile.
- Browser decoding applies orientation. Files become white-backed JPEG previews up to 1600 px, plus 520 px thumbnails. This is not a full-resolution editor, a RAW converter, color-managed soft proofing, or a secure gallery. Animation is not supported. A JPEG whose frame header lies beyond 256 KiB may be rejected.
- Canvas re-encoding does not copy original file bytes or EXIF blocks. Image content, source dimensions, album and frame identifiers remain. Hiding filenames on screen **is not anonymization**. Review files are not encrypted; send them only where appropriate. HTML is executable, so open files only from trusted sources. Review IDs are matching keys, not authentication.
- No local database is used. Downloaded files are independent copies. A download prompt is not confirmation that the file was saved. Keep originals separately. A project does not preserve undo history, current filter, sort or zoom.

## Build and contribute

Node 20+; no install required. From the repository root:

```sh
npm test
node tools/inline.cjs dist/snapfolio.html
npm pack --ignore-scripts
```

The builder creates a new file only. Choose a different path for subsequent builds. The optional integration suite needs `playwright-core` resolvable by Node and a local Chromium browser. Set `BROWSER_EXE` to its executable, `STUDIO_PATH` to the HTML being tested (default `index.html`), and optionally `QA_OUT` for generated proofs, PDFs and screenshots. Run `node tests/browser.cjs`. Tests disable storage and network and use generated image fixtures, never a personal photo library.

The code, bundled artwork and sample decisions are MIT licensed. Imported images and reviewer notes remain their owners’ content.
