"use strict";
const {test}=require("node:test");
const assert=require("node:assert/strict");
const C=require("../src/core.js");
const row=(id,changes={})=>({
  id:"id-"+id, name:"roll-"+id+".jpg", serial:id, stars:0, picked:false, note:"",
  full:"preview-"+id,thumb:"thumbnail-"+id,w:640,h:480,...changes
});
const book=()=>({id:"album-1",title:"A private session",items:[
  row(1,{picked:true,stars:5,note:"keep the shadows"}),row(10,{stars:3}),
  row(3),row(15,{stars:4,picked:true})
]});
const ids=items=>items.map(r=>r.id);
const data=(changes,album="album-1")=>JSON.stringify({format:"snapfolio/review-1",album,changes});
test("bundled review fixture updates exactly three sample frames",()=>{
  const text=require("node:fs").readFileSync(require("node:path").join(__dirname,"../examples/fogbound-review.json"),"utf8");
  const demo={id:"snapfolio-demo-1",items:Array.from({length:12},(_,i)=>row(i,{id:"demo-"+(i+1)}))};
  const result=C.merge(demo,text);
  assert.equal(result.diff.length,3);assert.equal(result.missing.length,0);
  assert.equal(result.album.items[1].picked,true);assert.equal(result.album.items[1].stars,5);
});
test("rating creates one new row and leaves the original book untouched",()=>{
  const a=book(), b=C.rate(a,"id-10",{stars:4,picked:true});
  assert.equal(a.items[1].stars,3);assert.equal(b.items[1].stars,4);assert(b.items[1].picked);
  assert.notStrictEqual(a.items[1],b.items[1]);
  assert.strictEqual(a.items[0],b.items[0]);
  assert.equal(a.items[1].full,b.items[1].full);
});
test("ratings accept integer endpoints only, never numeric strings",()=>{
  for(const stars of [-1,6,2.4,"3",false,NaN,null])assert.throws(()=>C.rate(book(),"id-1",{stars}));
  for(const stars of [0,5])assert.equal(C.rate(book(),"id-1",{stars}).items[0].stars,stars);
});
test("notes retain line breaks, emoji, commas and quotes",()=>{
  const note='原片 "no. 1",\r\n12:00 🌊';
  const review=C.review(C.rate(book(),"id-1",{note}));
  assert.equal(C.parseReview(review).changes[0].note,note);
});
test("invalid metadata and unknown ids are rejected",()=>{
  for (const patch of [{note:"a".repeat(401)},{note:"\x01"},{picked:0},{w:440}])
    assert.throws(()=>C.rate(book(),"id-1",patch));
  assert.throws(()=>C.rate(book(),"unknown",{stars:1}));
});
test("picks and four-star filter answer different questions",()=>{
  const a=C.rate(book(),"id-3",{picked:true});
  assert.deepEqual(ids(C.view(a,"picked")),["id-1","id-3","id-15"]);
  assert.deepEqual(ids(C.view(a,"high")),["id-1","id-15"]);
  assert.deepEqual(ids(C.view(a,"unrated")),["id-3"]);
});
test("sorting a view is stable and never reorders the editable album",()=>{
  const a=C.rate(book(),"id-3",{stars:3});
  assert.deepEqual(ids(C.view(a,"all","stars")),["id-1","id-15","id-10","id-3"]);
  assert.deepEqual(ids(C.view(a,"all","name")),["id-1","id-3","id-10","id-15"]);
  assert.deepEqual(a.items.map(r=>r.serial),[1,10,3,15]);
});
test("import order survives manual reordering",()=>{
  const a=C.move(book(),"id-3",0);
  assert.deepEqual(ids(a.items),["id-3","id-1","id-10","id-15"]);
  assert.deepEqual(ids(C.view(a,"all","first")),["id-1","id-3","id-10","id-15"]);
});
test("invalid filters are not treated as all frames",()=>{
  for(const key of ["constructor","", "bogus"]) {
    assert.throws(()=>C.view(book(),key));assert.throws(()=>C.view(book(),"all",key));
  }
});
test("moving an item forward and back is reversible and immutable",()=>{
  const a=book(),b=C.move(a,"id-1",3);
  assert.equal(b.items[3].id,"id-1");assert.deepEqual(C.move(b,"id-1",0),a);
  assert.equal(a.items[0].id,"id-1");
});
test("out of range moves fail without silently inserting a missing frame",()=>{
  for(const n of [-1,4,0.2,"0"])assert.throws(()=>C.move(book(),"id-1",n));
  assert.throws(()=>C.move(book(),"missing",2));
});
test("history branches discard redo and honor both end stops",()=>{
  const h=C.history(book());h.undo();assert(!h.canUndo);
  h.apply(C.move(h.current,"id-1",2));const second=h.current;
  h.undo();assert(h.canRedo);h.redo();assert.strictEqual(h.current,second);
  h.undo();h.apply(C.move(h.current,"id-3",0));assert(!h.canRedo);
  const last=h.current;h.redo();assert.strictEqual(h.current,last);
});
test("history is bounded at forty changes",()=>{
  const h=C.history(book());
  for(let i=0;i<80;i++)h.apply(C.rate(h.current,"id-1",{note:String(i)}));
  for(let i=0;i<40;i++)h.undo();
  assert.equal(h.current.items[0].note,"39");assert.equal(h.canUndo,false);
});
test("anonymous proof includes only visible previews, no title or author notes",()=>{
  const a=book(), visible=C.view(a,"picked");
  const proof=C.proof(a,visible);
  assert.deepEqual(ids(proof.items),ids(visible));assert.equal(proof.id,a.id);
  assert.equal(proof.items[0].name,"Frame_001.jpg");
  for(const privateText of ["A private","keep the","roll-","preview-10"])assert(!JSON.stringify(proof).includes(privateText));
  assert(proof.items.every(r=>!r.picked&&r.stars===0&&r.note===""));
});
test("anonymization drops extra metadata even with author decisions included",()=>{
  const a=book();a.items[0].localMetadata="hidden";
  const p=C.proof(a,a.items,{copy:true,anonymous:true});
  assert.equal(p.items[0].stars,5);assert(!JSON.stringify(p).includes("hidden"));
  assert.equal(p.items[0].note,"keep the shadows");
});
test("original labels are opt-in and match reviewer order",()=>{
  const a=book(),p=C.proof(a,[a.items[2],a.items[0]],{anonymous:false});
  assert.equal(p.title,a.title);assert.equal(p.items[0].name,"roll-3.jpg");assert.equal(p.items[0].serial,1);
});
test("empty or unrelated proof sets are rejected",()=>{
  const a=book();assert.throws(()=>C.proof(a,[]));assert.throws(()=>C.proof(a,[row(78)]));
});
test("recipient JSON includes only touched fields and no image data",()=>{
  const a=book(), p=C.proof(a,a.items);
  const q=C.rate(p,"id-15",{note:"手写"},true);
  assert.deepEqual(C.parseReview(C.review(p,true)).changes,[]);
  assert.deepEqual(C.parseReview(C.review(q,true)).changes,[{id:"id-15",note:"手写"}]);
  for(const field of ["thumbnail","preview","roll-","Frame_"])assert(!C.review(q,true).includes(field));
});
test("an explicit zero or false is a real decision",()=>{
  const a=book(),p=C.proof(a,a.items);
  const q=C.rate(C.rate(p,"id-1",{picked:true,stars:2},true),"id-1",{stars:0,picked:false},true);
  const change=C.parseReview(C.review(q,true)).changes[0];
  assert.deepEqual(change,{id:"id-1",stars:0,picked:false});
  const result=C.merge(a,C.review(q,true));
  assert.equal(result.album.items[0].stars,0);assert(!result.album.items[0].picked);
  assert.equal(result.album.items[0].note,"keep the shadows");
});
test("same filenames and reordered photos merge by opaque id, not position",()=>{
  const a=book();a.items[0].name=a.items[1].name;
  const changed=C.rate(C.move(a,"id-10",0),"id-10",{stars:1},true);
  const result=C.merge(a,C.review(changed,true));
  assert.equal(result.diff.length,1);assert.equal(result.diff[0].i,1);
  assert.equal(result.album.items[0].stars,5);assert.equal(result.album.items[1].stars,1);
});
test("no-op decisions and removed photos are distinguished",()=>{
  const result=C.merge(book(),data([{id:"id-1",stars:5},{id:"gone",picked:true}]));
  assert.deepEqual(result.diff,[]);assert.deepEqual(result.missing,["gone"]);
});
test("a full rating snapshot round-trips with optional UTF-8 BOM",()=>{
  const a=book(),b=C.rate(a,"id-10",{note:"hello",stars:1});
  assert.deepEqual(C.merge(b,"\uFEFF"+C.review(a)).album,a);
});
test("mismatched album rejects the complete batch",()=>{
  assert.throws(()=>C.merge(book(),data([{id:"id-1",stars:0}],"another-album")),/album/);
});
test("inconsistent duplicate records and empty patches are rejected",()=>{
  assert.throws(()=>C.parseReview(data([{id:"x",stars:0},{id:"x",stars:1}])));
  assert.throws(()=>C.parseReview(data([{id:"x"}])));
});
test("no partial application if even the last patch is invalid",()=>{
  const a=book(),source=data([{id:"id-1",stars:1},{id:"id-10",picked:"true"}]);
  assert.throws(()=>C.merge(a,source));assert.deepEqual(a,book());
});
test("review schema rejects nested types, unknown fields and malformed ids",()=>{
  for(const patch of [null,1,[1],{id:"",picked:true},{id:6,note:"x"},
    {id:"x",raw:true},{id:"../",stars:4},{id:"x",note:{}}])
    assert.throws(()=>C.parseReview(data([patch])));
  for(const input of ["null","{}","[]","false","",data([]).replace("review-1","review-2")])
    assert.throws(()=>C.parseReview(input));
});
test("oversized sources and oversized arrays have separate guards",()=>{
  assert.throws(()=>C.parseReview(" ".repeat(C.limits.json)+data([])),/size/);
  const many=Array.from({length:121},(_,i)=>({id:String(i),stars:0}));
  assert.throws(()=>C.parseReview(data(many)));
});
test("CSV protects commas, double quotes, embedded line breaks and spreadsheet formulas",()=>{
  const raw=C.csv([row(1,{name:'a,"b".jpg',note:"\t=1+1"}),row(2,{name:"@roll",note:"a\r\nb"})]);
  assert(raw.startsWith("\uFEFF"));assert(raw.endsWith("\r\n"));
  assert(raw.includes('"a,""b"".jpg"'));assert(raw.includes('"\u0027\t=1+1"'));
  assert(raw.includes('"\u0027@roll"'));assert(raw.includes('"a\r\nb"'));
});
test("formula-like values after Unicode space, BOM and invisible marks are inert",()=>{
  for(const value of ["  =7","\uFEFF+1","\u200c-4","\u3000＠user","＝2+2","@foo"])
    assert(C.csv([row(1,{note:value})]).includes('"\u0027'+value+'"'));
});
test("application/json embedding escapes markup boundaries without data loss",()=>{
  const src={note:"A & B < 2 > 1 · </script>\u2028\u2029"};
  const encoded=C.safeJSON(src);assert(!/[<>&\u2028\u2029]/.test(encoded));assert.deepEqual(JSON.parse(encoded),src);
});
test("A4 fixed cell pages preserve order and avoid blank trailing sheets",()=>{
  for(const cols of [2,3,4]){
    const cap=cols*(cols+1);
    for(const n of [0,1,cap-1,cap,cap+1,cap*2,120]){
      const rows=Array.from({length:n},(_,i)=>i);
      const pages=C.pagePlan(rows,cols);
      assert.equal(pages.length,Math.ceil(n/cap));assert.deepEqual(pages.flat(),rows);
      assert(pages.every(p=>p.length>0&&p.length<=cap));
    }
  }
  assert.throws(()=>C.pagePlan([],5));
});
