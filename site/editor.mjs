import {applyEdits,block} from "./editor-core.mjs";
const $=id=>document.getElementById(id), repo="HaWkoods/genron", branch="analysis-manuscripts", apiRoot="https://api.github.com", prefix="/repos/"+repo;
const el=(tag,text)=>{const x=document.createElement(tag);if(text!==undefined)x.textContent=text;return x};
const lines=x=>x.split(/\r?\n/).map(s=>s.trim()).filter(Boolean);
const normalize=x=>String(x??"").normalize("NFKC").toLowerCase();
let token="",snapshot=null,ops=[],preview=null,selected=null,selectedNote=null,refs=[],busy=false;
function status(s,error=false){$("status").textContent=s;$("status").className=error?"error":"ok"}
function button(id,fn){$(id).onclick=()=>{if(busy)return;try{const r=fn();if(r?.then)r.catch(e=>status(e.message,true))}catch(e){status(e.message,true)}}}
async function api(path,{method="GET",body}={}){
 if(!token)throw Error("接続してください");
 const r=await fetch(apiRoot+path,{method,headers:{Authorization:"Bearer "+token,Accept:"application/vnd.github+json","X-GitHub-Api-Version":"2022-11-28",...(body===undefined?{}:{"Content-Type":"application/json"})},body:body===undefined?undefined:JSON.stringify(body),cache:"no-store",credentials:"omit",redirect:"error"});
 if(!r.ok){let msg="";try{msg=(await r.json()).message??""}catch{}throw Error("GitHub API "+r.status+" "+msg)}
 return r.json();
}
async function head(){return (await api(prefix+"/git/ref/heads/"+branch)).object.sha}
async function readBlob(sha){const b=await api(prefix+"/git/blobs/"+sha);if(b.encoding!=="base64")throw Error("未対応の原稿エンコーディング");return new TextDecoder("utf-8",{fatal:true}).decode(Uint8Array.from(atob(b.content.replace(/\s/g,"")),c=>c.charCodeAt(0)))}
async function readSnapshot(){
 const sha=await head(),commit=await api(prefix+"/git/commits/"+sha),tree=await api(prefix+"/git/trees/"+commit.tree.sha+"?recursive=1");
 if(tree.truncated)throw Error("Gitツリーが省略されました。保存を中止します");
 const blobs=new Map(tree.tree.filter(x=>x.type==="blob").map(x=>[x.path,x.sha]));
 const paths=[...blobs.keys()].filter(p=>p.startsWith("volumes/")&&p.endsWith(".tex"));
 const extra=["docs/knowledge.json","docs/editor-review.json","site/figures.json","site/problems.json","docs/notation.json"];
 const all=[...paths,...extra.filter(p=>blobs.has(p))];const files={};let pos=0,done=0;
 async function worker(){while(pos<all.length){const p=all[pos++];files[p]=await readBlob(blobs.get(p));done++;if(done%20===0||done===all.length)status("原稿を取得中 "+done+" / "+all.length)}}
 await Promise.all(Array.from({length:6},worker));
 const ledger=JSON.parse(files["docs/knowledge.json"]),sources=Object.fromEntries(paths.map(p=>[p,files[p]]));
 const protectedIds=new Set();for(const f of JSON.parse(files["site/figures.json"]??"[]"))protectedIds.add(f.id);for(const p of JSON.parse(files["site/problems.json"]??"[]"))for(const id of p.refs??[])protectedIds.add(id);for(const g of JSON.parse(files["docs/notation.json"]??"[]"))for(const r of g.rows??[])if(r.id)protectedIds.add(r.id);
 return {sha,tree:commit.tree.sha,ledger,sources,review:JSON.parse(files["docs/editor-review.json"]??"[]"),protectedIds:[...protectedIds]};
}
async function locked(fn){busy=true;try{await fn()}finally{busy=false}}
async function load(){await locked(async()=>{snapshot=await readSnapshot();ops=[];preview=null;selected=null;selectedNote=null;$("knowledge-form").hidden=true;$("snapshot").textContent="対象: "+branch+" / "+snapshot.sha.slice(0,12)+" / "+snapshot.ledger.entries.length+" 知識・"+snapshot.ledger.notes.length+" ノート";$("login").hidden=true;$("workspace").hidden=false;refresh();const wanted=new URL(location.href).searchParams.get("id");if(wanted&&snapshot.ledger.entries.some(e=>e.id===wanted&&e.status!=="retired"))openEntry(wanted);status("接続しました。変更は原稿専用ブランチに保存されます")})}
button("connect",async()=>{token=$("token").value.trim();$("token").value="";if(!token)throw Error("トークンを入力してください");try{await load()}catch(e){token="";snapshot=null;throw e}});
button("reload",async()=>{if(ops.length&&!confirm("未保存の変更キューを破棄しますか？"))return;await load()});
button("logout",()=>{if(ops.length&&!confirm("未保存の変更を破棄して切断しますか？"))return;token="";snapshot=null;ops=[];preview=null;refs=[];selected=null;selectedNote=null;location.replace("./editor.html")});
function option(value,label){const o=el("option",label);o.value=String(value);return o}
function fill(select,items,keep=true){const v=select.value;select.replaceChildren(...items.map(([id,label])=>option(id,label)));if(keep&&items.some(([id])=>String(id)===v))select.value=v}
const knowledge=()=>snapshot.ledger.entries.filter(e=>e.status!=="retired");
const eBy=id=>knowledge().find(e=>e.id===id);
const noteBy=n=>snapshot.ledger.notes.find(x=>x.number===Number(n));
function noteCandidates(){const ns=snapshot.ledger.notes.filter(n=>n.status!=="retired").map(n=>[n.number,"N-"+n.number+" "+n.title]);let next=Math.max(0,...snapshot.ledger.notes.map(n=>n.number));for(const o of ops)if(o.type==="new-note")ns.push([++next,"N-"+next+" "+o.title+"（追加予定）"]);return ns}
function updateSearch(){const q=normalize($("query").value).trim();fill($("results"),knowledge().filter(e=>normalize(e.id+" "+e.title+" N-"+e.position[0]).includes(q)).slice(0,250).map(e=>[e.id,e.id+" "+e.title]))}
function updateRefs(){const q=normalize($("ref-query").value).trim();fill($("ref-results"),knowledge().filter(e=>e.id!==selected&&!refs.includes(e.id)&&normalize(e.id+" "+e.title).includes(q)).slice(0,120).map(e=>[e.id,e.id+" "+e.title]));$("dependencies").replaceChildren(...refs.map(id=>{const d=el("div"),b=el("button","削除");b.onclick=()=>{refs=refs.filter(x=>x!==id);updateRefs()};d.append(el("span",id+" "+(eBy(id)?.title??"")),b);return d}))}
function openEntry(id){const e=eBy(id);if(!e)throw Error("知識がありません");selected=id;$("knowledge-form").hidden=false;$("knowledge-id").textContent=id+" "+e.title;$("kind").value=e.heading_kind??"proposition";$("kind").disabled=true;$("title").value=e.title;$("owner").value=e.position[0];$("statement").value=e.statement;$("assumptions").value=e.assumptions.join("\n");$("problem").value=e.problem_tex??"";$("body").value=block(snapshot.sources,e);refs=[...e.depends_on];$("template").disabled=true;$("retire-entry").disabled=false;updateRefs()}
$("query").oninput=updateSearch;$("results").onchange=()=>{try{openEntry($("results").value)}catch(e){status(e.message,true)}};$("ref-query").oninput=updateRefs;
button("add-ref",()=>{const id=$("ref-results").value;if(id&&!refs.includes(id)){refs.push(id);updateRefs()}});
button("new-knowledge",()=>{selected=null;$("knowledge-form").hidden=false;$("knowledge-id").textContent="新規知識";$("kind").disabled=false;$("kind").value="proposition";for(const id of ["title","statement","assumptions","problem","body"])$(id).value="";refs=[];$("template").disabled=false;$("retire-entry").disabled=true;updateRefs()});
button("template",()=>{const env={definition:"defn",proposition:"prop",axiom:"axiom",example:"example",worked_example:"worked_example"}[$("kind").value];$("body").value="\\begin{"+env+"}["+$("title").value+"]\n"+$("statement").value+"\n\\end{"+env+"}\n"+(["proposition","worked_example"].includes($("kind").value)?"\\begin{proof}\n\n\\end{proof}\n":"")});
function invalidate(){preview=null;$("save").disabled=true;$("report").replaceChildren()}
function push(o){ops.push(o);invalidate();refreshQueue();refreshNotes();status("キューへ追加しました。まだ保存されていません")}
button("queue-entry",()=>{const fields={title:$("title").value.trim(),statement:$("statement").value.trim(),assumptions:lines($("assumptions").value),depends_on:[...refs],body:$("body").value};const note=Number($("owner").value);if(!fields.title||!fields.statement||!fields.body.trim()||!note)throw Error("名称・主張・原稿・所属ノートを入力してください");if($("kind").value==="worked_example")fields.problem_tex=$("problem").value.trim();if(selected){push({type:note===eBy(selected).position[0]?"edit":"move",id:selected,note,...fields})}else push({type:"new",note,heading_kind:$("kind").value,...fields})});
button("retire-entry",()=>{if(selected&&confirm(selected+" を廃止しますか？参照が残る場合は保存できません。"))push({type:"retire",id:selected})});
function refreshNotes(){const ns=noteCandidates();for(const id of ["owner","merge-from","merge-to"])fill($(id),ns);fill($("note-select"),snapshot.ledger.notes.filter(n=>n.status!=="retired").map(n=>[n.number,"N-"+n.number+" "+n.title]));fill($("treatise"),snapshot.ledger.treatises.map(t=>[t.id,t.id+" "+t.title]))}
function openNote(n){selectedNote=n.number;$("note-title").value=n.title;$("note-area").value=n.area;$("treatise").value=n.treatise;$("goals").value=n.goals.join("\n");$("note-deps").value=n.depends_on.map(x=>"N-"+x).join("\n")}
$("note-select").onchange=()=>{const n=noteBy($("note-select").value);if(n)openNote(n)};
button("new-note",()=>{selectedNote=null;for(const id of ["note-title","note-area","goals","note-deps"])$(id).value=""});
button("queue-note",()=>{const d=$("note-deps").value.trim().split(/[\s,、]+/).filter(Boolean);if(d.some(x=>! /^(?:N-)?[1-9]\d*$/.test(x)))throw Error("前提にはN-IDを指定してください");const fields={title:$("note-title").value.trim(),area:$("note-area").value.trim(),treatise:$("treatise").value,goals:lines($("goals").value),depends_on:d.map(x=>Number(x.replace(/^N-/,"")))};if(!fields.title||!fields.area||!fields.goals.length)throw Error("名称・分野・到達目標を入力してください");push(selectedNote===null?{type:"new-note",...fields}:{type:"note",number:selectedNote,...fields})});
button("merge",()=>{const from=Number($("merge-from").value),to=Number($("merge-to").value);if(!from||!to||from===to)throw Error("別々のノートを選択してください");if(confirm("N-"+from+" を N-"+to+" に統合しますか？"))push({type:"merge",from,to})});
function renderReviews(){const q=normalize($("review-query").value),rows=snapshot.review.filter(r=>normalize(r.id+" "+(eBy(r.id)?.title??"")+" "+r.reason+" "+r.status).includes(q));$("reviews").replaceChildren(el("p","全 "+snapshot.review.length+" 件 / 未確認 "+snapshot.review.filter(r=>r.status==="pending").length+" 件"),...rows.slice(0,300).map(r=>{const x=el("article");x.append(el("span",r.id+" "+(eBy(r.id)?.title??"")+" / "+r.reason+" / "+r.status+" / "+r.date));if(r.status==="pending"){const b=el("button","確認済みとする");b.onclick=()=>{const resolution=prompt("確認内容を記録してください（数学的検証済みへの自動昇格は行いません）");if(resolution?.trim())push({type:"resolve-review",id:r.id,date:r.date,resolution})};x.append(b)}return x}))}
$("review-query").oninput=renderReviews;
function summary(o){return [o.type,o.id??(o.number?"N-"+o.number:null),o.title,o.from?"N-"+o.from+" → N-"+o.to:null,o.note?"N-"+o.note:null].filter(Boolean).join(" ")}
function refreshQueue(){let n=Math.max(0,...snapshot.ledger.notes.map(n=>n.number)),k=Math.max(0,...snapshot.ledger.entries.map(e=>Number(e.id.slice(2))));$("queue-list").replaceChildren(...ops.map((o,i)=>{let desc=summary(o);if(o.type==="new-note")desc+=" → N-"+(++n);if(o.type==="new")desc+=" → K-"+String(++k).padStart(6,"0");const li=el("li",desc+" ");const b=el("button","除外");b.onclick=()=>{ops.splice(i,1);invalidate();refreshQueue();refreshNotes()};li.append(b);return li}));$("queue-json").value=JSON.stringify(ops,null,2)}
function refresh(){refreshNotes();updateSearch();refreshQueue();renderReviews();const n=noteBy($("note-select").value);if(n)openNote(n)}
button("clear",()=>{if(!ops.length||confirm("変更キューを空にしますか？")){ops=[];invalidate();refreshQueue();refreshNotes()}});
button("apply-json",()=>{const x=JSON.parse($("queue-json").value);if(!Array.isArray(x))throw Error("JSON配列を指定してください");ops=x;invalidate();refreshQueue();refreshNotes()});
$("examples").textContent=JSON.stringify([{type:"edit",id:"K-000001",statement:"台帳上の主張",body:"TeX原稿",depends_on:[]},{type:"new-note",title:"新規ノート",area:"分野",treatise:"T-01",goals:["目標"],depends_on:[]},{type:"new",note:575,heading_kind:"definition",title:"定義名",statement:"定義文",body:"TeX原稿",depends_on:[]},{type:"move",id:"K-000001",note:575},{type:"merge",from:575,to:576}],null,2);
for(const b of $("tabs").querySelectorAll("button"))b.onclick=()=>{for(const p of document.querySelectorAll(".pane"))p.hidden=p.id!==b.dataset.tab;for(const c of $("tabs").querySelectorAll("button"))c.setAttribute("aria-selected",String(c===b))};
button("history-load",async()=>{await locked(async()=>{const commits=await api(prefix+"/commits?sha="+branch+"&per_page=30");$("commits").replaceChildren(...commits.map(c=>{const x=el("article"),a=el("a",c.sha.slice(0,12));a.href="https://github.com/"+repo+"/commit/"+c.sha;a.target="_blank";a.rel="noopener noreferrer";x.append(a,el("span",c.commit.message.split("\n")[0]+" / "+c.commit.author.date));return x}))})});
function detail(label,text){const d=el("details"),p=el("pre",text);d.append(el("summary",label),p);return d}
function showReport(p){const r=$("report");r.replaceChildren(el("p","構造検査通過。変更 "+p.impact.changed.length+" 件 / 後続影響 "+p.impact.affected.length+" 件 / 更新ファイル "+Object.keys(p.files).length+" 件"));
 for(const [name,changes] of Object.entries(p.changes))r.append(detail({knowledge:"知識階層",notes:"実ノート階層",plan:"制作計画階層"}[name]+"（"+changes.length+"件）",changes.map(x=>x.id+" : "+(x.before??"新規")+" → "+(x.after??"廃止")).join("\n")||"変動なし"));
 r.append(detail("影響を受ける知識",p.impact.affected.map(id=>id+" "+(eBy(id)?.title??"")).join("\n")||"なし"));
 for(const [path,after] of Object.entries(p.files))if(path.startsWith("volumes/"))r.append(detail("原稿差分 "+path,"【変更前】\n"+(snapshot.sources[path]??"（新規）")+"\n【変更後】\n"+after));
 r.append(detail("変更対象ファイル",Object.keys(p.files).join("\n")));$("save").disabled=false}
