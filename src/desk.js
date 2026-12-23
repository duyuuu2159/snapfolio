/* One UI implementation, three entry points: empty editor, saved project, and review copy. */
(function launch(C, paint, skin, payload) {
  "use strict";
  const $ = id => document.getElementById(id);
  const el = (tag, cls="", text="") => {
    const node = document.createElement(tag);node.className = cls;
    if (text !== "") node.textContent = text;
    return node;
  };
  const labels = {
    add:["导入照片","Add photos"], receive:["接收评分","Import review"], print:["打印","Print"],
    export:["导出","Export"], return:["保存评分","Save JSON"], undo:["撤销","Undo"], redo:["重做","Redo"],
    help:["选片与分享指南","How to share"], actions:["更多操作","More actions"], rename:["修改标题","Rename"],
    total:["幅作品","frames"], saved:["已选","picked"], unratedCount:["未评","unrated"],
    all:["全部","All"], picked:["已选","Picks"], high:["4 星以上","4+ stars"], unrated:["未评","Unrated"],
    sort:["排序","Order"], manual:["手动顺序","Manual"], name:["文件名","Filename"], stars:["星级优先","Top rated"],
    first:["导入顺序","Import order"], layout:["布局","Layout"], smaller:["缩小","Smaller"],
    larger:["放大","Larger"], scale:["缩放缩略图","Thumbnail size"],
    demo:["原创绘景示例 · 导入首批照片时替换。","Original illustrated sample · replaced by the first import."],
    local:["仅在当前页面编辑，离开前请保存项目。","Edits live in this tab. Save a project before leaving."],
    reviewHint:["点星、选片或留言后，下载评分 JSON 交还摄影师。","Rate, pick or comment, then send the downloaded JSON to the photographer."],
    reset:["新建相册","New album"], restore:["载入示例","Load demo"],
    open:["查看大图","Inspect"], heart:["选中","Pick"], opt:["照片操作","Frame options"],
    star:["星","stars"], r0:["取消评分","Clear rating"], empty:["还没有照片","No photographs yet"],
    formats:["JPEG、PNG 或 WebP。最多 120 幅，每幅不超过 40 MiB、5000 万像素。","JPEG, PNG or WebP. Up to 120 frames, each ≤40 MiB and ≤50 megapixels."],
    noResult:["没有符合筛选的照片","Nothing matches this filter"], showAll:["查看全部","Show all"],
    drop:["松开以导入照片","Drop to add photos"], close:["关闭","Close"], cancel:["取消","Cancel"],
    done:["完成","Done"], save:["保存","Save"], ok:["确定","Confirm"], next:["下一幅","Next"], prev:["上一幅","Previous"],
    notes:["留言","Note"], noteHint:["输入选片意见，最多 400 个字符。","Add a comment, up to 400 characters."],
    fit:["适应","Fit"], editor:["离线选片台","Proofing desk"], proof:["选片册","Review copy"],
    zoomHint:["← → 换片 · 0–5 评分 · P 选片 · Esc 关闭","← → navigate · 0–5 rate · P pick · Esc close"],
    left:["向前移动","Move earlier"], right:["向后移动","Move later"], delete:["移出相册","Remove frame"],
    move:["移至指定序号","Move to position"], moveHint:["切回「全部 · 手动顺序」后可拖动或移动照片。","Choose All and Manual to drag or move frames."],
    deleteHint:["仅移出本相册，可以撤销，不修改原图。","Only removes this proof. Can be undone. Your source file is untouched."],
    showNames:["显示文件名","Show filenames"], cover:["铺满画框（仅缩略图裁切）","Fill frames (crop thumbnails only)"],
    printCols:["打印列数","Print columns"], sizeHint:["缩略图列数随窗口宽度调整。打印固定为 A4 纵向，使用完整图片。","Grid adapts to viewport. Print uses portrait A4 and uncropped images."],
    current:["当前筛选","Current filter"], allMarks:["全部照片的评分、选中状态及留言，不含图像。","All ratings, picks and comments, without images."],
    reader:["独立选片册 · HTML","Review copy · HTML"], project:["保存项目 · HTML","Save project · HTML"],
    json:["评分清单 · JSON","Decisions · JSON"], csv:["选片表格 · CSV","Contact list · CSV"],
    readerHint:["仅包含当前筛选的样张。接收方可离线选片并返回 JSON。","Only visible frames. Reviewers can work offline and send their decisions as JSON."],
    projectHint:["保存全部样张、文件名、评分和留言。双击文件继续编辑，不含原图。","All proofs, filenames, ratings and notes. Reopen to edit. No original files."],
    jsonReview:["仅包含本次主动修改的字段，不含照片、文件名和未改动的评分。","Only fields you touched. No images, filenames or unchanged ratings."],
    csvHint:["当前筛选和顺序，含文件名、星级、选中状态与留言。","Visible frames in the current order with filenames, stars, picks and comments."],
    anon:["匿名标题与文件名","Hide title and filenames"], carry:["附上已有评分和留言","Include current ratings and notes"],
    privacy:["选片册会内嵌长边最多 1600 像素的样张。收件人可查看或另存图片，匿名不会遮挡画面中已有的信息。","This file embeds previews up to 1600 px. Recipients can save them. Anonymous mode cannot hide information visible in pictures."],
    preflight:["导出选片册","Create review copy"], download:["下载","Download"], hand:["已请求浏览器下载。","Download requested."],
    feedback:["请把下载的 JSON 文件交给摄影师。","Send the downloaded JSON file to the photographer."],
    loading:["正在生成样张","Developing proofs"], stop:["停止","Stop"], aborted:["已取消。未修改相册。","Cancelled. No changes were made."],
    quota:["相册容量不足或超过 120 幅。","Album size or 120-frame limit reached."], invalid:["格式不支持、文件损坏，或无法解码。","Unsupported, damaged or unreadable image."],
    oversized:["超过大小或像素上限。","File size or pixel limit exceeded."], invalidJson:["无效或过大的 Snapfolio 评分文件。原有内容未变。","Invalid or oversized Snapfolio review. Nothing was changed."],
    wrongAlbum:["相册编号不符。请打开制作选片册时保存的项目。","Different album. Open the saved project that generated the proof."],
    merge:["核对评分","Review differences"], apply:["应用更改","Apply changes"], nothing:["没有需要更新的字段。","No fields to update."],
    mergeHint:["仅替换下列字段。未提及的评分和其他照片不受影响。整次操作可以撤销。","Only listed fields change. Unmentioned decisions and photos are untouched. One undo restores everything."],
    yes:["是","Yes"], no:["否","No"], title:["相册标题","Album title"], fresh:["未命名相册","Untitled album"],
    warning:["当前项目将被替换。请先保存项目文件，已下载的文件不会受到影响。","Replaces the current project. Save a copy first. Existing downloads will not change."],
    source:["本地导入会生成 JPEG 样张，不修改原图。首批照片会替换示例。后续导入将追加到当前相册，并重置撤销历史。","Imports create JPEG proofs, never change the originals. The first batch replaces the demo. Further batches append and reset undo history."],
    guide1:["先导入照片并安排顺序。用「导出 → 保存项目」下载本地工作副本；关闭页面不会自动保存。","Import and arrange photos. Export → Save project downloads an editable copy. Closing the tab does not save it."],
    guide2:["筛选要展示的照片，导出独立选片册给对方。请检查匿名设置，对方可以查看并保存内嵌样张。","Filter to the frames you want to share. Export a review copy and check the anonymity settings. Recipients can save the embedded previews."],
    guide3:["收件人在选片册打星、选中或留言，下载 JSON 发还。打开原项目，用「接收评分」确认差异，再保存项目。","Ask the reviewer to rate, pick or comment and send the JSON back. Open the saved project, import their review, confirm the differences and save again."],
    guide4:["点击照片看大图。用左右方向键切换，0–5 评分，P 切换选中。点击已打的同一颗星可取消评分。","Open a photo for a closer look. Use arrows to navigate, 0–5 to rate and P to toggle a pick. Click an active rating again to clear it."],
    guide5:["在「全部 · 手动顺序」拖动照片，或用每幅照片旁的菜单移动。Ctrl / ⌘ + Z 撤销，Shift + Z 配合修饰键重做。","Drag in All · Manual mode or use each frame menu to reorder. Ctrl / ⌘ + Z undoes. Add Shift to redo."],
    printTitle:["打印联系表","Print contact sheet"], proceed:["打开打印窗口","Open print dialog"], printHint:["仅打印当前筛选。建议 A4 纵向、缩放 100%，关闭浏览器页眉页脚。","Prints visible frames only. Choose portrait A4, 100% scale and no browser headers or footers."],
    importResult:["导入结果","Import report"], nothingToSend:["先为至少一幅照片打星、选中或留言。","First rate, pick or comment on at least one photo."],
    sourceSize:["原始尺寸","Source dimensions"], missing:["找不到的照片","Missing frames"],
    reviewStars:["星级","Stars"], reviewPicked:["已选","Picked"], reviewNote:["留言","Note"]
  };
  const glyphs = {
    add:"M12 4v16M4 12h16",undo:"M8 5L2 11l6 6M2 11h12q7 0 7 8",
    redo:"M16 5l6 6-6 6M22 11H10q-7 0-7 8",print:"M6 8V3h12v5M6 17H3V8h18v9h-3M6 14h12v7H6zM17 11h1",
    receive:"M12 16V4M7 9l5-5 5 5M3 15v5h18v-5",download:"M12 3v13M7 11l5 5 5-5M3 16v5h18v-5",
    help:"M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M9 9a3 3 0 1 1 4 3q-1 .5-1 2M12 17h.1",
    rename:"M4 15L16 3l5 5L9 20l-6 1zM13 6l5 5",heart:"M12 21L3.8 13A5.9 5.9 0 0 1 12 4.7A5.9 5.9 0 0 1 20.2 13Z",
    star:"M12 2l3.05 6.32L22 9.4l-5 4.91L18.2 21 12 17.8 5.8 21 7 14.31 2 9.4l6.95-1.08Z",
    next:"M9 5l7 7-7 7",prev:"M15 5l-7 7 7 7",down:"M6 9l6 6 6-6",close:"M5 5l14 14M5 19L19 5",
    table:"M3 4h18v16H3zM3 10h18M3 15h18M9 10v10",grid:"M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z",minus:"M5 12h14",
    more:"M5 12h.2M12 12h.2M19 12h.2",note:"M3 4h18v13H9l-6 5zM7 9h10M7 13h7",
    camera:"M3 7h4l2-3h6l2 3h4v13H3zM16 13a4 4 0 1 1-8 0 4 4 0 1 1 8 0"
  };
  const reviewer = payload?.role === "review";
  const linkedLocale = new URLSearchParams(location.search).get("lang")?.toLowerCase();
  const linkedLanguage = ["zh", "zh-cn", "zh-hans"].includes(linkedLocale) ? "zh"
    : linkedLocale === "en" ? "en" : null;
  let lang = linkedLanguage ? Number(linkedLanguage === "en") : Number(payload?.lang === 1);
  let demo = !payload, dirty=false, busy=false, state, active="all", order="manual", dragging="", toastId;
  let names=payload?.names??true, cover=payload?.cover??true, printCols=payload?.printCols??3;
  let thumbSize=3, viewIDs=[], currentID="", serial=0;
  const t = key => labels[key][lang];
  const count = n => !lang ? n+" 幅" : n+" frames";
  const num = n => String(n).padStart(2,"0");
  const uid = () => globalThis.crypto?.randomUUID?.() || "f-"+Date.now().toString(36)+"-"+Math.random().toString(36).slice(2);
  const album = () => state.current;
  const item = id => album().items.find(row=>row.id === id);
  const shown = () => C.view(album(),active,order);
  function glyph(name) {
    const svg=document.createElementNS("http://www.w3.org/2000/svg","svg");
    svg.setAttribute("class","glyph"); svg.setAttribute("viewBox","0 0 24 24");
    svg.setAttribute("aria-hidden","true");
    const path=document.createElementNS(svg.namespaceURI,"path");
    path.setAttribute("d",glyphs[name]);path.setAttribute("stroke","currentColor");path.setAttribute("fill","inherit");
    svg.setAttribute("fill","none");svg.setAttribute("stroke-width",name==="more"?"3.6":"1.85");
    svg.setAttribute("stroke-linecap","round");svg.setAttribute("stroke-linejoin","round");
    svg.append(path);
    return svg;
  }
  function title(node,label) {
    node.title=label;node.setAttribute("aria-label",label);return node;
  }
  function btn(label,icon,fn,cls="",compact=false) {
    const b=el("button",cls);b.type="button";title(b,label);
    if(icon)b.append(glyph(icon));
    if(!compact)b.append(el("span","",label));
    b.onclick=fn;return b;
  }
  function replaceButton(id,key,icon,fn,compact=false) {
    const b=$(id), fresh=btn(t(key),icon,fn,b.className,compact);
    fresh.id=id;b.replaceWith(fresh);return fresh;
  }
  function option(label,value) {return new Option(label,String(value))}
  function toast(msg) {
    const box=$("toast");box.textContent=msg;box.hidden=false;
    clearTimeout(toastId);toastId=setTimeout(()=>box.hidden=true,3200);
  }
  const sheet=el("style");sheet.textContent=skin();document.head.append(sheet);
  const app=el("div");app.id="snap";
  // A fixed shell only. Filenames, titles and comments always use textContent.
  app.innerHTML=`
  <header class="bar"><div class="mast">
    <div class="brand">
      <svg class="mark" viewBox="0 0 40 40" aria-hidden="true">
        <circle cx="20" cy="20" r="18" stroke="currentColor" stroke-width="2.6" fill="none"/>
        <g fill="currentColor" stroke="#1c1e1c" stroke-width="1.2">
          <path id="blade" d="M3 15Q6 4 18 3L24 15Z"/>
          <use href="#blade" transform="rotate(60 20 20)"/><use href="#blade" transform="rotate(120 20 20)"/>
          <use href="#blade" transform="rotate(180 20 20)"/><use href="#blade" transform="rotate(240 20 20)"/>
          <use href="#blade" transform="rotate(300 20 20)"/>
        </g>
      </svg>Snapfolio
    </div>
    <div id="history"><button class="tight" id="undo"></button><button class="tight" id="redo"></button></div>
    <div id="mainActions">
      <button id="receive"></button><button id="print"></button><button id="export"></button>
      <button id="language"></button><button id="actions" class="tight"></button>
      <button id="add" class="major"></button>
    </div>
  </div></header>
  <main>
    <div class="intro">
      <div class="heading"><div class="start"><h1 id="title"></h1><button class="tight" id="rename"></button></div>
        <div class="counts" id="counts" aria-live="polite"></div></div>
      <button id="help"></button>
    </div>
    <div class="tools">
      <div class="filters" id="filters"></div>
      <div class="prefs">
        <div class="select"><select id="sort"></select></div>
        <button id="layout"></button>
        <div class="scale"><button id="smaller"></button><input id="scale" type="range" min="1" max="5" step="1" value="3"><button id="larger"></button></div>
      </div>
    </div>
    <div id="gallery"></div>
    <div id="empty" hidden></div>
    <footer class="foot"><span id="hint"></span><button id="reset"></button></footer>
  </main>
  <input type="file" id="photos" accept="image/png,image/jpeg,image/webp,.jpeg,.jpg,.png,.webp" multiple hidden>
  <input type="file" id="file" accept=".json,application/json" hidden>
  <div id="toast" role="status" hidden></div>
  <div id="drop" hidden></div>
  <dialog id="modal" aria-labelledby="modalTitle">
    <div class="summary"><h2 id="modalTitle"></h2><button id="close" class="tight"></button></div>
    <div id="content"></div>
  </dialog>`;
  document.body.append(app);
  const printer=el("div");printer.id="pages";document.body.append(printer);
  const panel=$("content"), modal=$("modal"), gallery=$("gallery");
  function localize() {
    document.documentElement.lang=lang?"en":"zh-CN";
    document.title="Snapfolio · "+t(reviewer?"proof":"editor");
    replaceButton("undo","undo","undo",()=>undo(false),true);
    replaceButton("redo","redo","redo",()=>undo(true),true);
    replaceButton("receive","receive","receive",()=>$("file").click()).hidden=reviewer;
    replaceButton("print","print","print",printDialog);
    replaceButton("export",reviewer?"csv":"export",reviewer?"table":"download",reviewer?saveCSV:exportDialog);
    replaceButton("actions","actions","more",actionDialog,true);
    replaceButton("rename","rename","rename",rename,true).hidden=reviewer;
    replaceButton("add",reviewer?"return":"add",reviewer?"download":"add",reviewer?saveReview:()=>$("photos").click());
    replaceButton("help","help","help",help);
    replaceButton("layout","layout","grid",layoutDialog);
    replaceButton("smaller","smaller","minus",()=>setScale(thumbSize-1),true);
    replaceButton("larger","larger","add",()=>setScale(thumbSize+1),true);
    replaceButton("close","close","close",dismiss,true);
    $("language").textContent=lang?"中文":"EN";$("language").onclick=toggleLang;
    $("drop").textContent=t("drop");
    title($("sort"),t("sort"));title($("scale"),t("scale"));
    $("sort").replaceChildren(...["manual","first","name","stars"].map(k=>option(t(k),k)));
    $("sort").onchange=()=>{order=$("sort").value;render()};
    $("filters").replaceChildren();
    for(const key of ["all","picked","high","unrated"]){
      const b=btn(t(key),key==="picked"?"heart":key==="high"?"star":null,()=>{active=key;render()});
      b.dataset.filter=key;$("filters").append(b);
    }
    $("scale").oninput=()=>setScale(Number($("scale").value));
  }
  function toggleLang(){lang=1-lang;localize();render()}
  function setScale(n) {
    const w=gallery.clientWidth;
    const min=w<530?3:w<840?2:w<960?2:1, max=w<530?4:5;
    thumbSize=Math.min(max,Math.max(min,n));
    $("scale").min=min;$("scale").max=max;$("scale").value=String(thumbSize);
    $("smaller").disabled=thumbSize===min;$("larger").disabled=thumbSize===max;
    const cols=w<530?[2,2,2,1,1]:w<840?[4,4,3,2,1]:[6,5,4,3,2];
    gallery.style.setProperty("--cols",cols[thumbSize-1]);
  }
  function update(next) {state.apply(next);dirty=true;render()}
  function undo(redo) {
    if(redo?!state.canRedo:!state.canUndo)return;
    if(redo)state.redo();else state.undo();
    dirty=true;render();
  }
  function mark(id,patch) {
    update(C.rate(album(),id,patch,reviewer));
    if(modal.open && modal.classList.contains("viewer"))viewerBar();
  }
  function stars(row) {
    const group=el("div","stars");
    for(let i=1;i<=5;i++){
      const label=row.stars===i?t("r0"):i+" "+t("star");
      const b=btn(label,"star",()=>mark(row.id,{stars:row.stars===i?0:i}),i<=row.stars?"on":"",true);
      b.dataset.rating=i;b.setAttribute("aria-pressed",String(i===row.stars));group.append(b);
    }
    return group;
  }
  function heart(row,small) {
    const b=btn(t("heart"),"heart",()=>mark(row.id,{picked:!row.picked}),small?"pick":"liked",small);
    b.setAttribute("aria-pressed",String(row.picked));return b;
  }
  function frame(row,i) {
    const id=row.id;
    const card=el("figure","frame");card.dataset.id=id;
    const mat=el("div","negative");
    const open=btn(t("open")+" · "+row.name,null,()=>show(id),"inspect",true);
    const img=el("img");img.alt=row.name;img.src=row.thumb;img.loading="lazy";img.draggable=false;
    open.append(img);mat.append(open,el("span","num",num(i+1)),heart(row,true));
    if(row.note){const dot=el("div","note-badge");dot.append(glyph("note"));mat.append(dot)}
    const caption=el("figcaption","desc"), name=el("span","filename",row.name);
    name.title=row.name;
    caption.append(name,stars(row),btn(t("opt")+" · "+row.name,"more",()=>options(id),"options",true));
    card.append(mat,caption);
    if(manual()){
      open.draggable=true;
      open.ondragstart=e=>{
        dragging=id;e.dataTransfer.setData("text/plain",id);e.dataTransfer.effectAllowed="move";
        card.classList.add("dragging");
      };
      open.ondragend=()=>{dragging="";card.classList.remove("dragging");gallery.querySelectorAll(".target").forEach(n=>n.classList.remove("target"))};
      card.ondragover=e=>{if(dragging){e.preventDefault();e.dataTransfer.dropEffect="move";card.classList.add("target")}};
      card.ondragleave=e=>{if(!card.contains(e.relatedTarget))card.classList.remove("target")};
      card.ondrop=e=>{
        if(!dragging)return;
        e.preventDefault();const src=dragging;dragging="";
        if(src!==id)update(C.move(album(),src,i));else render();
      };
    }
    return card;
  }
  function manual(){return !reviewer&&active==="all"&&order==="manual"}
  function render() {
    const b=album(),rows=shown();
    $("title").textContent=demo&&b.title==="雾港漫游"?(lang?"Fogbound":"雾港漫游"):b.title;
    $("sort").value=order;$("undo").disabled=!state.canUndo;$("redo").disabled=!state.canRedo;
    $("print").disabled=!rows.length;
    $("export").disabled=reviewer&&!rows.length;
    $("add").disabled=!reviewer&&!demo&&b.items.length>=C.limits.count;
    const stats=[b.items.length,b.items.filter(r=>r.picked).length,b.items.filter(r=>r.stars===0).length];
    $("counts").replaceChildren(...["total","saved","unratedCount"].map((key,i)=>{
      const s=el("span");s.append(el("b","",stats[i])," "+t(key));return s;
    }));
    $("filters").querySelectorAll("button").forEach(b=>b.setAttribute("aria-pressed",String(active===b.dataset.filter)));
    const cur=document.activeElement, focus=cur?.closest(".frame")?.dataset.id;
    const key=cur?.dataset.rating?"[data-rating='"+cur.dataset.rating+"']":cur?.classList.contains("pick")?".pick":".inspect";
    gallery.classList.toggle("contain",!cover);gallery.classList.toggle("no-names",!names);
    gallery.replaceChildren(...rows.map(frame));
    if(focus){
      const target=Array.from(gallery.children).find(n=>n.dataset.id===focus);
      (target?.querySelector(key)||$("filters").querySelector("[aria-pressed=true]")).focus({preventScroll:true});
    }
    setScale(thumbSize);
    const empty=$("empty");empty.hidden=!!rows.length;
    if(!rows.length){
      empty.replaceChildren(glyph("camera"),el("h2","",t(b.items.length?"noResult":"empty")));
      if(b.items.length)empty.append(btn(t("showAll"),null,()=>{active="all";render()},"minor"));
      else if(!reviewer)empty.append(el("p","",t("formats")),btn(t("add"),"add",()=>$("photos").click(),"major"));
    }
    $("hint").textContent=t(reviewer?"reviewHint":demo?"demo":"local");
    $("reset").hidden=reviewer;
    $("reset").textContent=t(demo||b.items.length?"reset":"restore");$("reset").onclick=reset;
    if(!window.matchMedia("print").matches)printer.replaceChildren();
  }
  function dialog(label,isViewer=false) {
    modal.classList.toggle("viewer",isViewer);
    $("modalTitle").textContent=label;
    panel.replaceChildren();
    if(!modal.open)modal.showModal();
    modal.scrollTop=0;$("close").focus({preventScroll:true});
  }
  function dismiss() {
    if(!busy)modal.close();
  }
  const line=(s,cls="")=>panel.append(el("p",cls,s));
  function action(label,fn,detail="",root=panel) {
    const b=btn(label,null,()=>{dismiss();fn()},"row");
    if(detail)b.firstChild.append(el("small","",detail));
    b.append(glyph("next"));root.append(b);return b;
  }
  function pair(label,confirm) {
    const buttons=el("div","pair"),yes=btn(label,null,confirm,"major");
    buttons.append(btn(t("cancel"),null,dismiss),yes);panel.append(buttons);return yes;
  }
  function check(text,initial) {
    const row=el("label","choice"),box=el("input");
    box.type="checkbox";box.checked=initial;row.append(box,el("span","",text));panel.append(row);return box;
  }
  function columns() {
    const row=el("label","between"),sel=el("select");
    for(const n of [2,3,4])sel.add(option(n+" × "+(n+1),n));
    sel.value=String(printCols);row.append(el("span","",t("printCols")),sel);panel.append(row);
    return sel;
  }
  function layoutDialog() {
    dialog(t("layout"));line(t("sizeHint"));
    const filename=check(t("showNames"),names),crop=check(t("cover"),cover),col=columns();
    pair(t("done"),()=>{names=filename.checked;cover=crop.checked;printCols=Number(col.value);dismiss();render()});
  }
  function rename() {
    dialog(t("rename"));
    const input=el("input");input.type="text";input.maxLength=C.limits.title;input.value=$("title").textContent;
    title(input,t("title"));panel.append(input);
    const ok=pair(t("save"),()=>{
      const name=input.value.trim();if(!name){input.focus();return}
      dismiss();update({...album(),title:name});
    });
    input.onkeydown=e=>{if(e.key==="Enter"&&!e.isComposing){e.preventDefault();ok.click()}};
    input.select();
  }
  function help() {
    dialog(t("help"));
    for(const key of reviewer?["reviewHint","guide4"]:["guide1","guide2","guide3","guide4","guide5","source","formats"])line(t(key));
  }
  function actionDialog() {
    dialog(t("actions"));
    if(!reviewer)action(t("receive"),()=>$("file").click());
    action(t("print"),printDialog).disabled=!shown().length;
    action(t("undo"),()=>undo(false)).disabled=!state.canUndo;
    action(t("redo"),()=>undo(true)).disabled=!state.canRedo;
    action(lang?"中文":"English",toggleLang);
    action(t("help"),help);
  }
  function reset() {
    if(!demo&&!album().items.length&&paint){
      demo=true;resetAlbum(samples());return;
    }
    dialog(t("reset"));line(t("warning"),"warn");
    action(t("project"),saveProject);
    action(t("reset"),()=>{demo=false;resetAlbum({id:uid(),title:t("fresh"),items:[]})});
    if(!demo&&paint)action(t("restore"),()=>{demo=true;resetAlbum(samples())});
  }
  function resetAlbum(b) {
    state=C.history(b);dirty=false;active="all";order="manual";
    serial=Math.max(0,...b.items.map(r=>r.serial));render();
  }
  function options(id) {
    const row=item(id),pos=album().items.indexOf(row);
    dialog(row.name);
    line(t("sourceSize")+" · "+row.w+" × "+row.h+" px");
    action(t("open"),()=>show(id));
    action(t("notes"),()=>comment(id),row.note);
    if(reviewer)return;
    if(manual()){
      action(t("left"),()=>update(C.move(album(),id,pos-1))).disabled=pos<=0;
      action(t("right"),()=>update(C.move(album(),id,pos+1))).disabled=pos===album().items.length-1;
      const to=el("select");title(to,t("move"));
      album().items.forEach((_,i)=>to.add(option(num(i+1),i)));
      to.value=String(pos);
      const group=el("div","between");
      group.append(el("span","",t("move")),to,btn(t("done"),null,()=>{dismiss();update(C.move(album(),id,Number(to.value)))},"minor"));
      panel.append(group);
    }else line(t("moveHint"));
    action(t("delete"),()=>update({...album(),items:album().items.filter(r=>r.id!==id)}),t("deleteHint")).classList.add("warn");
  }
  function comment(id,fromViewer=false) {
    const row=item(id);dialog(t("notes")+" · "+row.name);
    const area=el("textarea");area.id="comment";area.maxLength=C.limits.note;area.value=row.note;
    area.placeholder=t("noteHint");title(area,t("notes"));
    const caption=el("div");caption.id="caption";
    const hint=el("span"),counter=el("span");hint.textContent=t("notes");
    caption.append(hint,counter);panel.append(area,caption);
    area.oninput=()=>{counter.textContent=area.value.length+" / "+C.limits.note};area.oninput();
    pair(t("save"),()=>{
      mark(id,{note:area.value.replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/g," ")});
      if(fromViewer)show(id,true);else dismiss();
    });
    area.focus();
  }
  function show(id,keep=false) {
    if(!keep)viewIDs=shown().map(r=>r.id);
    currentID=id;
    const row=item(id);
    dialog(row.name,true);
    const screen=el("div");screen.id="screen";screen.tabIndex=0;
    const image=el("img");image.src=row.full;image.alt=row.name;image.draggable=false;screen.append(image);
    const controls=el("div","readout");controls.id="viewerBar";
    const nav=el("div","detail-title");
    nav.append(el("span","",t("sourceSize")+" · "+row.w+" × "+row.h+" px"),el("span","",t("zoomHint")));
    panel.append(screen,controls,nav);
    let point=null;
    screen.onpointerdown=e=>{
      if(!screen.classList.contains("zoomed")||e.pointerType!=="mouse")return;
      point=[screen.scrollLeft+e.clientX,screen.scrollTop+e.clientY];screen.setPointerCapture(e.pointerId);
      screen.classList.add("dragging");
    };
    screen.onpointermove=e=>{if(point){screen.scrollLeft=point[0]-e.clientX;screen.scrollTop=point[1]-e.clientY}};
    screen.onlostpointercapture=()=>{point=null;screen.classList.remove("dragging")};
    screen.ondblclick=()=>zoom(screen.classList.contains("zoomed")?1:2);
    viewerBar();zoom(1);screen.focus({preventScroll:true});
  }
  function zoom(n) {
    const screen=$("screen"),img=screen.querySelector("img"),row=item(currentID);
    n=Math.max(1,Math.min(4,n));
    screen.dataset.zoom=n;screen.classList.toggle("zoomed",n>1);
    const w=screen.clientWidth,h=screen.clientHeight,fit=Math.min(w/row.w,h/row.h);
    const W=Math.round(row.w*fit*n),H=Math.round(row.h*fit*n);
    img.style.width=n>1?W+"px":"";img.style.height=n>1?H+"px":"";
    img.style.margin=n>1?Math.max(0,(h-H)/2)+"px auto":"";
    screen.scrollLeft=Math.max(0,(W-w)/2);screen.scrollTop=Math.max(0,(H-h)/2);
    const zoomBox=$("zoomGroup");
    const less=btn(t("smaller"),"minus",()=>zoom(n-.5),"tight",true),
      more=btn(t("larger"),"add",()=>zoom(n+.5),"tight",true);
    less.disabled=n===1;more.disabled=n===4;
    zoomBox.replaceChildren(less,btn(n===1?t("fit"):n+"×",null,()=>zoom(1),"zoom-value"),more);
  }
  function step(delta) {
    const id=viewIDs[viewIDs.indexOf(currentID)+delta];
    if(id)show(id,true);
  }
  function viewerBar() {
    const row=item(currentID),pos=viewIDs.indexOf(currentID),box=$("viewerBar");
    const strip=el("div","readline"),prev=btn(t("prev"),"prev",()=>step(-1),"tight",true),
      next=btn(t("next"),"next",()=>step(1),"tight",true);
    prev.disabled=pos<=0;next.disabled=pos===viewIDs.length-1;
    strip.append(prev,el("span","",(pos+1)+" / "+viewIDs.length),next);
    const rating=el("div","rating-tools");
    rating.append(heart(row,false),stars(row),btn(t("notes")+(row.note?" •":""),"note",()=>comment(row.id,true)));
    const scales=$("zoomGroup")||el("div");scales.id="zoomGroup";
    box.replaceChildren(strip,rating,scales);
  }
  // Serialize only trusted application functions. User data is JSON text and is never code.
  function portable(role,b) {
    const pkg=C.safeJSON({role,album:b,lang,names:role==="review"?true:names,cover,printCols});
    const bootstrap="("+launch.toString()+")(("+C.makeCore.toString()+")(),"+
      (role==="project"&&paint?paint.toString():"null")+","+skin.toString()+
      ",JSON.parse(document.getElementById('package').textContent));";
    const end="<"+"/script>";
    const copyright="MIT License\n\nCopyright (c) 2026 Snapfolio contributors\n\n"+
      "Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the \"Software\"), "+
      "to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, "+
      "and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions:\n\n"+
      "The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software.\n\n"+
      "THE SOFTWARE IS PROVIDED \"AS IS\", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, "+
      "FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER "+
      "LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.";
    return '<!doctype html>\n<html><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1">'+
      '<meta name="color-scheme" content="dark"><meta name="referrer" content="no-referrer"><link rel="icon" href="data:,">'+
      '<title>Snapfolio</title>\n<!-- Software only; photos and notes retain their own rights.\n'+copyright+'\n-->\n</head>'+
      '<body><noscript>Enable JavaScript. 请启用 JavaScript。</noscript>\n<script type="application/json" id="package">'+pkg+end+
      '\n<script>\n'+bootstrap+'\n'+end+'\n</body></html>\n';
  }
  function download(name,body,type) {
    const a=el("a");a.href=URL.createObjectURL(new Blob([body],{type}));a.download=name;
    document.body.append(a);a.click();a.remove();
    setTimeout(()=>URL.revokeObjectURL(a.href),30000);toast(t("hand"));
  }
  function saveProject() {
    download("snapfolio-project.html",portable("project",{...album(),title:$("title").textContent}),"text/html;charset=utf-8");
    dirty=false;
  }
  function saveReview() {
    const text=C.review(album(),reviewer);
    if(reviewer&&!C.parseReview(text).changes.length){toast(t("nothingToSend"));return}
    download("snapfolio-review.json",text,"application/json");
    if(reviewer){dirty=false;toast(t("feedback"))}
  }
  function saveCSV(){download("snapfolio.csv",C.csv(shown()),"text/csv;charset=utf-8")}
  function exportDialog() {
    dialog(t("export"));
    if(!reviewer) {
      action(t("reader"),proofDialog,t("readerHint")).disabled=!shown().length;
      action(t("project"),saveProject,t("projectHint"));
    }
    action(t("json"),saveReview,t(reviewer?"jsonReview":"allMarks"));
    action(t("csv"),saveCSV,t("csvHint")).disabled=!shown().length;
  }
  function proofDialog() {
    const rows=shown();
    dialog(t("preflight"));
    line(t("current")+" · "+count(rows.length));
    const anon=check(t("anon"),true),copy=check(t("carry"),false);
    line(t("privacy"),"warn");
    pair(t("download"),()=>{
      const b=C.proof({...album(),title:$("title").textContent},rows,{anonymous:anon.checked,copy:copy.checked});
      dismiss();download("snapfolio-proof.html",portable("review",b),"text/html;charset=utf-8");
    });
  }
  async function importReview(file) {
    if(!file||reviewer||busy)return;
    let result;
    try{
      if(file.size>C.limits.json)throw Error("size");
      result=C.merge(album(),new TextDecoder("utf-8",{fatal:true}).decode(await file.arrayBuffer()));
    }catch(err){
      dialog(t("receive"));line(t(err.message==="album"?"wrongAlbum":"invalidJson"),"warn");return;
    }
    dialog(t("merge"));
    const {diff,missing}=result;
    if(missing.length)line(t("missing")+" · "+missing.length,"warn");
    if(!diff.length){line(t("nothing"));return}
    line(count(diff.length)+" · "+t("mergeHint"));
    const list=el("div","diff");
    const display=v=>typeof v==="boolean"?t(v?"yes":"no"):v===""?"—":String(v);
    for(const {i,before,after,keys} of diff) {
      const row=el("p");row.append(el("b","",num(i+1)+"  "+before.name));
      row.append(keys.map(k=>t({picked:"reviewPicked",stars:"reviewStars",note:"reviewNote"}[k])+"  "+
        display(before[k])+" → "+display(after[k])).join("\n"));list.append(row);
    }
    panel.append(list);pair(t("apply"),()=>{dismiss();update(result.album);toast(t("done")+" · "+count(diff.length))});
  }
  function printDialog(){
    const visible=shown();if(!visible.length)return;
    dialog(t("printTitle"));line(t("current")+" · "+count(visible.length));line(t("printHint"));
    const col=columns(),showNames=check(t("showNames"),names);
    pair(t("proceed"),async()=>{
      printCols=Number(col.value);names=showNames.checked;dismiss();render();
      buildPages();await Promise.all([...printer.querySelectorAll("img")].map(img=>img.decode().catch(()=>{})));
      window.print();
    });
  }
  function buildPages(){
    if(!state||printer.childElementCount)return;
    const rows=shown(),pages=C.pagePlan(rows,printCols);
    let ordinal=0;
    pages.forEach((page,i)=>{
      const paper=el("article","paper");
      paper.style.setProperty("--pc",printCols);
      paper.style.setProperty("--ph",({2:62,3:44,4:32})[printCols]+"mm");
      const header=el("header");header.append(el("h2","",$("title").textContent),
        el("span","",num(i+1)+" / "+num(pages.length)));
      const cells=el("section");
      for(const row of page){
        ordinal++;
        const figure=el("figure"),image=el("img"),caption=el("figcaption");
        image.src=row.full;image.alt=names?row.name:"";
        const mark=row.picked?"[x]":"[ ]";
        if(names)caption.append(el("span","",row.name));
        caption.append(el("b","",num(ordinal)+"  "+mark+"  "+row.stars+" / 5"));
        figure.append(image,caption);cells.append(figure);
      }
      paper.append(header,cells,el("footer","","Snapfolio   /   "+count(rows.length)));
      printer.append(paper);
    });
  }
  function encode(bitmap,w,h) {
    const canvas=el("canvas");
    function jpeg(longEdge,quality) {
      [canvas.width,canvas.height]=C.fit(w,h,longEdge);
      const ctx=canvas.getContext("2d",{alpha:false});
      ctx.fillStyle="#ffffff";ctx.fillRect(0,0,canvas.width,canvas.height);
      ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality="high";
      ctx.drawImage(bitmap,0,0,canvas.width,canvas.height);
      const data=canvas.toDataURL("image/jpeg",quality);
      if(!data.startsWith("data:image/jpeg;base64,"))throw Error("encode");
      return data;
    }
    const full=jpeg(C.limits.edge,.86),thumb=jpeg(520,.84);
    canvas.width=canvas.height=1;
    return {full,thumb,w,h};
  }
  function samples() {
    const items=[];
    for(let i=0;i<12;i++){
      const board=paint(i);
      items.push({...encode(board,board.width,board.height),id:"demo-"+(i+1),name:"HBR_"+(1001+i)+".jpg",
        stars:[5,0,0,4,3,4,0,5,0,0,0,0][i],picked:[0,3,7].includes(i),note:"",serial:i+1});
      board.width=board.height=1;
    }
    return {id:"snapfolio-demo-1",title:"雾港漫游",items};
  }
  async function decode(file) {
    if(file.size>C.limits.bytes)throw Error("pixels");
    const header=C.header(new Uint8Array(await file.slice(0,C.limits.header).arrayBuffer()));
    const bitmap=await createImageBitmap(file,{imageOrientation:"from-image"});
    try {
      if(bitmap.width*bitmap.height!==header.w*header.h)throw Error("dimensions");
      return encode(bitmap,bitmap.width,bitmap.height);
    } finally {bitmap.close()}
  }
  function startImport(files) {
    if(reviewer||busy||!files.length)return;
    if(demo&&dirty){
      dialog(t("add"));line(t("warning"),"warn");
      action(t("project"),saveProject);
      action(t("add"),()=>load(files));
    }else load(files);
  }
  async function load(files) {
    const existing=demo?[]:album().items;
    const free=C.limits.count-existing.length;
    let used=existing.reduce((n,r)=>n+r.full.length+r.thumb.length,0);
    const imported=[],bad=[];
    let cancelled=false;
    busy=true;
    dialog(t("loading"));$("close").disabled=true;
    const progress=el("progress"),report=el("p");
    progress.max=Math.min(free,files.length);
    panel.append(progress,report,btn(t("stop"),null,()=>{cancelled=true},"minor"));
    try {
      for(let i=0;i<progress.max&&!cancelled;i++){
        const file=files[i];
        report.textContent=(i+1)+" / "+progress.max+" · "+file.name;
        await new Promise(resolve=>setTimeout(resolve,1));
        try{
          const data=await decode(file);
          const size=data.full.length+data.thumb.length;
          if(used+size>C.limits.total)throw Error("quota");
          used+=size;
          const name=file.name.replace(/[\u0000-\u001f\u007f]/g," ").slice(0,255)||"image.jpg";
          imported.push({...data,id:uid(),name,serial:(demo?0:serial)+imported.length+1,stars:0,picked:false,note:""});
        }catch(e){
          bad.push(file.name+" · "+t(e.message==="pixels"?"oversized":e.message==="quota"?"quota":"invalid"));
        }
        progress.value=i+1;
      }
    }finally{
      busy=false;$("close").disabled=false;dismiss();
    }
    if(cancelled){toast(t("aborted"));return}
    if(files.length>free)bad.push((files.length-free)+" · "+t("quota"));
    if(imported.length){
      const base=demo?{id:uid(),title:t("fresh")}:album();
      demo=false;resetAlbum({...base,items:[...existing,...imported]});dirty=true;
    }
    const message=t("importResult")+" · "+count(imported.length);
    if(!bad.length){toast(message);return}
    dialog(message);
    line(t("formats"));for(const s of bad)line(s,"warn");
  }
  function filesOnly(e){return Array.from(e.dataTransfer?.types||[]).includes("Files")}
  $("photos").onchange=e=>{const files=Array.from(e.target.files);e.target.value="";startImport(files)};
  $("file").onchange=e=>{const file=e.target.files[0];e.target.value="";importReview(file)};
  document.addEventListener("dragover",e=>{
    if(!filesOnly(e))return;
    e.preventDefault();
    if(!modal.open&&!reviewer&&!busy)$("drop").hidden=false;
  });
  document.addEventListener("dragleave",e=>{if(!e.relatedTarget)$("drop").hidden=true});
  document.addEventListener("drop",e=>{
    if(!filesOnly(e))return;
    e.preventDefault();$("drop").hidden=true;
    if(!modal.open&&!reviewer&&!busy)startImport(Array.from(e.dataTransfer.files));
  });
  document.addEventListener("keydown",e=>{
    if(e.isComposing||busy||["INPUT","TEXTAREA","SELECT"].includes(e.target.tagName))return;
    const key=e.key.toLowerCase(),mod=e.ctrlKey||e.metaKey;
    if(mod&&!modal.open){
      if(key==="z"||key==="y"){e.preventDefault();undo(e.shiftKey||key==="y")}
      if(key==="s"){e.preventDefault();if(reviewer)saveReview();else saveProject()}
    }
    if(!modal.open||!modal.classList.contains("viewer")||mod||e.altKey)return;
    if(key==="arrowleft"||key==="arrowright"){e.preventDefault();step(key==="arrowleft"?-1:1)}
    if(/^[0-5]$/.test(key))mark(currentID,{stars:Number(key)});
    if(key==="p"&&!e.repeat)mark(currentID,{picked:!item(currentID).picked});
    if(key==="+"||key==="="||key==="-")zoom(Number($("screen").dataset.zoom)+(key==="-"?-.5:.5));
  });
  modal.addEventListener("cancel",e=>{if(busy)e.preventDefault()});
  modal.addEventListener("click",e=>{
    if(e.target!==modal||busy)return;
    const r=modal.getBoundingClientRect();
    if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dismiss();
  });
  window.addEventListener("beforeprint",buildPages);
  window.addEventListener("afterprint",()=>printer.replaceChildren());
  window.addEventListener("beforeunload",e=>{if(dirty||busy){e.preventDefault();e.returnValue=""}});
  window.addEventListener("resize",()=>{
    if(!state)return;
    setScale(thumbSize);
    if(modal.open&&modal.classList.contains("viewer"))zoom(1);
  });
  $("sort").parentElement.append(glyph("down"));
  localize();
  resetAlbum(payload?.album||samples());
  $("package")?.remove();
})(globalThis.Snapfolio,globalThis.drawPlate,globalThis.snapStyle);
