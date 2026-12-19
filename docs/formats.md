# Storage, identity and review protocol

The browser reads local files in sequence. JPEG, PNG and static WebP size headers are parsed from at most 256 KiB. Header checks bound declared dimensions, not the integrity of the image. Actual decoding is delegated to the browser. Orientation is applied before the preview and thumbnail are encoded. A white canvas replaces transparency. Source bytes are not bundled in HTML.

## Documents

- **Editor**: `index.html` loads local scripts, or `tools/inline.cjs` writes one self-contained file. The 12-scene *Fogbound* sample is drawn with seeded canvas primitives. No source images or remote resources are required.
- **Project**: HTML includes the entire author-side UI, a JSON album and the JPEG previews. Save generates a new copy. Each imported album has a random matching ID; each photo has its own ID, including repeat imports of the same file. Moving a row never changes its ID.
- **Proof**: HTML includes a reviewer UI, only the rows visible at export, and a whitelist of fields. Anonymous mode substitutes title and filename; it does not change opaque IDs or cover content. Existing decisions are omitted unless explicitly included.
- **Feedback**: plain UTF-8 JSON, no embedded images. Changes are keyed by album ID and asset ID, never by order or filename. IDs are not credentials, signatures or evidence of authorship.

User fields are inserted via DOM text nodes. The application/json payload escapes `<`, `>`, `&` and Unicode line separators. The review file has no image-upload, HTML-import or direct-save-to-disk feature. Treat any HTML as executable and share only with appropriate parties.

## Review version 1

```json
{
  "format": "snapfolio/review-1",
  "album": "snapfolio-demo-1",
  "changes": [
    {"id": "demo-2", "stars": 5, "picked": true},
    {"id": "demo-5", "note": "Try a tighter crop."}
  ]
}
```

| Field | Constraints |
| --- | --- |
| `format` | Exact string `snapfolio/review-1` |
| `album` and `id` | 1–60 ASCII letters, digits or hyphens |
| `changes` | Array, at most 120 records, unique asset IDs |
| `stars` | Optional integer 0–5 |
| `picked` | Optional boolean |
| `note` | Optional string, ≤400 UTF-16 code units; line breaks and tabs allowed |

A record must include an ID and at least one decision field. Unknown fields, invalid values, duplicate asset IDs and files larger than 512 KiB are rejected. The parser accepts an optional UTF-8 BOM. Object keys follow native `JSON.parse` behavior; producers should emit each key once.

A touched field may explicitly contain `0`, `false` or an empty string. Omission means “leave this field alone”, not “clear it”. Applying the same review twice yields no further differences. A missing photo is not recreated. Existing fields are compared with the submitted values, not with an earlier revision of the proof. If two reviewers disagree, the person merging chooses whether to apply the entire displayed batch; no values are averaged. Undo applies to the whole merge.

## Node API

```js
const C = require("./src/core.js");
const fs = require("node:fs");
const raw = fs.readFileSync("examples/fogbound-review.json", "utf8");
const review = C.parseReview(raw);
const sample = {
  id: "snapfolio-demo-1",
  items: [1, 2, 5].map(i => ({
    id: "demo-" + i, stars: 0, picked: false, note: ""
  }))
};
const result = C.merge(sample, raw);
console.log(review.changes.length, result.diff.length); // 3 3
console.log(result.album.items[1].stars); // 5
```

The input album is not changed. Before applying the merge, callers can inspect `diff` (index, before/after, changed keys) and `missing` (unmatched IDs). `C.history(album)` retains 40 undo snapshots. Photo records share immutable JPEG string references.

## CSV

UTF-8 BOM, comma separator, CRLF rows and quoted cells. Columns: `order,asset_id,filename,picked,stars,note,source_width,source_height`. Order starts at 1 in the visible view. Picks are 0 or 1. Quotes are doubled. Cells beginning with formula-like prefixes receive a leading apostrophe as a spreadsheet precaution. CSV is a human-facing report, not a lossless review interchange format.

## Contributors

Keep the DOM-free model under `src/core.js`. No author or review document needs network access or browser storage. Verify a new exported field against both anonymity settings and against an unrelated project with duplicate filenames. Keep all UI labels in both languages and test mobile widths. Run `npm test`, build a new standalone file and run the browser suite against that file before submitting a change.