button("validate",()=>{invalidate();try{preview=applyEdits(snapshot.ledger,snapshot.sources,ops,snapshot.review,snapshot.protectedIds);showReport(preview);status("構造検査に合格しました。数学的査読とは別です")}catch(e){$("report").append(el("pre",e.message));status("検査不合格。保存できません",true)}});
button("save",async()=>{if(!preview)throw Error("先に検査を実行してください");if(!confirm("検査済みの全変更を原稿専用ブランチへ一括保存しますか？公開は行いません。"))return;await locked(async()=>{
 $("save").disabled=true;
 try{if(await head()!==snapshot.sha)throw Error("別の作業によって原稿が更新されました。キューをJSONとして控え、最新原稿で再検査してください");
 const tree=await api(prefix+"/git/trees",{method:"POST",body:{base_tree:snapshot.tree,tree:Object.entries(preview.files).map(([path,content])=>({path,mode:"100644",type:"blob",content}))}});
 const commit=await api(prefix+"/git/commits",{method:"POST",body:{message:$("message").value.trim()||"原論：制作管理室からの編集",tree:tree.sha,parents:[snapshot.sha]}});
 await api(prefix+"/git/refs/heads/"+branch,{method:"PATCH",body:{sha:commit.sha,force:false}});
 snapshot={...snapshot,sha:commit.sha,tree:tree.sha,ledger:preview.ledger,sources:preview.sources,review:preview.review};ops=[];invalidate();refresh();$("snapshot").textContent="保存先: "+branch+" / "+commit.sha;status("保存しました。公開はしていません。コミット: "+commit.sha);
 }catch(e){status(e.message,true);$("save").disabled=!preview}
 })});
