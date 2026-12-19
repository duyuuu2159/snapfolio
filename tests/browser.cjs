/* Optional integration dependencies: playwright-core and a local Chromium executable.
 * Executes the actual file:// app, generated HTML readers and editable copies offline.
 */
"use strict";
const fs=require("node:fs"),path=require("node:path"),{pathToFileURL}=require("node:url");
const assert=require("node:assert/strict");
const {chromium}=require("playwright-core");
const root=path.resolve(__dirname,"..");
const entry=path.resolve(process.env.STUDIO_PATH||path.join(root,"index.html"));
const out=path.resolve(process.env.QA_OUT||path.join(root,"dist","qa"));
const file=name=>path.join(out,name);
const desktop={width:1440,height:940};
const phone={width:390,height:844};
const widths=[320,360,375,390,412,480,520,560,639,700,701,768,820,890,891,960,1024,1060,1160,1280,1440,1920];
const records={widths,requests:[],errors:[],warnings:[],checks:[]};
fs.mkdirSync(out,{recursive:true});
async function layout(page,lang) {
  for(const width of widths) {
    await page.setViewportSize({width,height:844});
    const defects=await page.evaluate(async()=>{
      await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));
      const issues=[];
      if(document.documentElement.scrollWidth>innerWidth)issues.push(["page",document.documentElement.scrollWidth,innerWidth]);
      for(const node of document.querySelectorAll(".mast,.tools,.prefs,.filters,.frame,.desc,.intro,.foot,.readout,.rating-tools")){
        if(!node.clientWidth)continue;
        if(node.scrollWidth>node.clientWidth+1)issues.push([node.className,node.scrollWidth,node.clientWidth]);
      }
      for(const el of document.querySelectorAll("button,select")){
        const r=el.getBoundingClientRect();
        if(!r.width)continue;
        if(r.left<-1||r.right>innerWidth+1||r.width<21||r.height<23)issues.push([el.id||el.className,r.left,r.right,r.width,r.height]);
        if(!el.getAttribute("aria-label")&&!el.textContent.trim())issues.push("No name: "+el.id);
      }
      const art=document.querySelectorAll(".frame img");
      if(!art[0].naturalWidth)issues.push("no proof");
      return issues;
    });
    assert.deepEqual(defects,[],lang+" @ "+width+" "+JSON.stringify(defects.slice(0,4)));
  }
  await page.setViewportSize(desktop);records.checks.push(lang+" responsive");
}
async function fixture(page) {
  const b64=await page.evaluate(()=>{
    const canvas=document.createElement("canvas");
    function build(w,h,type) {
      canvas.width=w;canvas.height=h;
      const ctx=canvas.getContext("2d");
      ctx.fillStyle="#df8855";ctx.fillRect(0,0,w,h/2);
      ctx.fillStyle="#1d535a";ctx.fillRect(w/4,h/2,3*w/4,h/2);
      return canvas.toDataURL("image/"+type,.92).split(",")[1];
    }
    return [build(2100,1400,"jpeg"),build(480,640,"png"),build(304,202,"webp")];
  });
  const [jpeg,png,webp]=b64.map(a=>Buffer.from(a,"base64"));
  // Minimal little-endian TIFF APP1: 6 = rotate 90 degrees clockwise.
  const exif=Buffer.from("ffe1002245786966000049492a0008000000010012010300010000000600000000000000","hex");
  const rotated=Buffer.concat([jpeg.subarray(0,2),exif,jpeg.subarray(2)]);
  const frame=(name,mimeType,buffer)=>({name,mimeType,buffer});
  const large=Buffer.from(png.subarray(0,32));large.writeUInt32BE(50000,16);
  return [
    frame("A-01.jpg","image/jpeg",rotated),frame("B-02.png","image/png",png),
    frame("C-03.webp","image/webp",webp),frame("B-02.png","image/png",png),
    frame("broken.jpeg","image/jpeg",Buffer.from("not actually jpeg")),
    frame("too-big.png","image/png",large)
  ];
}
async function download(page,selector,name) {
  const [dl]=await Promise.all([page.waitForEvent("download"),page.locator(selector).click()]);
  await dl.saveAs(file(name));
  assert.equal(await dl.failure(),null);return fs.readFileSync(file(name));
}
async function run(){
 const browser=await chromium.launch({executablePath:process.env.BROWSER_EXE,headless:true});
 records.browser=browser.version();
 try{
  async function visit(html=entry,mobile=false) {
    const p=await browser.newPage({locale:"zh-CN",viewport:mobile?phone:desktop,hasTouch:mobile,acceptDownloads:true});
    p.setDefaultTimeout(7500);
    p.on("pageerror",err=>{records.errors.push(err.message);console.error(err.message)});
    p.on("request",r=>{if(/^https?:/.test(r.url()))records.requests.push(r.url())});
    p.on("console",m=>{if(["warning","error"].includes(m.type()))records.warnings.push(m.text())});
    await p.context().setOffline(true);
    await p.addInitScript(()=>{
      Object.defineProperty(window,"localStorage",{get(){throw Error("storage disabled")}});
      window.print=()=>{window.printOpened=true};
    });
    const expected=pathToFileURL(html).href;
    await p.goto(expected);
    assert.equal(p.url(),expected);assert.match(await p.title(),/Snapfolio/);
    await p.waitForSelector("#gallery .frame");
    await p.waitForFunction(()=>document.querySelector(".frame img").naturalWidth>0);
    return p;
  }
  const p=await visit();
  const click=s=>p.locator(s).first().click();
  const count=async target=>assert.equal(await p.locator(".frame").count(),target);
  const title=()=>p.innerText("#modalTitle");
  const close=()=>click("#close");
  const first=".frame:first-child";
  const shot=async n=>p.screenshot({path:file(n+".png")});
  const pdf=async name=>p.pdf({path:file(name+".pdf"),format:"A4",preferCSSPageSize:true,printBackground:true});
  await count(12);
  assert.equal(await p.innerText("#title"),"雾港漫游");
  assert.match(await p.innerText("#counts"),/12/);
  await shot("desktop-zh");
  await layout(p,"zh");await click("#language");await layout(p,"en");
  assert.equal(await p.innerText("#title"),"Fogbound");await shot("desktop-en");
  await click("#language");
  await click("[data-filter='picked']");await count(3);
  await click("[data-filter='high']");await count(4);
  await click("[data-filter='unrated']");await count(7);
  await click("[data-filter='all']");await count(12);
  await click("#larger");
  assert.equal(await p.locator("#gallery").evaluate(el=>getComputedStyle(el).gridTemplateColumns.split(" ").length),3);
  await click("#smaller");
  await click("#layout");
  await p.locator("#content input").first().uncheck();
  await p.locator("#content input").last().uncheck();
  await click("#content .major");
  assert.match(await p.getAttribute("#gallery","class"),/no-names/);
  assert.equal(await p.locator(first+" img").evaluate(e=>getComputedStyle(e).objectFit),"contain");
  await click("#layout");await p.locator("#content input").first().check();
  await p.locator("#content input").last().check();await click("#content .major");
  await click("#print");await click("#content .major");
  await p.waitForFunction(()=>window.printOpened);
  assert.equal(await p.locator(".paper").count(),1);
  await pdf("fogbound");
  await click("#print");await p.locator("#content select").selectOption("2");
  await p.evaluate(()=>{window.printOpened=false});await click("#content .major");
  await p.waitForFunction(()=>window.printOpened);
  assert.equal(await p.locator(".paper").count(),2);await pdf("two-columns");
  await click("#print");await p.locator("#content select").selectOption("4");
  await p.evaluate(()=>{window.printOpened=false});await click("#content .major");
  await p.waitForFunction(()=>window.printOpened);
  assert.equal(await p.locator(".paper").count(),1);await pdf("four-columns");
  records.checks.push("filters, grid scale, layout; A4 print at 2, 3 and 4 columns");
  await click("#export");await click("#content .row:nth-of-type(1)");
  await download(p,"#content .major","fogbound-proof.html");
  await click(first+" .inspect");await shot("viewer");
  await p.keyboard.press("ArrowRight");assert.equal(await title(),"HBR_1002.jpg");
  await p.keyboard.press("5");await p.keyboard.press("p");
  await p.keyboard.press("+");
  assert.equal(await p.getAttribute("#screen","data-zoom"),"1.5");
  await click("#zoomGroup .zoom-value");assert.equal(await p.getAttribute("#screen","data-zoom"),"1");
  await p.keyboard.press("Escape");
  assert.equal(await p.locator(".frame:nth-child(2) .on").count(),5);
  await p.keyboard.press("Control+z");await p.keyboard.press("Control+z");
  assert.equal(await p.locator(".frame:nth-child(2) .on").count(),0);
  await click("#redo");assert.equal(await p.locator(".frame:nth-child(2) .on").count(),5);
  await click("#undo");
  await p.locator(first+" .inspect").dragTo(p.locator(".frame:nth-child(3) .inspect"));
  assert.equal(await p.innerText(".frame:nth-child(3) .filename"),"HBR_1001.jpg");
  await p.selectOption("#sort","first");assert.equal(await p.innerText(first+" .filename"),"HBR_1001.jpg");
  await p.selectOption("#sort","manual");await click("#undo");
  records.checks.push("viewer navigation, ratings, zoom, drag, undo and redo");
  const files=await fixture(p);
  await p.setInputFiles("#photos",files);
  await p.locator("#content .row").last().click(); // edited demo: confirm replacement
  await p.waitForFunction(()=>document.querySelector("#modalTitle").textContent.includes("导入结果"));
  assert.match(await p.innerText("#content"),/broken\.jpeg/);
  assert.match(await p.innerText("#content"),/too-big\.png/);await close();await count(4);
  const authorFiles=await p.locator(".filename").allTextContents();
  assert.deepEqual(authorFiles,["A-01.jpg","B-02.png","C-03.webp","B-02.png"]);
  await click(first+" .inspect");
  const dimensions=await p.locator("#screen img").evaluate(async img=>{await img.decode();return [img.naturalWidth,img.naturalHeight]});
  assert.deepEqual(dimensions,[1067,1600]);assert.match(await p.innerText(".detail-title"),/1400 × 2100/);
  await close();
  const ids=await p.locator(".frame").evaluateAll(nodes=>nodes.map(n=>n.dataset.id));
  assert.equal(new Set(ids).size,4);
  const albumName="Gulls < 3 & coast";
  await click("#rename");await p.fill("#content input",albumName);await click("#content .major");
  await click(first+" [data-rating='2']");await click(first+" .pick");
  await click(".frame:nth-child(2) .pick");
  await click(".frame:nth-child(2) .options");await click("#content .row:nth-of-type(2)");
  await p.fill("#comment","original note");await click("#content .major");
  await click("#export");
  const projectBytes=await download(p,"#content .row:nth-of-type(2)","saved.html");
  assert(projectBytes.includes(Buffer.from("Gulls \\u003c 3 \\u0026 coast")));
  await click("[data-filter=picked]");await count(2);
  await click("#export");await click("#content .row:nth-of-type(1)");
  const proof=await download(p,"#content .major","proof.html");
  for(const secret of ["A-01.jpg","original note","B-02.png","C-03.webp","Gulls",ids[2],ids[3]])
    assert(!proof.includes(Buffer.from(secret)),secret);
  records.checks.push("JPEG/EXIF, PNG, WebP, duplicates, broken and oversized files, editable and anonymous exports");
  const recipient=await visit(file("proof.html"),true);
  assert.equal(await recipient.locator(".frame").count(),2);
  assert.equal(await recipient.innerText("#title"),"Contact sheet");
  assert.equal(await recipient.locator(".on").count(),0);
  assert(!await recipient.locator("#rename").isVisible());
  await recipient.tap(".frame:first-child [data-rating='5']");
  await recipient.tap(".frame:nth-child(2) .inspect");
  await recipient.tap(".rating-tools > button:last-child");
  const note=' =1+1\n“潮汐” </script> & <image>';
  await recipient.fill("#comment",note);
  await recipient.tap("#content .major");await recipient.tap("#close");
  const feedback=await download(recipient,"#add","returned.json");
  const result=JSON.parse(feedback);
  assert.deepEqual(result.changes,[{id:ids[0],stars:5},{id:ids[1],note}]);
  assert(!feedback.includes(Buffer.from("base64")));
  const project=await visit(file("saved.html"));
  assert.equal(await project.innerText("#title"),albumName);
  await project.locator(first+" .options").click();
  await project.selectOption("#content select","3");await project.locator("#content .between button").click();
  assert.equal(await project.locator(".frame").last().getAttribute("data-id"),ids[0]);
  const uploadJson=async body=>{
    await project.setInputFiles("#file",{name:"feedback.json",mimeType:"application/json",buffer:Buffer.from(body)});
    await project.waitForSelector("#modal[open]");
  };
  await uploadJson(JSON.stringify({...result,album:"other"}));
  assert.match(await project.innerText("#content"),/相册编号不符/);await project.click("#close");
  await uploadJson("not json");assert.match(await project.innerText("#content"),/无效/);await project.click("#close");
  await uploadJson(feedback);
  assert.equal(await project.locator(".diff p").count(),2);await project.click("#content .major");
  assert.equal(await project.locator(".frame:last-child .on").count(),5);
  assert.equal(await project.locator(".frame:last-child .pick").getAttribute("aria-pressed"),"true");
  await project.click("#undo");assert.equal(await project.locator(".frame:last-child .on").count(),2);
  await project.click("#redo");assert.equal(await project.locator(".frame:last-child .on").count(),5);
  await project.click("#export");
  const csv=(await download(project,"#content .row:nth-of-type(4)","choices.csv")).toString("utf8");
  assert(csv.startsWith("\uFEFF"));assert(csv.includes("' =1+1"));
  assert(csv.includes("“潮汐” </script> & <image>"));
  await project.click("#export");
  await download(project,"#content .row:nth-of-type(2)","updated.html");
  const reopened=await visit(file("updated.html"));
  await reopened.locator(first+" .options").click();await reopened.locator("#content .row:nth-of-type(2)").click();
  assert.equal(await reopened.inputValue("#comment"),note);
  await reopened.click("#close");
  await reopened.locator(first+" .options").click();
  await reopened.locator("#content .row.warn").click();
  assert.equal(await reopened.locator(".frame").count(),3);
  await reopened.click("#undo");assert.equal(await reopened.locator(".frame").count(),4);
  records.checks.push("touch reviewer → sparse JSON → reordered project → preview → apply → undo → redo → CSV → reopen");
  await project.setInputFiles("#photos",[files[1],files[2]]);
  await project.waitForFunction(()=>document.querySelectorAll(".frame").length===6);
  assert(await project.isDisabled("#undo"));
  const mobile=await visit(entry,true);
  await mobile.screenshot({path:file("mobile-zh.png")});
  await mobile.tap(first+" .pick");await mobile.tap("[data-filter='picked']");
  assert.equal(await mobile.locator(".frame").count(),2);
  await mobile.tap("#actions");await mobile.locator("#content button").filter({hasText:"English"}).tap();
  assert.equal(await mobile.innerText("#title"),"Fogbound");
  await mobile.tap(first+" .inspect");await mobile.tap("#zoomGroup button:last-child");
  assert.equal(await mobile.getAttribute("#screen","data-zoom"),"1.5");
  await mobile.tap("#close");
  records.checks.push("append resets undo, touch filters, language and zoom, storage disabled");
  const stress=await visit();
  stress.setDefaultTimeout(30000);
  const tiny=await stress.evaluate(()=>{
    const c=document.createElement("canvas");c.width=32;c.height=32;
    c.getContext("2d").fillRect(2,2,12,12);
    return c.toDataURL("image/png").split(",")[1];
  });
  const batch=Array.from({length:121},(_,i)=>({name:"shot-"+i+".png",mimeType:"image/png",buffer:Buffer.from(tiny,"base64")}));
  await stress.setInputFiles("#photos",batch);
  await stress.locator("#content button.minor").click();
  await stress.waitForFunction(()=>!document.getElementById("modal").open);
  assert.equal(await stress.locator(".frame").count(),12);
  await stress.setInputFiles("#photos",batch);
  await stress.waitForFunction(()=>document.querySelectorAll(".frame").length===120);
  assert.match(await stress.innerText("#content"),/120/);
  await stress.click("#close");assert(await stress.isDisabled("#add"));
  await stress.locator(".frame:last-child .pick").click();await stress.click("[data-filter='picked']");
  assert.equal(await stress.locator(".frame").count(),1);
  assert.equal(await stress.locator(".filename").innerText(),"shot-119.png");
  records.checks.push("cancelled import kept demo, 121-image batch accepted 120 frames with explicit warning");
  assert.deepEqual(records.requests,[]);assert.deepEqual(records.errors,[]);assert.deepEqual(records.warnings,[]);
  fs.writeFileSync(file("browser.json"),JSON.stringify(records,null,2)+"\n");
  console.log("PASS: "+records.checks.join("; ")+". "+widths.length+" widths × 2 locales. No HTTP, page errors or console warnings.");
 }finally{await browser.close()}
}
run().catch(err=>{console.error(err);process.exitCode=1});
