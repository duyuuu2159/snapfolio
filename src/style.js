/* Passed unchanged to the standalone proof and project editions. */
globalThis.snapStyle = function snapStyle() {
  return String.raw`
*{box-sizing:border-box}
[hidden]{display:none!important}
:root{
  color-scheme:dark;--base:#151615;--surface:#1c1e1c;--raised:#292b28;--text:#f2f1e9;
  --quiet:#b4b8af;--line:#393c37;--accent:#f0bb66;--danger:#ffac91;
  --gutter:clamp(20px,4vw,82px);--gap:clamp(16px,1.6vw,32px);
  color:var(--text);background:var(--base);
  font:15px/1.5 "Segoe UI","Microsoft YaHei",system-ui,sans-serif;
}
body{margin:0;min-height:100vh}
h1,h2,p,figure,fieldset{margin:0}
button,select,input,textarea{font:inherit;color:inherit}
button,select{cursor:pointer;line-height:1.35}
button{border:0;display:inline-flex;align-items:center;justify-content:center;gap:8px;
  min-height:38px;border-radius:7px;background:none;padding:8px 12px;font-weight:550;
  font-size:14px;touch-action:manipulation;transition:background .16s,color .16s}
button:disabled,select:disabled{opacity:.38;cursor:not-allowed}
button:focus-visible,select:focus-visible,input:focus-visible,textarea:focus-visible,
#screen:focus-visible{outline:2px solid var(--accent);outline-offset:3px}
input[type=text],textarea,select{border:1px solid #474b45;background:#222521;border-radius:6px;padding:9px 10px;max-width:100%}
textarea{width:100%;resize:vertical;min-height:92px;line-height:1.6}
input[type=range],input[type=checkbox]{accent-color:var(--accent)}
input[type=checkbox]{height:17px;width:17px;flex-shrink:0;margin:0}
button svg,svg.glyph{width:19px;height:19px;flex:none;display:block}
@media (hover:hover) {
  button:not(:disabled):hover{background:#ffffff0d;color:#fff}
  .major:not(:disabled):hover{background:#ffcb7f;color:#151615}
}
button.major{background:var(--accent);color:#242218;font-weight:700;padding-inline:17px}
button.minor{border:1px solid #494d46}
button.tight{padding:7px;min-width:36px}
.bar,.brand,.inline,.mast,.tools,.prefs,.filters,.counts,.choice,.summary,.stats,.pair,.foot,
#history,#mainActions,.start,.between,.stars,.readline,.detail-title,.light-tools,.rating-tools,
#zoomGroup,.legend{display:flex;align-items:center}
.bar{background:var(--surface);border-bottom:1px solid #31332f}
.mast,main{max-width:1940px;width:100%;margin-inline:auto;padding-inline:var(--gutter)}
.mast{height:74px;gap:25px}
.brand{font-weight:680;letter-spacing:-.9px;font-size:25px;gap:11px;white-space:nowrap}
.mark{width:32px;height:32px;color:var(--accent)}
#history{border-left:1px solid #474a42;padding-left:17px;gap:4px;color:#c4c6bf}
#mainActions{margin-left:auto;gap:10px}
#language{font-size:13px;font-weight:630;min-width:44px}
#add{min-height:41px;margin-left:6px}
#actions{display:none}
.intro{margin:42px 0 22px;display:flex;justify-content:space-between;align-items:center;gap:26px}
.heading{min-width:0}
.start{gap:12px}
h1{font-size:clamp(28px,2.85vw,51px);font-weight:650;letter-spacing:-.04em;line-height:1.2;
  overflow-wrap:anywhere;white-space:pre-wrap}
h1:lang(zh-CN){letter-spacing:.015em}
#rename{color:var(--quiet);flex:none}
.counts{font-size:14px;color:var(--quiet);gap:13px;flex-wrap:wrap;margin-top:12px}
.counts b{font-weight:650;color:var(--text);font-variant-numeric:tabular-nums}
.counts span + span::before{content:"/";display:inline-block;margin-right:13px;color:#6b6f66}
#help{color:var(--quiet);flex-shrink:0}
.tools{justify-content:space-between;gap:14px;flex-wrap:wrap;margin-bottom:19px}
.filters{gap:10px}
.filters button{color:#c8cbc5;padding-inline:14px;min-height:36px}
.filters button[aria-pressed=true]{background:#353730;color:#f4c985}
.filters svg{width:16px;height:16px}
.prefs{gap:10px}
#sort{appearance:none;padding:7px 26px 7px 9px;border-color:transparent;background:var(--base);font-size:14px;font-weight:550}
#sort:hover{background:#212420}
.select{position:relative}
.select svg{width:16px;position:absolute;right:5px;top:50%;transform:translateY(-50%);pointer-events:none}
#layout{color:#d5d9d0}
.scale{display:flex;align-items:center;gap:2px;border-left:1px solid var(--line);padding-left:12px;color:#c8cbc5}
.scale button{min-width:28px;padding:5px}
#scale{width:101px;cursor:pointer;height:24px}
#gallery{display:grid;grid-template-columns:repeat(var(--cols,4),minmax(0,1fr));column-gap:var(--gap);row-gap:24px}
.frame{min-width:0;container-type:inline-size}
.negative{position:relative;isolation:isolate;border-radius:4px;background:#0c0d0c;aspect-ratio:3/2}
.inspect,.inspect img{width:100%;height:100%;display:block}
.inspect{position:absolute;inset:0;padding:0;min-height:0;border-radius:4px;overflow:hidden;cursor:zoom-in}
.inspect img{object-fit:cover;user-select:none;transition:opacity .15s}
#gallery.contain img{object-fit:contain}
.negative:before{content:"";position:absolute;left:0;top:0;right:0;height:36%;pointer-events:none;z-index:1;
  background:linear-gradient(#0005,transparent);border-radius:4px}
.negative .num,.negative .pick,.negative .note-badge{position:absolute;z-index:2}
.num{left:14px;top:13px;color:#fff;font:650 14px/1.3 Consolas,monospace;letter-spacing:.05em;
  text-shadow:0 1px 5px #0008;pointer-events:none}
.pick{right:4px;top:4px;min-width:40px;min-height:40px;padding:7px;color:white}
.pick svg{width:22px;height:22px;filter:drop-shadow(0 1px 3px #0008)}
button.pick[aria-pressed=true],button.liked[aria-pressed=true]{color:var(--accent)}
.pick[aria-pressed=true] svg,.liked[aria-pressed=true] svg,.on svg{fill:currentColor}
.pick[aria-pressed=true] svg{stroke:#352316;stroke-width:1.15}
.note-badge{bottom:8px;left:8px;color:#fff;background:#141615aa;border-radius:4px;padding:5px;pointer-events:none}
.note-badge svg.glyph{width:16px;height:16px}
.desc{min-height:38px;display:grid;grid-template-columns:minmax(0,1fr) auto auto;gap:6px;align-items:center;margin-top:5px}
.filename{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:14px;font-weight:550;letter-spacing:.015em}
.stars{color:#858d82;flex:none}
.stars button{padding:0 2px;min-height:33px;width:23px}
.stars .on,.stars .on:not(:disabled):hover{color:var(--accent)}
.stars svg{width:18px;height:18px;stroke-width:1.65}
.options{padding:3px;min-width:24px;color:var(--quiet);min-height:33px}
@media(hover:hover){
  .inspect:hover img{opacity:.92}
  .pick:not(:disabled):hover{background:#18181840}
  .stars button:not(:disabled):hover{color:#f9d496;background:#fff0}
}
.frame.dragging{opacity:.45}
.frame.target .negative{outline:3px solid var(--accent);outline-offset:4px}
#gallery.no-names .filename{display:none}
#gallery.no-names .desc{grid-template-columns:1fr auto}
@container(max-width:254px){
  .desc{grid-template-columns:minmax(0,1fr) auto;gap:0;min-height:34px}
  .desc .stars{grid-row:2;grid-column:1/-1}
  .desc .stars button{width:min(20%,32px);min-height:32px;padding:0 2px}
  .filename{font-size:13px}.num{font-size:12px;left:9px;top:10px}
  .pick{top:0;right:0;min-width:36px;min-height:36px}
  .pick svg{width:19px;height:19px}
  #gallery.no-names .stars{grid-row:1;grid-column:1}.options{min-height:30px}
}
#empty{text-align:center;border:1px dashed #51554c;border-radius:10px;padding:64px 14px;color:var(--quiet)}
#empty svg{margin:0 auto 15px;width:44px;height:44px}
#empty h2{color:var(--text);font-size:23px;margin-bottom:8px}
#empty button{margin-top:16px}
.foot{border-top:1px solid var(--line);margin:38px 0 20px;justify-content:space-between;gap:12px;
  padding-top:16px;color:#a6aea1;font-size:13px}
.foot button{font-size:13px}
#toast,#drop{position:fixed;z-index:5;pointer-events:none}
#toast{left:50%;bottom:22px;transform:translateX(-50%);max-width:90vw;min-width:min(90vw,300px);
  background:#f0efdc;border-radius:7px;padding:13px 20px;color:#22241f;text-align:center;box-shadow:0 8px 32px #0008}
#drop{inset:16px;background:#151615e8;border:3px dashed var(--accent);border-radius:18px;display:grid;place-items:center;
  color:var(--accent);font-size:clamp(20px,4vw,43px);font-weight:700}
dialog{background:var(--surface);color:var(--text);padding:0;border:1px solid #4b5148;border-radius:13px;
  box-shadow:0 28px 90px #0009;width:min(92vw,510px);max-width:96vw;max-height:91svh;overscroll-behavior:contain}
dialog::backdrop{background:#060706bb}
.summary,.between{justify-content:space-between;gap:12px}
.summary{padding:15px 20px 14px;border-bottom:1px solid var(--line);position:sticky;top:0;background:var(--surface);z-index:1}
.summary h2{font-size:19px;font-weight:620;letter-spacing:-.02em;overflow-wrap:anywhere}
#content{padding:18px 22px 24px;overflow-wrap:anywhere}
#content p{font-size:14px;line-height:1.75;color:#c4c9c0;margin-bottom:14px}
#content p.warn,button.warn{color:var(--danger)}
#content .row{display:flex;align-items:center;justify-content:space-between;border:1px solid #41463f;
  margin-top:10px;text-align:start;width:100%;padding:13px 15px;gap:14px;min-height:48px}
.row small,.fine{display:block;color:#aeb5ab;font-size:13px;font-weight:400;line-height:1.5;margin-top:5px}
#content .row svg{color:var(--accent)}
#content input[type=text]{width:100%}
#content .pair{justify-content:flex-end;gap:12px;margin:18px 0 0}
#content .choice{gap:11px;padding:10px 0}
#content .choice span{min-width:0;line-height:1.5}
#content .between{margin-block:14px}
#content .diff{max-height:31vh;overflow:auto;padding-right:6px}
#content .diff p{border-bottom:1px dashed #474d43;padding-bottom:9px;white-space:pre-wrap}
#content .diff b{display:block;color:#fff}
progress{width:100%;accent-color:var(--accent);height:14px}
dialog.viewer{width:min(1340px,96vw);max-height:96svh}
.viewer .summary{padding:10px 18px}
.viewer .summary h2{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;min-width:0;font-size:16px}
.viewer #content{padding:0}
.readout{display:flex;align-items:center;justify-content:space-between;padding:15px 22px;gap:15px}
#screen{position:relative;background:#090a09;overflow:auto;
  height:clamp(180px,calc(93svh - 219px),820px);overscroll-behavior:contain}
#screen img{display:block;width:100%;height:100%;object-fit:contain;user-select:none}
#screen.zoomed{cursor:grab}
#screen.zoomed img{height:auto;max-width:none;max-height:none;object-fit:fill}
#screen.dragging{cursor:grabbing}
#zoomGroup{gap:5px}
#zoomGroup button{border:1px solid #50534c;min-width:42px}
#zoomGroup .zoom-value{font-size:13px;min-width:68px}
.readline{gap:7px}
.readline span{font:14px Consolas,monospace;color:#c9ccc4;text-align:center;min-width:58px}
.rating-tools{gap:19px}
.rating-tools .stars button{width:35px;min-height:38px}
.rating-tools .stars svg{width:24px;height:24px}
.detail-title{padding:14px 22px;font-size:13px;justify-content:space-between;color:var(--quiet);
  border-top:1px solid var(--line);gap:15px}
.detail-title span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;min-width:0}
#caption{display:flex;justify-content:space-between;font-size:13px;color:var(--quiet);margin-top:6px}
#pages{display:none}
@media(max-width:1060px) {
  .mast{gap:13px}#mainActions{gap:4px}#history{padding-left:10px}
  #mainActions button{padding-inline:9px}.filters{gap:4px}.filters button{padding-inline:10px}
  .prefs{gap:6px}.scale{padding-left:5px}#scale{width:76px}
}
@media(max-width:890px){
  .brand{font-size:22px;gap:8px}.mark{width:28px;height:28px}
  .mast{height:65px}
  #history{padding-left:0;border:0}
  #receive,#print{display:none}
  #actions{display:inline-flex}
  .intro{margin-top:29px;margin-bottom:18px;gap:12px}
  .tools{gap:10px;margin-bottom:16px}
  h1{font-size:31px}
  .readout{flex-wrap:wrap;justify-content:center;padding:10px;gap:10px 22px}
  .rating-tools{gap:8px}
  .rating-tools .stars button{width:30px}
  .rating-tools .stars svg{width:21px;height:21px}
}
@media(max-width:700px){
  :root{--gutter:16px;--gap:13px}
  .mast{height:61px;gap:6px}.brand{font-size:21px;gap:7px}
  .mark{width:26px;height:26px}
  #history{display:none}
  #mainActions{gap:1px}
  #mainActions button{padding:6px;min-height:35px;font-size:13px;gap:5px}
  #mainActions #add{padding-inline:10px;margin-left:5px}
  #language{display:none}
  #mainActions #export span{display:none}
  #help span{display:none}
  #help{padding:7px;align-self:start}
  .intro{margin-top:22px;margin-bottom:14px}
  .start{gap:6px}h1{font-size:28px}
  .counts{gap:9px;font-size:13px;margin-top:6px}.counts span+span::before{margin-right:9px}
  .tools{gap:7px}
  .filters,.prefs{width:100%;justify-content:space-between;gap:4px}
  .filters button{font-size:13px;gap:4px;padding:8px 10px;min-height:34px}
  .filters svg{width:15px;height:15px}
  #layout,#sort{font-size:13px}
  #sort{padding-left:5px}
  .scale{margin-left:auto}.scale button{min-width:27px}
  #scale{width:70px}
  #gallery{row-gap:15px}
  .foot{flex-wrap:wrap;gap:3px}
  .summary{padding:11px 15px}
  #content{padding:14px 17px 18px}
  .viewer{max-height:95svh}
  .readout{gap:4px 17px}
  .rating-tools{order:3;justify-content:space-between;width:100%;max-width:370px}
  .rating-tools button{padding:5px;min-height:34px}
  .readline{gap:4px}.readline span{font-size:13px;min-width:50px}
  #zoomGroup{gap:4px}
  #zoomGroup button{padding:4px;min-width:32px;min-height:32px}
  #zoomGroup .zoom-value{min-width:48px}
  .detail-title{padding:10px 15px}.detail-title span+span{display:none}
  #screen{height:max(158px,calc(90svh - 221px))}
}
@media(max-width:380px){
  :root{--gutter:11px;--gap:10px}
  .brand{font-size:19px}.mark{width:24px}
  #mainActions #add{padding-inline:8px;margin-left:2px}
  .filters button{padding:6px 7px}.filters svg{display:none}
  .scale{padding:0;border:none}#scale{width:53px}
  #layout{padding-inline:7px}
  #layout span{display:none}
  .prefs{gap:7px}.scale{gap:0}
  .filename{font-size:12px}
  .rating-tools{gap:6px}.rating-tools .stars button{width:26px}
  .readout{gap:4px 7px}
  .readline button.tight{min-width:30px;padding:3px}
  #zoomGroup button{min-width:28px}
}
@media(prefers-reduced-motion:reduce){*{transition:none!important}}
@page{size:A4 portrait;margin:11mm}
@media print{
  :root,body{background:white!important;color:#191c19!important;color-scheme:light;min-height:0}
  body>*:not(#pages){display:none!important}
  #pages{display:block;print-color-adjust:exact;-webkit-print-color-adjust:exact}
  .paper{break-after:page;page-break-after:always;break-inside:avoid}
  .paper:last-child{break-after:auto;page-break-after:auto}
  .paper header{border-bottom:.5mm solid black;padding-bottom:3mm;display:flex;align-items:end;justify-content:space-between;gap:6mm}
  .paper h2{white-space:nowrap;overflow:hidden;text-overflow:ellipsis;line-height:1.35;font-size:17pt;font-weight:600}
  .paper header span{font:10pt Consolas,monospace;white-space:nowrap}
  .paper section{display:grid;grid-template-columns:repeat(var(--pc),minmax(0,1fr));gap:4mm;margin-top:5mm}
  .paper figure{break-inside:avoid;min-width:0}
  .paper img{width:100%;height:var(--ph);display:block;object-fit:contain;background:#f3f3ef}
  .paper figcaption{font-size:8pt;line-height:1.4;margin-top:1.4mm}
  .paper figcaption span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;display:block}
  .paper figcaption b{font:8pt/1.5 Consolas,monospace;display:block}
  .paper footer{margin-top:6mm;padding-top:2mm;border-top:.2mm solid #bbb;font-size:8pt;text-align:right}
}
`;
};
