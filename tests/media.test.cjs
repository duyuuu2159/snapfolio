"use strict";
const {test}=require("node:test");
const assert=require("node:assert/strict");
const {limits,fit,header}=require("../src/core.js");
function png(w,h){
  const a=Buffer.alloc(24);a.write("\x89PNG\r\n\x1a\n",0,"latin1");a.writeUInt32BE(13,8);
  a.write("IHDR",12);a.writeUInt32BE(w,16);a.writeUInt32BE(h,20);return a;
}
function webp(kind){
  const a=Buffer.alloc(36);a.write("RIFF");a.write("WEBP",8);a.write(kind,12);return a;
}
function jpeg(marker=192){
  return Buffer.from([255,216,255,224,0,4,0,0,255,255,marker,0,11,8,2,88,3,32,1,1,17,0,255,217]);
}
test("fit preserves aspect ratio, never enlarges and clamps extreme thin edges",()=>{
  assert.deepEqual(fit(3000,4000),[1200,1600]);assert.deepEqual(fit(200,100),[200,100]);
  assert.deepEqual(fit(18000,1,300),[300,1]);assert.deepEqual(fit(3200,1200,520),[520,195]);
});
test("reject nonpositive, nonintegral and oversized dimensions before drawing",()=>{
  for(const n of [0,-1,0.2,"99",NaN,Infinity,Number.MAX_SAFE_INTEGER+1])
    assert.throws(()=>fit(n,100));
  assert.throws(()=>fit(5001,10000),/pixels/);assert.throws(()=>fit(limits.dimension+1,1),/pixels/);
  assert.deepEqual(fit(10000,5000),[1600,800]);
});
test("PNG big-endian size is read from the first IHDR only",()=>{
  const data=png(3312,2208);assert.deepEqual(header(data),{type:"image/png",w:3312,h:2208});
  data[14]=0;assert.throws(()=>header(data));
});
test("header reads respect a typed array's byte offset and length",()=>{
  const bytes=Buffer.concat([Buffer.alloc(41),png(13,25),Buffer.alloc(8)]);
  assert.deepEqual(header(bytes.subarray(41,65)),{type:"image/png",w:13,h:25});
  assert.throws(()=>header(bytes.subarray(41,62)));
});
test("JPEG marker lengths, fill bytes and progressive SOF are supported",()=>{
  for(const m of [192,193,194])assert.deepEqual(header(jpeg(m)),{type:"image/jpeg",w:800,h:600});
});
test("JPEG zero-length sections, truncated data and missing frame markers fail",()=>{
  const a=jpeg();a[5]=0;assert.throws(()=>header(a),/header/);
  assert.throws(()=>header(jpeg().subarray(0,20)),/header/);
  assert.throws(()=>header(jpeg(218)),/header/);
});
test("JPEG scanning is capped even with many legal metadata sections",()=>{
  const meta=Buffer.alloc(60002);meta[0]=255;meta[1]=225;meta.writeUInt16BE(60000,2);
  const a=Buffer.concat([Buffer.from([255,216]),...Array(5).fill(meta),jpeg().subarray(2)]);
  assert.throws(()=>header(a),/header/);
});
test("WebP lossy sync word and scale bits",()=>{
  const a=webp("VP8 ");a.write("\x9d\x01\x2a",23,"latin1");
  a.writeUInt16LE(0x8000+777,26);a.writeUInt16LE(0xc000+555,28);
  assert.deepEqual(header(a),{type:"image/webp",w:777,h:555});
  a[23]=0;assert.throws(()=>header(a));
});
test("WebP lossless packed dimensions",()=>{
  const a=webp("VP8L");a[20]=47;a.writeUInt32LE((637-1)+((352-1)<<14),21);
  assert.deepEqual(header(a),{type:"image/webp",w:637,h:352});
});
test("WebP extended dimensions and animated rejection",()=>{
  const a=webp("VP8X");a.writeUIntLE(798,24,3);a.writeUIntLE(532,27,3);
  assert.deepEqual(header(a),{type:"image/webp",w:799,h:533});
  a[20]=2;assert.throws(()=>header(a),/animation/);
});
test("invalid image signatures and large declarations do not reach the canvas",()=>{
  for(const a of [null,{},Buffer.alloc(0),Buffer.from("plain file text"),Buffer.from("<svg viewBox='0 0 8 8'/>"),
    Buffer.from("GIF89a0000000000000"),png(0,9),png(100000,100000)])
    assert.throws(()=>header(a));
});
test("sampled aspect ratios obey no-upscale and rounding bounds",()=>{
  let seed=127;
  const rnd=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed};
  for(let i=0;i<2000;i++){
    const w=1+rnd()%8400,h=1+rnd()%5650,edge=1+rnd()%1900;
    const [x,y]=fit(w,h,edge),scale=Math.min(1,edge/Math.max(w,h));
    assert(Math.max(x,y)<=edge&&x>0&&y>0&&x<=w&&y<=h);
    assert(Math.abs(w*scale-x)<1 && Math.abs(h*scale-y)<1);
  }
});
