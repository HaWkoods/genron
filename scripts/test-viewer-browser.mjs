import assert from "node:assert/strict";
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import {chromium} from "playwright-core";
const base=path.resolve("_site");
const types={".html":"text/html; charset=utf-8",".mjs":"text/javascript; charset=utf-8",".js":"text/javascript; charset=utf-8",".css":"text/css; charset=utf-8",".json":"application/json",".pdf":"application/pdf",".woff2":"font/woff2",".woff":"font/woff",".ttf":"font/ttf",".svg":"image/svg+xml"};
const server=http.createServer((req,res)=>{
 const pathname=new URL(req.url,"http://localhost").pathname;
 const file=path.resolve(base,"."+pathname.replace(/\/$/,"/index.html"));
 if(!file.startsWith(base+path.sep)||!fs.existsSync(file)||!fs.statSync(file).isFile()){res.writeHead(404);res.end();return}
 res.setHeader("Content-Type",types[path.extname(file)]??"application/octet-stream");fs.createReadStream(file).pipe(res);
});
await new Promise(resolve=>server.listen(0,"127.0.0.1",resolve));
const origin="http://127.0.0.1:"+server.address().port+"/";
let browser;
try{
 const executablePath=process.env.CHROME_BIN??["/usr/bin/google-chrome","/usr/bin/google-chrome-stable","/usr/bin/chromium"].find(p=>fs.existsSync(p));
 if(!executablePath)throw Error("Chrome not available");
 browser=await chromium.launch({executablePath,headless:true,args:["--no-sandbox"]});
 const page=await browser.newPage({viewport:{width:1440,height:1000}});
 const errors=[];page.on("pageerror",e=>{errors.push(e.message);console.error(e)});
 // Hierarchy is generated from the canonical plan; planned nodes never point to nonexistent PDFs.
 await page.goto(origin);await page.locator(".part-group").first().waitFor();
 const planData=JSON.parse(fs.readFileSync(path.join(base,"data.json"),"utf8"));
 const appT=t=>t?.note_type==="application"||(Number(t?.id?.slice(2))>=53&&Number(t?.id?.slice(2))<=62);
 const appIds=new Set(planData.treatises.filter(appT).map(t=>t.id));
 const appNotes=planData.notes.filter(n=>appIds.has(n.treatise));
 const appNos=new Set(appNotes.map(n=>n.number));
 const ordinaryPlan=planData.plan.filter(n=>!appIds.has(n.treatise));
 const ordinaryEntries=planData.entries.filter(e=>!appNos.has(e.position[0]));
 const exerciseItems=[...planData.problems,...planData.entries.filter(e=>appNos.has(e.position[0])).map(e=>({id:e.id,treatise:appNotes.find(n=>n.number===e.position[0]).treatise}))];
 assert.equal(await page.locator(".part-group").count(),planData.parts.length);
 assert.equal(await page.locator(".treatise-group").count(),planData.treatises.filter(t=>!appT(t)).length);
 assert.equal(await page.locator(".part-group[open],.treatise-group[open],.paper-group[open]").count(),0,"Classifications initially closed");
 assert.equal(await page.locator(".paper-group").count(),(planData.sections??[]).filter(s=>ordinaryPlan.some(n=>n.section===s.id)).length);
 for(const s of planData.sections??[]){
  const expected=ordinaryPlan.filter(n=>n.section===s.id).sort((a,b)=>a.display_number.localeCompare(b.display_number,undefined,{numeric:true})).map(n=>n.number);
  const actual=await page.locator('.paper-group[data-section="'+s.id+'"] .note-result').evaluateAll(els=>els.map(el=>Number(el.dataset.note)));
  assert.deepEqual(actual,expected,"Paper reading order "+s.id);
 }
 await page.locator(".part-summary").first().click();
 assert.equal(await page.locator(".part-group[open]").count(),1);
 assert.equal(await page.locator(".treatise-group[open]").count(),0);
 assert.equal(await page.locator(".note-result").count(),ordinaryPlan.length);
 // Test actual publication state, including the fully published plan.
 const publishedNumbers=new Set(planData.notes.map(n=>n.number));
 const plannedNotes=ordinaryPlan.filter(n=>n.status==="planned"&&!publishedNumbers.has(n.number));
 assert.equal(await page.locator('.note-result[data-status="planned"]').count(),plannedNotes.length);
 assert.equal(await page.locator('.note-result[data-status="planned"] > a[href*="note="]').count(),0);
 assert.equal(await page.locator('.note-result > a[href*="note="]').count(),publishedNumbers.size-appNotes.length,"Every ordinary published note has a body link");
 for(const n of plannedNotes){
  const row=page.locator('.note-result[data-note="'+n.number+'"]');
  const links=await row.locator('a[href*="note="]').evaluateAll(els=>els.map(e=>Number(new URL(e.href).searchParams.get("note"))));
  assert.deepEqual(links.sort((a,b)=>a-b),n.depends_on.filter(d=>publishedNumbers.has(d)).sort((a,b)=>a-b),"Published prerequisite links for N-"+n.number);
 }
 const plannedFixture=plannedNotes[0];
 if(plannedFixture){
  await page.getByRole("searchbox").fill("N-"+plannedFixture.number);
  const planned=page.locator('.note-result[data-note="'+plannedFixture.number+'"]');
  await planned.waitFor();
  assert.equal(await planned.getAttribute("data-status"),"planned");
  assert.equal(await planned.locator("strong.planned-title").count(),1);
  assert.equal(await planned.locator(':scope > a[href*="note="]').count(),0);
  await page.getByRole("button",{name:"公開済み",exact:true}).click();
  assert.equal(await page.locator(".note-result").count(),0);
 }else{
  await page.getByRole("button",{name:"制作予定",exact:true}).click();
  assert.equal(await page.locator(".note-result").count(),ordinaryPlan.filter(n=>!publishedNumbers.has(n.number)).length);
  await page.getByRole("button",{name:"公開済み",exact:true}).click();
  assert.equal(await page.locator(".note-result").count(),publishedNumbers.size-appNotes.length);
 }
 // A newly published draft must be searchable and link to its Web body.
 const draftFixture=planData.notes.find(n=>n.review_status==="draft"&&!appNos.has(n.number));
 if(draftFixture){
  await page.getByRole("searchbox").fill("N-"+draftFixture.number);
  const draft=page.locator('.note-result[data-note="'+draftFixture.number+'"]');
  await draft.waitFor();
  assert.equal(await draft.getAttribute("data-status"),"draft");
  assert.equal(await draft.locator("strong.planned-title").count(),0);
  assert.match(await draft.locator(':scope > a').getAttribute("href"),new RegExp("note="+draftFixture.number+"(?:&|$)"));
 }
 await page.getByRole("searchbox").fill("選択公理");await page.locator('.note-result[data-note="3"] > a').filter({hasText:"選択公理"}).waitFor();
 await page.getByRole("button",{name:"すべて",exact:true}).click();await page.getByRole("searchbox").fill("N-8");await page.locator('.note-result[data-note="8"]').waitFor();assert.equal(await page.locator(".note-result").count(),1);
 const note8=planData.plan.find(n=>n.number===8);
 await page.getByRole("searchbox").fill(note8.display_number);
 await page.locator('.note-result[data-note="8"]').waitFor();
 assert.equal(await page.locator(".note-result").count(),1);
 assert.match(await page.locator('.note-result[data-note="8"] .result-head').innerText(),/04\.08\.01/);



 // Exercise the map route from navigation and direct URL.
 await page.getByRole("link",{name:"数学構造地図",exact:true}).click();
 await page.locator(".map-stage canvas").first().waitFor();
 assert.equal(await page.getByRole("combobox",{name:"検索結果"}).locator("option").count(),planData.plan.length+1);
 await page.getByRole("searchbox",{name:"ノート検索"}).fill("N-3");
 await page.getByRole("combobox",{name:"検索結果"}).selectOption("3");
 await page.locator(".map-panel h2").filter({hasText:planData.plan.find(n=>n.number===3).display_number}).waitFor();
 await page.getByRole("combobox",{name:"依存方向"}).selectOption("path");
 await page.getByRole("combobox",{name:"表示範囲"}).selectOption("local");
 await page.getByRole("button",{name:"＋",exact:true}).click();
 await page.getByRole("button",{name:"全体に戻す",exact:true}).click();
 await page.goto(origin+"?view=map");await page.locator(".map-stage canvas").first().waitFor();
 assert.deepEqual(errors,[],"Map JavaScript errors");



 // Knowledge paths are computed at entry level and projected onto notes only afterwards.
 const pathById=new Map(planData.entries.map(e=>[e.id,e]));
 const pathReverse=new Map(planData.entries.map(e=>[e.id,[]]));
 for(const e of planData.entries)for(const d of e.depends_on)pathReverse.get(d).push(e.id);
 const pathExpected=(id,dir,direct)=>{
  const walk=forward=>{const seen=new Set([id]),queue=[id];for(let i=0;i<queue.length;i++){if(direct&&i>0)break;for(const x of (forward?pathReverse.get(queue[i]):pathById.get(queue[i]).depends_on))if(!seen.has(x)){seen.add(x);queue.push(x)}}return seen};
  return new Set([...(dir==="down"?[]:walk(false)),...(dir==="up"?[]:walk(true)),id]);
 };
 async function checkPath(id,dir,direct){
  const ids=pathExpected(id,dir,direct),expectedNotes=[...new Set([...ids].map(x=>pathById.get(x).position[0]))].sort((a,b)=>a-b);
  assert.deepEqual(await page.locator(".path-note").evaluateAll(els=>els.map(e=>Number(e.dataset.note)).sort((a,b)=>a-b)),expectedNotes);
  assert.equal(await page.locator(".path-note .web-entry").count(),0,"Bodies are not rendered initially");
  assert.equal(await page.locator(".path-note-disclosure[open]").count(),0);
  await page.locator(".path-note-disclosure").evaluateAll(els=>els.forEach(e=>e.open=true));
  await page.waitForFunction(()=>document.querySelectorAll(".path-note-body .web-entry").length>0 && [...document.querySelectorAll(".path-note-body")].every(e=>e.querySelector(".web-entry")));
  assert.deepEqual(await page.locator(".path-entry").evaluateAll(els=>els.map(e=>e.dataset.knowledge).sort()),[...ids].sort());
  assert.equal(await page.locator(".path-note[data-note='"+pathById.get(id).position[0]+"']").count(),1);
  const planByNo=new Map(planData.plan.map(n=>[n.number,n]));
  const sign=await page.getByRole("combobox",{name:"ノートの並び順"}).inputValue()==="desc"?-1:1;
  const orderedNotes=expectedNotes.slice().sort((a,b)=>sign*(planByNo.get(a).depth-planByNo.get(b).depth)||a-b);
  assert.deepEqual(await page.locator(".path-note").evaluateAll(els=>els.map(e=>Number(e.dataset.note))),orderedNotes,"Note layer ordering");
  assert.deepEqual(await page.locator(".path-index-list a").evaluateAll(els=>els.map(e=>Number(e.hash.slice(3)))),orderedNotes,"Index matches body ordering");
  const mode=await page.getByRole("combobox",{name:"ノートの表示内容"}).inputValue();
  const expectedFull=mode==="full"?planData.entries.filter(e=>expectedNotes.includes(e.position[0])).map(e=>e.id):[...ids];
  assert.deepEqual(await page.locator(".path-note .web-entry").evaluateAll(els=>els.map(e=>e.id).sort()),expectedFull.sort(),"Full note bodies or relevant entries");
  assert.equal(await page.locator(".path-selected-entry").count(),1);
  assert.equal(await page.locator(".path-note .web-proof[open]").count(),0,"Proofs initially closed");
  assert.equal(await page.locator(".path-note .web-figure-toggle[open]").count(),0,"Figures initially closed in knowledge paths");
  assert.equal(await page.locator(".path-note .web-figure-toggle").count(),expectedFull.reduce((sum,id)=>sum+(pathById.get(id).figures??[]).length,0),"Figures preserved in related-note reader");
  assert.ok(await page.locator(".path-note .web-entry p,.path-note .web-entry .web-paragraph").count()>0,"Source text rendered");

 }
 await page.goto(origin+"?view=knowledge-path");
 await page.locator(".knowledge-path").waitFor();
 await page.getByRole("searchbox",{name:"知識の検索"}).fill("Lagrangeの定理");
 await page.getByRole("combobox",{name:"対象の知識"}).selectOption("K-000315");
 await checkPath("K-000315","up",false);
 await page.getByRole("combobox",{name:"知識の依存方向"}).selectOption("down");
 await checkPath("K-000315","down",false);
 await page.getByRole("combobox",{name:"知識の依存方向"}).selectOption("both");
 await page.getByRole("combobox",{name:"知識の依存範囲"}).selectOption("direct");
 await checkPath("K-000315","both",true);
 await page.reload();await page.locator(".path-target").waitFor();
 await checkPath("K-000315","both",true);
 await page.getByRole("combobox",{name:"ノートの表示内容"}).selectOption("related");
 await checkPath("K-000315","both",true);
 await page.getByRole("combobox",{name:"ノートの表示内容"}).selectOption("full");
 await checkPath("K-000315","both",true);
 await page.goto(origin+"?view=knowledge-path&target=K-000131");
 await page.locator(".path-target").waitFor();await checkPath("K-000131","up",false);
 await page.getByRole("combobox",{name:"ノートの並び順"}).selectOption("desc");
 await checkPath("K-000131","up",false);
 assert.match(page.url(),/order=desc/);
 await page.reload();await page.locator(".path-target").waitFor();
 assert.equal(await page.getByRole("combobox",{name:"ノートの並び順"}).inputValue(),"desc");
 await checkPath("K-000131","up",false);
 await page.getByRole("combobox",{name:"ノートの表示内容"}).selectOption("related");
 await checkPath("K-000131","up",false);
 await page.getByRole("combobox",{name:"ノートの並び順"}).selectOption("asc");
 await checkPath("K-000131","up",false);
 await page.getByRole("combobox",{name:"ノートの表示内容"}).selectOption("full");
 await page.setViewportSize({width:390,height:844});
 assert.ok(await page.locator(".knowledge-path").evaluate(el=>el.scrollWidth<=el.clientWidth+1),"Knowledge paths should fit mobile widths");
 await page.getByRole("searchbox",{name:"知識の検索"}).fill("ZZZ無該当ZZZ");assert.equal(await page.locator(".path-note").count(),0);
 await page.setViewportSize({width:1440,height:1000});
 assert.deepEqual(errors,[],"Knowledge path errors");


 // Regression: explicit TeX and GenronRef in ledger-based previews and catalogues.
 await page.goto(origin+"?id=K-001604&view=web");
 const integralBasisRef=page.locator("#K-001604 .web-citation[href*='id=K-001603']").first();
 await integralBasisRef.hover();
 const integralBasisPreview=page.locator("#preview:not([hidden])");
 await integralBasisPreview.waitFor();
 assert.ok(await integralBasisPreview.locator(".katex").count()>=3,"Integral basis preview renders all inline formulas");
 assert.equal(await integralBasisPreview.locator(".web-citation[href*='id=K-001190']").innerText(),"拡大体と次数");
 assert.doesNotMatch(await integralBasisPreview.innerText(),/\\GenronRef|\$|\\mathbb|\\mathcal/);
 await integralBasisPreview.locator(".web-citation[href*='id=K-001190']").hover();
 assert.match(await integralBasisPreview.innerText(),/整基底の存在/,"Hovering a reference inside a preview does not replace that preview");
 await page.goto(origin+"?view=knowledge-path&target=K-001603");
 await page.locator(".path-target").waitFor();
 assert.ok(await page.locator(".path-target .katex").count()>=3);
 assert.equal(await page.locator(".path-target .web-citation[href*='id=K-001190']").innerText(),"拡大体と次数");
 await page.goto(origin+"?note=statements");
 const ledgerSearch=page.locator(".catalogue-search");
 await ledgerSearch.fill("整基底の存在");
 const ledgerStatement=page.locator("#catalogue-K-001603 .catalogue-statement");
 await ledgerStatement.waitFor();
 assert.ok(await ledgerStatement.locator(".katex").count()>=3);

 await page.goto(origin+"?note=problems");
 await page.locator(".exercise-part").first().waitFor();
 assert.equal(await page.locator(".theory-problems h1").innerText(),"演習問題");
 assert.equal(await page.locator(".exercise-part").count(),new Set(exerciseItems.map(p=>planData.treatises.find(t=>t.id===p.treatise)?.part)).size);
 assert.equal(await page.locator(".exercise-treatise").count(),new Set(exerciseItems.map(p=>p.treatise)).size);
 assert.equal(await page.locator(".exercise-part[open], .exercise-treatise[open]").count(),0);
 assert.equal(await page.locator(".theory-problem").count(),0);
 await page.locator("#exercises-P-01 > summary").click();
 await page.locator("#exercises-T-01 > summary").click();
 await page.locator("#exercises-T-01 .theory-question").first().waitFor();
 assert.equal(await page.locator("#exercises-T-01 .theory-problem").count(),planData.problems.filter(p=>p.treatise==="T-01").length);
 assert.equal(await page.locator(".theory-answer[open]").count(),0);
 assert.equal(await page.locator(".theory-answer .proof-body .web-paragraph").count(),0);
 assert.equal(await page.locator(".theory-problem .web-note-title").count(),0);
 await page.getByRole("searchbox",{name:"演習問題を検索"}).fill("Galois対応");
 const problem=page.locator("#problem-galois");
 await problem.locator(".theory-hint summary").click();
 await problem.locator(".web-citation").first().waitFor();
 assert.match(await problem.locator(".theory-question").innerText(),/中間体/);
 assert.equal(await problem.locator(".theory-answer[open]").count(),0);
 await problem.locator(".theory-answer summary").click();
 await problem.locator(".theory-answer .katex").first().waitFor();
 assert.equal(await problem.locator(".theory-answer .web-section-title").innerText(),"理論の位置付け・発展");
 assert.ok(await problem.locator(".web-citation[href*='id=K-001554']").count());
 await page.getByRole("searchbox",{name:"演習問題を検索"}).fill("");
 await page.getByRole("combobox",{name:"分野"}).selectOption("P-05");
 assert.equal(await page.locator(".exercise-part").count(),1);
 assert.equal(await page.locator("#exercises-P-05[open]").count(),1);
 await page.getByRole("combobox",{name:"篇"}).selectOption("T-24");
 await page.locator("#exercises-T-24 .theory-question").first().waitFor();
 assert.equal(await page.locator(".theory-problem").count(),planData.problems.filter(p=>p.treatise==="T-24").length);
 assert.equal(await page.locator(".exercise-treatise").count(),1);
 await page.goto(origin+"?note=problems#problem-galois");
 await page.locator("#problem-galois .theory-question").waitFor();
 assert.equal(await page.locator("#exercises-T-20[open]").count(),1);
 // Separate example catalogue: no theorem entries, and worked solutions are closed.
 await page.goto(origin+"?note=examples");
 await page.locator(".web-catalogue").waitFor();
 assert.equal(await page.locator(".catalogue-entry").count(),ordinaryEntries.filter(e=>["example","worked_example"].includes(e.heading_kind)).length);
 assert.equal(await page.locator("#catalogue-K-000315").count(),0);
 assert.match(await page.locator("#catalogue-K-000164 .web-statement-title").textContent(),/^例 /);
 assert.equal(await page.locator(".catalogue-group[open],.catalogue-treatise[open],.catalogue-paper[open],.catalogue-note[open]").count(),0);
 await page.locator(".catalogue-search").fill("K-000151");
 const worked=page.locator("#catalogue-K-000151");
 assert.match(await worked.locator(".web-statement-title").innerText(),/^例題 /);
 assert.match(await worked.locator(".worked-question").innerText(),/すべて求めよ/);
 assert.equal(await worked.locator(".worked-answer .proof-body").isVisible(),false);
 await worked.locator(".worked-answer summary").click();
 assert.equal(await worked.locator(".worked-answer .proof-body").isVisible(),true);
 assert.match(await worked.locator(".worked-answer .proof-body").innerText(),/四つに限る/);
 assert.deepEqual(errors,[],"Example catalogue errors");
 // Native catalogues are the default; explicit PDF routes are tested below.
 await page.goto(origin+"?note=statements");
 await page.locator(".web-catalogue").waitFor();
 assert.equal(await page.locator(".catalogue-entry").count(),ordinaryEntries.filter(e=>!["example","worked_example"].includes(e.heading_kind)).length);
 for(const id of ["K-000047","K-000131","K-000289","K-000315"]){
  const e=planData.entries.find(e=>e.id===id);
  const heading=page.locator("#catalogue-"+id+" .web-statement-title");
  assert.equal(await heading.textContent(),"命題 "+e.display_number+"（"+e.title+"）");
 }

 assert.equal(await page.locator(".pdf-shell").count(),0);
 const statementRef=page.locator("#catalogue-K-000060 .catalogue-reference");
 assert.equal(await statementRef.textContent(),"選択公理");
 assert.match(await statementRef.getAttribute("href"),/view=web/);
 await page.locator(".catalogue-search").fill("K-000060");
 assert.equal(await page.locator(".catalogue-entry:visible").count(),1);
 await statementRef.click();
 await page.locator("#K-000060.web-entry").waitFor();
 await page.goto(origin+"?note=notation");
 await page.locator(".catalogue-group").first().waitFor();
 assert.equal(await page.locator(".catalogue-group[open]").count(),0);
 assert.equal(await page.locator(".notation-table tbody tr").count(),planData.notation.flatMap(g=>g.rows).length);
 assert.equal(await page.locator(".notation-symbol a").count(),0);
 assert.equal(await page.locator(".notation-reference").count(),planData.notation.flatMap(g=>g.rows).filter(r=>r.id!==null).length);
 const webNotationRef=page.locator(".notation-reference").filter({hasText:/^全称量化$/});
 await page.locator(".catalogue-search").fill("全称量化");
 await webNotationRef.hover();
 await page.locator("#preview:not([hidden])").waitFor();
 assert.match(await page.locator("#preview .foot a").getAttribute("href"),/view=web/);
 await webNotationRef.click();
 await page.locator("#K-000002.web-entry").waitFor();
 await page.setViewportSize({width:390,height:844});
 await page.goto(origin+"?note=notation");
 await page.locator(".catalogue-group").first().waitFor();
 assert.ok(await page.locator(".web-catalogue").evaluate(el=>el.scrollWidth<=el.clientWidth+1),"Native notation must not overflow horizontally");
 await page.locator(".catalogue-search").fill("全称量化");
 assert.ok(await page.locator(".notation-table tbody tr:visible").count()>0);
 await page.setViewportSize({width:1440,height:1000});
 assert.deepEqual(errors,[],"Native catalogue JavaScript errors");
 // Independently compute knowledge depth from the full exported dependency lists.
 const byKnowledgeId=new Map(planData.entries.map(e=>[e.id,e]));
 const ranks=new Map();
 function rankKnowledge(id){
  if(ranks.has(id))return ranks.get(id);
  const e=byKnowledgeId.get(id);
  assert.ok(e,"Missing dependency "+id);
  const depth=Math.max(0,...(e.depends_on??[]).map(d=>rankKnowledge(d)+1));
  ranks.set(id,depth);return depth;
 }
 const expectedPanel=e=>(e.depends_on??[]).filter(id=>{
  const gap=rankKnowledge(e.id)-rankKnowledge(id);
  return gap>=1&&gap<=2;
 });
 for(const e of planData.entries)assert.equal(e.knowledge_depth,rankKnowledge(e.id),"Exported knowledge depth "+e.id);
 const filtered=planData.entries.find(e=>expectedPanel(e).length>0&&expectedPanel(e).length<e.depends_on.length);
 assert.ok(filtered,"Need a regression case with both recent and distant dependencies");
 await page.goto(origin+"?id="+filtered.id+"&view=web");
 await page.locator("#"+filtered.id+".web-entry").waitFor();
 const renderedPanels=await page.locator(".web-entry").evaluateAll(elements=>elements.map(el=>({id:el.id,panels:el.querySelectorAll(":scope > .web-dependencies").length,refs:[...el.querySelectorAll(":scope > .web-dependencies a")].map(a=>new URL(a.href).searchParams.get("id"))})));
 for(const item of renderedPanels){
  const expected=expectedPanel(byKnowledgeId.get(item.id));
  assert.deepEqual(item.refs,expected,"Two-layer dependency panel "+item.id);
  assert.equal(item.panels,expected.length?1:0,"Empty dependency panel "+item.id);
 }
 assert.ok(filtered.depends_on.some(id=>!expectedPanel(filtered).includes(id)),"Distant edges remain in exported data");
 assert.deepEqual(errors,[],"Dependency panel JavaScript errors");
 // Native Web reader prototype: direct HTML, stable IDs and legacy escape hatch.
 await page.goto(origin+"?note=1&view=web");
 await page.locator(".web-article").waitFor();
 const firstNote=planData.plan.find(n=>n.number===1);
 const firstMembers=planData.notes.filter(n=>n.treatise===firstNote.treatise);
 assert.equal(await page.locator(".web-chapter").count(),firstMembers.length);
 assert.equal(await page.locator(".web-entry").count(),planData.entries.filter(e=>firstMembers.some(n=>n.number===e.position[0])).length);
 assert.equal(await page.locator(".pdf-shell").count(),0);
 const logic=page.locator("#K-000001");


 assert.match(await page.locator("#N-1 .web-note-title").innerText(),/^01\.01\.01/);
 assert.match(await logic.locator(".web-statement-title").innerText(),/^定義 01\.01\.01\.1\.1\.1/);

 assert.equal(await logic.locator(".web-math-table tr").count(),5);
 // Check TeX source as well as rendered layout: a KaTeX node alone does not prove that symbols survived.
 const firstInline=logic.locator(".math").first();
 assert.equal(await firstInline.locator('annotation[encoding="application/x-tex"]').textContent(),"P,Q");
 assert.equal(await firstInline.evaluate(el=>getComputedStyle(el).display),"inline-block");
 assert.equal(await logic.locator(".katex-display").count(),0);
 assert.equal(await logic.locator(".web-math-table tr").first().locator('td').first().locator('annotation[encoding="application/x-tex"]').textContent(),"\\neg P");
 assert.equal(await logic.locator(".web-math-table tr").nth(1).locator('td').first().locator('annotation[encoding="application/x-tex"]').textContent(),"P\\land Q");
 assert.ok(await logic.locator(".math .katex").count()>10);

 assert.match(await logic.innerText(),/最後の記号は/);
 assert.doesNotMatch(await logic.innerText(),/[、。]/);
 assert.ok(await page.locator("#K-000004 .katex-display").count()>0);


 await page.goto(origin+"?id=K-000002&view=web");
 await page.locator(".web-entry[id='K-000002']").waitFor();
 assert.ok(await page.locator(".web-article .katex").count()>0,"Web math must be rendered");
 assert.equal(await page.locator(".web-legacy").count(),0);
 assert.deepEqual(errors,[],"Web reader JavaScript errors");

 // Original proof content is rendered in the native reader.
 await page.goto(origin+"?id=K-000020&view=web");
 const proof=page.locator(".web-entry[id='K-000020'] .web-proof");
 await proof.waitFor();
 assert.equal(await proof.getAttribute("open"),null);
 assert.equal(await proof.locator(".proof-body").isVisible(),false);
 await proof.locator("summary").click();
 assert.equal(await proof.locator(".proof-body").isVisible(),true);
 assert.match(await proof.innerText(),/第1式は定義による/);
 assert.ok(await proof.locator(".katex").count()>0);
 assert.deepEqual(errors,[],"Proof rendering JavaScript errors");


 // Explicit prose citations must be linked, not only listed as dependencies.
 await page.goto(origin+"?id=K-000057&view=web");
 const citation=page.locator("#K-000057 a.web-citation[href*='id=K-000047']");
 await citation.waitFor();
 assert.equal(await citation.innerText(),"写像の集合と直積族");
 assert.doesNotMatch(await page.locator("#K-000057 .web-paragraph").allTextContents().then(xs=>xs.join(" ")),/N-2\s*の\s*定義|K-000047/);
 await page.goto(origin+"?id=K-000060&view=web");
 const localRef=page.locator("#K-000060 a.web-citation[href*='id=K-000057']");
 assert.equal(await localRef.innerText(),"選択函数");
 assert.doesNotMatch(await page.locator("#K-000060 .web-paragraph").allTextContents().then(xs=>xs.join(" ")),/定義選択函数/);
 await page.goto(origin+"?id=K-000016&view=web");
 const numericRef=page.locator("#K-000016 a.web-citation[href*='id=K-000015']");
 assert.equal(await numericRef.innerText(),"量化と論理結合子");
 await page.goto(origin+"?id=K-000057&view=web");
 await citation.hover();
 await page.locator("#preview:not([hidden])").waitFor();
 assert.match(await page.locator("#preview").innerText(),/写像の集合と直積族/);
 assert.match(await page.locator("#preview .foot a").getAttribute("href"),/view=web/);
 await citation.click();
 await page.waitForURL(/id=K-000047/);
 await page.locator("#K-000047.web-entry").waitFor();
 assert.equal(await page.locator(".pdf-shell").count(),0);
 assert.deepEqual(errors,[],"Web citation navigation errors");

 // Each reader page contains exactly the published notes in one T classification.
 const fullBrowser=process.env.GENRON_BROWSER_FULL==="1";
 const coveredNotes=new Set();
 const coveredFigures=new Set();
 for(const treatise of planData.treatises.filter(t=>!appT(t))){
  const members=planData.notes.filter(n=>n.treatise===treatise.id);
  if(!members.length)continue;
  const representative=members[0];
  await page.goto(origin+"?note="+representative.number);
  await page.locator("#N-"+representative.number+" .web-entry").first().waitFor();
  const expected=planData.entries.filter(e=>members.some(n=>n.number===e.position[0]));
  assert.deepEqual(await page.locator(".web-entry").evaluateAll(els=>els.map(e=>e.id).sort()),expected.map(e=>e.id).sort(),"All published entries in "+treatise.id);
  const actual=await page.locator(".web-chapter").evaluateAll(els=>els.filter(e=>e.querySelector(".web-entry")).map(e=>Number(e.id.slice(2))).sort((a,b)=>a-b));
  assert.deepEqual(actual,members.map(n=>n.number).sort((a,b)=>a-b),"All published notes in "+treatise.id);
  for(const n of members){
   coveredNotes.add(n.number);
   assert.equal(await page.locator("#N-"+n.number+" .web-draft-status").count(),n.review_status==="draft"?1:0);
  }
  assert.equal(await page.locator(".web-legacy,.pdf-shell").count(),0);
  const figureExpected=expected.flatMap(e=>(e.figures??[]).map(f=>({id:e.id,src:f.src})));
  const figureActual=await page.locator(".web-entry .web-figure img").evaluateAll(els=>els.map(img=>({id:img.closest(".web-entry").id,src:img.getAttribute("src"),alt:img.alt,caption:img.closest("figure").querySelector("figcaption")?.textContent??""})));
  assert.deepEqual(figureActual.map(f=>({id:f.id,src:f.src})).sort((a,b)=>a.src.localeCompare(b.src)),figureExpected.slice().sort((a,b)=>a.src.localeCompare(b.src)),"Figures attached to correct entries");
  const disclosures=page.locator(".web-entry .web-figure-toggle");
  assert.equal(await disclosures.count(),figureExpected.length,"Each figure has its own disclosure");
  assert.equal(await page.locator(".web-entry .web-figure-toggle[open]").count(),0,"Figures initially closed");
  assert.equal(await page.locator(".web-entry .web-figure:visible").count(),0,"Closed figures occupy no visible area");
  if(figureExpected.length){
   const first=disclosures.first(),img=first.locator("img"),summary=first.locator("summary");
   assert.equal(await img.isVisible(),false);
   await summary.click();
   assert.equal(await first.getAttribute("open"),"");
   // Opening details is synchronous, but lazy image decoding and layout are not.
   await img.waitFor({state:"visible"});
   assert.ok(await img.evaluate(async el=>{await el.decode();return el.naturalWidth>0}),"Expanded image decodes");
   assert.equal(await img.isVisible(),true);
   assert.equal(await page.locator(".web-entry .web-figure-toggle[open]").count(),1,"Independent figure disclosure");
   await summary.click();
   assert.equal(await first.getAttribute("open"),null);
   assert.equal(await img.isVisible(),false);
  }
  for(const f of figureActual){
   assert.ok(f.alt&&f.caption,"Accessible diagram "+f.src);
   if(!coveredFigures.has(f.src)){const response=await page.request.get(origin+f.src);assert.equal(response.status(),200);assert.match(response.headers()["content-type"],/image\/svg\+xml/);assert.ok(await page.evaluate(async src=>{const img=new Image();img.src=src;await img.decode();return img.naturalWidth>0},f.src),"SVG decodes "+f.src);coveredFigures.add(f.src)}
  }
  // A second note URL in the same T classification must open the same set of chapters.
  const alternate=members.at(-1);
  await page.goto(origin+"?note="+alternate.number+"&view=pdf&page=1");
  await page.locator("#N-"+alternate.number+" .web-entry").first().waitFor();
  assert.deepEqual(await page.locator(".web-chapter").evaluateAll(els=>els.map(e=>Number(e.id.slice(2))).sort((a,b)=>a-b)),members.map(n=>n.number).sort((a,b)=>a-b),"Same T page from another note URL");
  assert.equal(await page.locator(".pdf-shell,.web-legacy").count(),0);
 }
 for(const n of appNotes){
  const items=planData.entries.filter(e=>e.position[0]===n.number);
  await page.goto(origin+"?note="+n.number);
  await page.locator(".theory-problems h1").waitFor();
  for(const e of items){await page.locator("#problem-"+e.id).waitFor();assert.equal(await page.locator("#problem-"+e.id+" .worked-answer[open]").count(),0);}
  for(const e of items){await page.goto(origin+"?id="+e.id);await page.locator("#problem-"+e.id).waitFor();assert.match(page.url(),/note=problems/);}
  coveredNotes.add(n.number);
 }
 assert.equal(coveredNotes.size,planData.notes.length,"Every public note covered");
 // Verify actual open/close behavior at a narrow viewport and in the related-note reader.
 const illustrated=planData.entries.find(e=>e.figures?.length&&!["example","worked_example"].includes(e.heading_kind));
 if(illustrated){
  await page.setViewportSize({width:390,height:844});
  await page.goto(origin+"?view=knowledge-path&target="+illustrated.id+"&scope=direct");
  await page.locator(".path-note[data-note='"+illustrated.position[0]+"'] .path-note-disclosure > summary").click();
  const disclosure=page.locator("#"+illustrated.id+" .web-figure-toggle").first();
  await disclosure.waitFor();
  assert.equal(await disclosure.getAttribute("open"),null);
  const summary=disclosure.locator("summary");
  await summary.focus();await summary.press("Enter");
  assert.equal(await disclosure.getAttribute("open"),"");
  const mobileImage=disclosure.locator("img");
  await mobileImage.waitFor({state:"visible"});
  assert.ok(await mobileImage.evaluate(async el=>{await el.decode();const rect=el.getBoundingClientRect();return el.naturalWidth>0&&rect.width>0&&rect.width<=el.closest(".web-entry").clientWidth+1}),"Expanded diagram fits mobile article");
  await summary.press("Enter");
  assert.equal(await disclosure.getAttribute("open"),null);
  await page.setViewportSize({width:1440,height:1000});
 }
 // Exercise an actual prose figure reference, including preview, navigation and independent disclosure.
 const citedFigure=planData.entries.find(e=>e.id==="K-000890");
 const f=citedFigure.figures.find(f=>f.figure_id==="intermediate-value");
 await page.goto(origin+"?id="+citedFigure.id+"&view=web");
 const figLink=page.locator("#"+citedFigure.id+" .figure-citation[data-figure='"+f.figure_id+"']");
 await figLink.waitFor();
 assert.equal(await figLink.innerText(),f.title);
 const figureTarget=page.locator("#figure-"+f.figure_id);
 assert.equal(await figureTarget.getAttribute("open"),null);
 await figLink.hover();
 const figurePreview=page.locator("#preview:not([hidden]) .preview-figure img");
 await figurePreview.waitFor({state:"visible"});
 assert.equal(await figurePreview.getAttribute("src"),f.src);
 assert.ok(await figurePreview.evaluate(async el=>{await el.decode();return el.naturalWidth>0}));
 assert.equal(await figureTarget.getAttribute("open"),null,"Preview must not open source figure");
 await figLink.click();
 await page.waitForURL(/figure=intermediate-value/);
 await page.locator("#figure-"+f.figure_id+" img").waitFor({state:"visible"});
 assert.equal(await figureTarget.getAttribute("open"),"");
 await page.reload();
 await page.locator("#figure-"+f.figure_id+" img").waitFor({state:"visible"});
 assert.equal(await figureTarget.getAttribute("open"),"","Direct figure URL opens target");
 await page.setViewportSize({width:390,height:844});
 await page.goto(origin+"?view=knowledge-path&target="+citedFigure.id+"&scope=direct");
 await page.locator(".path-note[data-note='"+citedFigure.position[0]+"'] .path-note-disclosure > summary").click();
 await figLink.waitFor();
 // Enter keyboard navigation mode, then focus the actual prose reference.
 await page.keyboard.press("Tab");await figLink.focus();
 await figurePreview.waitFor({state:"visible"});
 assert.ok(await figurePreview.evaluate(async el=>{await el.decode();return el.getBoundingClientRect().width<=el.closest("#preview").clientWidth&&el.naturalWidth>0}),"Mobile figure preview fits");
 await page.keyboard.press("Escape");
 assert.equal(await page.locator("#preview").isVisible(),false);
 await page.setViewportSize({width:1440,height:1000});
 // Figure catalogue is generated from exactly the public figure registry.
 await page.goto(origin);
 await page.getByRole("link",{name:"図・図式一覧",exact:true}).first().click();
 await page.locator(".figure-catalogue").waitFor();
 const catalogueFigures=planData.entries.flatMap(e=>(e.figures??[]).map(f=>({...f,owner:e})));
 const expectedIds=catalogueFigures.map(f=>f.figure_id).sort();
 assert.deepEqual(await page.locator(".figure-item").evaluateAll(els=>els.map(e=>e.dataset.figure).sort()),expectedIds,"All and only public figures appear");
 assert.equal(await page.locator(".figure-part[open],.figure-treatise[open]").count(),0);
 assert.equal(await page.locator(".figure-item:visible").count(),0);
 const galleryFixture=catalogueFigures[0];
 if(galleryFixture){
  const item=page.locator(".figure-item[data-figure='"+galleryFixture.figure_id+"']");
  const search=page.getByRole("searchbox",{name:"図・図式の検索"});
  await search.fill(galleryFixture.figure_id);
  assert.equal(await page.locator(".figure-item:visible").count(),1);
  assert.equal(await item.locator("img").getAttribute("src"),galleryFixture.src);
  await item.locator("img").scrollIntoViewIfNeeded();
  assert.ok(await item.locator("img").evaluate(async img=>{await img.decode();return img.naturalWidth>0}));
  await page.reload();
  await page.locator(".figure-catalogue").waitFor();
  assert.equal(await page.locator(".figure-item:visible").count(),1,"Search survives reload");
  await search.fill("存在しない図XYZ123");
  assert.equal(await page.locator(".figure-item:visible").count(),0);
  assert.equal(await page.locator(".figure-empty").isVisible(),true);
  await page.getByRole("button",{name:"絞り込み解除"}).click();
  const part=await item.getAttribute("data-part");
  await page.getByRole("combobox",{name:"分野",exact:true}).selectOption(part);
  assert.deepEqual(await page.locator(".figure-item:visible").evaluateAll(els=>[...new Set(els.map(e=>e.dataset.part))]),[part]);
  await search.fill(galleryFixture.figure_id);
  await page.setViewportSize({width:390,height:844});
  assert.ok(await item.evaluate(el=>el.getBoundingClientRect().right<=innerWidth+1&&el.scrollWidth<=el.clientWidth+1),"Gallery fits mobile");
  await item.locator(".figure-open-link").click();
  await page.locator("#figure-"+galleryFixture.figure_id+" img").waitFor({state:"visible"});
  assert.equal(await page.locator("#figure-"+galleryFixture.figure_id).getAttribute("open"),"");
  await page.goBack();await page.locator(".figure-catalogue").waitFor();
  assert.equal(await page.locator(".figure-item:visible").count(),1,"Gallery filter restored on return");
  await page.setViewportSize({width:1440,height:1000});
 }
 // Theorem-like environments are structural markup, never visible source.
 const rawTheoremEnvironment=/\\(?:begin|end)\{(?:ruledef|principle|axiom|ax|defn|definition|prop|proposition|thm|theorem|lemma|cor|corollary|construction|example|worked_example)\}/;
 for(const e of planData.entries)assert.doesNotMatch(e.webProof?.content??"",rawTheoremEnvironment,"Unprocessed statement environment: "+e.id);
 if(planData.notes.some(n=>n.number===378)){
  await page.goto(origin+"?note=378&view=web");
  const frame=page.locator("#K-002815.web-entry");
  await frame.waitFor();
  assert.doesNotMatch(await frame.innerText(),rawTheoremEnvironment);
  assert.ok(await frame.locator(".math .katex").count()>=3,"Frame definition renders inline formulas");
  assert.equal(await frame.locator('[title="未変換の原稿数式"]').count(),0);
 }
 // Retired note aliases are distinct routing cases; retain all of them.
 for(const [old,a] of Object.entries(planData.aliases??{})){
  for(const suffix of ["","&page=1","&view=pdf&page=2"]){
   await page.goto(origin+"?note="+old+suffix);
   await page.locator("#"+a.first+".web-entry").waitFor();
   assert.equal(await page.locator(".pdf-shell").count(),0);
  }
 }
 if(fullBrowser){
  for(const n of planData.notes.filter(n=>!appNos.has(n.number))){
   for(const suffix of ["","&view=pdf&page=1"]){
    await page.goto(origin+"?note="+n.number+suffix);
    await page.locator("#N-"+n.number+" .web-entry").first().waitFor();
    assert.equal(await page.locator(".pdf-shell,.web-legacy").count(),0);
   }
  }
 }
 console.log( "T-classification coverage: "+coveredNotes.size+" notes; "+coveredFigures.size+" figures; exhaustive individual routes: "+fullBrowser);
 for(const name of ["statements","notation","examples"]){
  await page.goto(origin+"?note="+name+"&view=pdf&page=1");
  await page.locator(".web-catalogue").waitFor();
  assert.equal(await page.locator(".pdf-shell,.web-legacy").count(),0);
 }
 assert.equal((await page.request.get(origin+"pdf/N-1.pdf")).status(),404);
 assert.equal((await page.request.get(origin+"pdf/statements.pdf")).status(),404);
 assert.equal((await page.request.get(origin+"pdf/notation.pdf")).status(),404);
 assert.equal(fs.existsSync(path.join(base,"pdf")),false);
 assert.equal(fs.existsSync(path.join(base,"vendor/pdfjs")),false);
 await page.goto(origin);await page.getByRole("searchbox").fill("選択公理");
 const searchResult=page.locator(".result a[href*='id=K-000060']");await searchResult.waitFor();
 await searchResult.hover();await page.locator("#preview:not([hidden])").waitFor();
 assert.match(await page.locator("#preview").innerText(),/選択公理/);
 assert.equal(Math.round((await page.locator("#preview").boundingBox()).width),580);
 assert.equal(await page.locator("#preview").evaluate(el=>getComputedStyle(el).paddingLeft),"28px");
 await page.getByRole("button",{name:"閲覧設定"}).click();await page.locator("#width").fill("700");await page.locator("#padding").fill("36");await page.getByRole("button",{name:"閉じる",exact:true}).last().click();
 await page.reload();await searchResult.waitFor();await searchResult.hover();assert.equal(Math.round((await page.locator("#preview").boundingBox()).width),700);
 await searchResult.click();await page.locator("#K-000060.web-entry").waitFor();assert.match(page.url(),/id=K-000060/);
 await page.goBack();await searchResult.waitFor();
 await page.setViewportSize({width:390,height:844});await page.goto(origin);await page.getByRole("searchbox").fill("K-000060");await searchResult.waitFor();await searchResult.hover();const b=await page.locator("#preview").boundingBox();assert.ok(b.x>=0&&b.x+b.width<=391);
 assert.equal(await page.locator("#preview").evaluate(el=>getComputedStyle(el).overflowX),"hidden");
 assert.ok(await page.locator("#preview").evaluate(el=>el.scrollWidth<=el.clientWidth+1),"Preview must not overflow horizontally");
 assert.ok(await page.locator("#preview").evaluate(el=>[...el.querySelectorAll(".math")].every(s=>getComputedStyle(s).overflowX==="visible"&&s.getBoundingClientRect().width<=s.closest("p").clientWidth+1)),"Inline math must fit without internal scrollbars");
 assert.deepEqual(errors,[],"Unexpected browser JavaScript errors");
 console.log("Browser smoke test passed: Web-only routes, legacy URLs, absence of PDF assets, catalogues, search, proof/answer expansion, preview, settings, history and mobile layout.");
}finally{if(browser)await browser.close();await new Promise(resolve=>server.close(resolve))}
