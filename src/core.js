/* DOM-free project model and constrained file formats. */
(function(root, factory) {
  if (typeof module === "object" && module.exports) module.exports = factory();
  else root.Snapfolio = factory();
})(globalThis, function makeCore() {
  "use strict";
  const limits = Object.freeze({
    count: 120, bytes: 40 * 1024 * 1024, header: 256 * 1024, edge: 1600,
    pixels: 50000000, dimension: 22000, total: 48 * 1024 * 1024,
    note: 400, title: 80, json: 512 * 1024
  });
  const marks = Object.freeze(["stars", "picked", "note"]);
  const own = (obj, key) => Object.prototype.hasOwnProperty.call(obj, key);
  function requireThat(condition, code = "format") {
    if (!condition) throw new Error(code);
  }
  function textOK(s, cap) {
    return typeof s === "string" && s.length <= cap && !/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/.test(s);
  }
  function checked(name, value) {
    if (name === "stars") requireThat(Number.isInteger(value) && value >= 0 && value <= 5, "stars");
    else if (name === "picked") requireThat(typeof value === "boolean", "picked");
    else if (name === "note") requireThat(textOK(value, limits.note), "note");
    else throw Error("key");
    return value;
  }
  function record(obj, fields) {
    return !!obj && typeof obj === "object" && !Array.isArray(obj) && Object.keys(obj).every(k => fields.includes(k));
  }
  function idOK(s) {
    return typeof s === "string" && /^[a-z0-9-]{1,60}$/i.test(s);
  }
  function parseReview(source) {
    requireThat(typeof source === "string" && source.length <= limits.json, "size");
    const j = JSON.parse(source.replace(/^\uFEFF/, ""));
    requireThat(record(j, ["format", "album", "changes"]) && j.format === "snapfolio/review-1");
    requireThat(idOK(j.album) && Array.isArray(j.changes) && j.changes.length <= limits.count);
    const seen = new Set();
    for (const patch of j.changes) {
      requireThat(record(patch, ["id", ...marks]) && idOK(patch.id) &&
        Object.keys(patch).length > 1 && !seen.has(patch.id));
      seen.add(patch.id);
      for (const key of marks) if (own(patch, key)) checked(key, patch[key]);
    }
    return j;
  }
  function review(album, recipient = false) {
    const changes = [];
    for (const item of album.items) {
      const row = { id: item.id };
      for (const key of marks) {
        if (!recipient || item.edits?.includes(key)) row[key] = checked(key, item[key]);
      }
      if (Object.keys(row).length > 1) changes.push(row);
    }
    const raw = JSON.stringify({format:"snapfolio/review-1", album:album.id, changes}, null, 2) + "\n";
    parseReview(raw);
    return raw;
  }
  function merge(album, source) {
    const input = parseReview(source);
    requireThat(input.album === album.id, "album");
    const pending = new Map(input.changes.map(p => [p.id, p]));
    const diff = [];
    const items = album.items.map((row, i) => {
      const patch = pending.get(row.id);
      if (!patch) return row;
      pending.delete(row.id);
      const keys = marks.filter(k => own(patch,k) && patch[k] !== row[k]);
      if (!keys.length) return row;
      const after = {...row, ...patch};
      diff.push({i, before:row, after, keys});
      return after;
    });
    return {album:{...album, items}, diff, missing:[...pending.keys()]};
  }
  function rate(album, id, fields, recipient = false) {
    const index = album.items.findIndex(r => r.id === id);
    requireThat(index !== -1, "id");
    const item = {...album.items[index]};
    const edits = new Set(item.edits);
    for (const [k,v] of Object.entries(fields)) {
      item[k] = checked(k,v);
      if (recipient) edits.add(k);
    }
    if (recipient) item.edits = [...edits];
    return {...album, items:album.items.with(index, item)};
  }
  function move(album, id, dest) {
    const index = album.items.findIndex(r => r.id === id);
    requireThat(index !== -1 && Number.isInteger(dest) && dest >= 0 && dest < album.items.length, "move");
    const items = album.items.slice();
    items.splice(dest,0,items.splice(index,1)[0]);
    return {...album,items};
  }
  function view(album, filter="all", sort="manual") {
    const byFilter = {
      all:() => true, picked:r => r.picked, high:r => r.stars >= 4, unrated:r => r.stars === 0
    };
    const bySort = {
      manual:null, stars:(a,b) => b.stars-a.stars, name:(a,b) => a.name.localeCompare(b.name,undefined,{numeric:true}),
      first:(a,b) => a.serial-b.serial
    };
    requireThat(own(byFilter,filter) && own(bySort,sort), "view");
    const rows = album.items.filter(byFilter[filter]);
    if (bySort[sort]) rows.sort(bySort[sort]);
    return rows;
  }
  function history(initial) {
    let now = initial, prev = [], next = [];
    function apply(value) {
      if (value === now) return;
      prev.push(now);
      if (prev.length > 40) prev.shift();
      now = value;
      next = [];
    }
    return {
      get current() { return now; },
      get canUndo() { return prev.length > 0; },
      get canRedo() { return next.length > 0; },
      apply,
      undo() { if (prev.length) { next.push(now); now = prev.pop(); } },
      redo() { if (next.length) { prev.push(now); now = next.pop(); } }
    };
  }
  function proof(album, rows, {anonymous=true, copy=false} = {}) {
    requireThat(rows.length > 0 && rows.every(item => album.items.includes(item)), "empty");
    const items = rows.map((r,i) => ({
      id:r.id, name:anonymous ? "Frame_" + String(i+1).padStart(3,"0") + ".jpg" : r.name,
      w:r.w, h:r.h, serial:i+1, full:r.full, thumb:r.thumb, edits:[],
      stars:copy ? r.stars : 0, picked:copy ? r.picked : false, note:copy ? r.note : ""
    }));
    return {id:album.id, title:anonymous ? "Contact sheet" : album.title, items};
  }
  function csv(rows) {
    // All user-entered strings are quoted and possible spreadsheet formulas
    // are neutralized even after leading whitespace.
    function quote(value) {
      let s = String(value);
      if (/^[\p{White_Space}\p{Cf}]*[=+@\-＝＋＠－]|^[\r\n\t]/u.test(s)) s = "'" + s;
      return '"' + s.replaceAll('"','""') + '"';
    }
    const head = ["order","asset_id","filename","picked","stars","note","source_width","source_height"];
    const lines = rows.map((r,i) => [i+1, r.id, r.name, Number(r.picked), r.stars, r.note, r.w, r.h]);
    return "\uFEFF" + [head,...lines].map(row => row.map(quote).join(",")).join("\r\n") + "\r\n";
  }
  function pagePlan(rows, columns) {
    requireThat([2,3,4].includes(columns), "columns");
    const perPage = columns * ({2:3, 3:4, 4:5})[columns];
    const pages = [];
    for (let i=0; i<rows.length; i+=perPage) pages.push(rows.slice(i,i+perPage));
    return pages;
  }
  function safeJSON(data) {
    return JSON.stringify(data).replace(/[<>&\u2028\u2029]/g, s => "\\u"+s.charCodeAt(0).toString(16).padStart(4,"0"));
  }
  function fit(w,h,max = limits.edge) {
    requireThat([w,h,max].every(n => Number.isSafeInteger(n) && n > 0), "dimensions");
    requireThat(w <= limits.dimension && h <= limits.dimension && w*h <= limits.pixels, "pixels");
    const s = Math.min(1, max / Math.max(w,h));
    return [Math.max(1, Math.round(w*s)),Math.max(1, Math.round(h*s))];
  }
  // Inspect bounded input before handing a file to a browser image decoder.
  // This is a dimension guard, not a decoder or proof of a file's integrity.
  function header(bytes) {
    requireThat(bytes instanceof Uint8Array && bytes.length >= 12, "type");
    const n = Math.min(bytes.length,limits.header);
    const v = new DataView(bytes.buffer,bytes.byteOffset,n);
    const equal = (offset, tag) => Array.from(tag).every((s,i) => bytes[offset+i] === s.charCodeAt(0));
    const u16 = i => v.getUint16(i);
    const le16 = i => v.getUint16(i,true);
    const le24 = i => le16(i) + (bytes[i+2] << 16);
    const done = (type,w,h) => { fit(w,h); return {type,w,h}; };
    if (n >= 24 && equal(0,"\x89PNG\r\n\x1a\n") && v.getUint32(8) === 13 && equal(12,"IHDR")) {
      return done("image/png",v.getUint32(16),v.getUint32(20));
    }
    if (n >= 30 && equal(0,"RIFF") && equal(8,"WEBP")) {
      if (equal(12,"VP8X")) {
        requireThat((bytes[20]&2) === 0,"animation");
        return done("image/webp",le24(24)+1,le24(27)+1);
      }
      if (equal(12,"VP8 ") && equal(23,"\x9d\x01\x2a")) return done("image/webp",le16(26)&16383,le16(28)&16383);
      if (equal(12,"VP8L") && bytes[20] === 47) {
        const bits = v.getUint32(21,true);
        return done("image/webp",(bits&16383)+1,((bits >>> 14)&16383)+1);
      }
    }
    if (u16(0) === 0xffd8) {
      let i=2;
      while (i+4 <= n) {
        requireThat(bytes[i] === 255,"header");
        while (i<n && bytes[i]===255) i++;
        const marker = bytes[i++];
        if (marker === 0xda || marker === 0xd9 || i+2>n) break;
        if ((marker >= 0xd0 && marker <= 0xd7) || marker === 1) continue;
        const size = u16(i);
        requireThat(size>=2 && i+size<=n,"header");
        if ([192,193,194,195,197,198,199,201,202,203,205,206,207].includes(marker)) {
          requireThat(size>=8,"header");
          return done("image/jpeg",u16(i+5),u16(i+3));
        }
        i += size;
      }
      throw Error("header");
    }
    throw Error("type");
  }
  return Object.freeze({makeCore,limits,marks,rate,review,parseReview,proof,merge,history,view,move,csv,pagePlan,safeJSON,fit,header});
});
