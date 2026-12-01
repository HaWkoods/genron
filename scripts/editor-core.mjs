import {validate,affected,graph,planGraph,planPrerequisites,planMarkdown,statementsMarkdown} from "./knowledge-core.mjs";
const assert=(ok,msg)=>{if(!ok)throw Error(msg)};
const active=e=>e.status!=="retired";
const copy=x=>JSON.parse(JSON.stringify(x));
const pathFor=n=>"volumes/N-"+n+"/web.tex";
const rx=id=>new RegExp("^% genron:begin "+id+"[ \\t]*\\r?\\n([\\s\\S]*?)^% genron:end "+id+"[ \\t]*(?:\\r?\\n|$)","m");
const layers=g=>Object.fromEntries(g.layers.flatMap((ids,i)=>ids.map(id=>[id,i])));
const maps=l=>({knowledge:layers(graph(l)),notes:layers(graph(l,"notes")),plan:layers(planGraph(l))});
export function block(sources,e){const m=sources[e.source]?.match(rx(e.id));assert(m,"原稿ブロックが見つかりません: "+e.id);return m[1].replace(/^% genron:use K-\d{6}[ \t]*\r?\n/gm,"").trim()}
function makeBlock(e,body){
 assert(typeof body==="string"&&body.trim()&&!/^\s*%\s*genron:/m.test(body),"本文に管理マーカーを含めないでください");
 return "% genron:begin "+e.id+"\n"+e.depends_on.map(d=>"% genron:use "+d+"\n").join("")+body.trim()+"\n% genron:end "+e.id+"\n";
}
function sectionAppend(sources,n,e,body){
 const p=pathFor(n.number);assert(n.web_only===true,"移動先はWeb専用ノートに限ります");
 const items=sources[p]??"";
 sources[p]=items.trimEnd()+"\n\n"+(items.trim()?"":"\\section{"+n.title+"}\n\n")+makeBlock(e,body);
 e.source=p;
}
export function applyEdits(old,oldSources,ops,oldReview=[]){
 assert(Array.isArray(ops)&&ops.length,"変更がありません");
 const ledger=copy(old),sources={...oldSources},changed=new Set(),noteChanges=new Set(),created=[];
 const byId=new Map(ledger.entries.map(e=>[e.id,e])),byNote=new Map(ledger.notes.map(n=>[n.number,n]));
 const find=id=>{const e=byId.get(id);assert(e&&active(e),"知識が存在しません: "+id);return e};
 const note=no=>{const n=byNote.get(Number(no));assert(n&&n.status!=="retired","ノートが存在しません: "+no);return n};
 const nextPos=no=>{const positions=ledger.entries.filter(e=>active(e)&&e.position[0]===no).map(e=>e.position).sort((a,b)=>a[1]-b[1]||a[2]-b[2]||a[3]-b[3]);const p=positions.at(-1)??[no,1,1,0];return [no,p[1],p[2],p[3]+1]};
 const remove=e=>{assert(e.source===pathFor(e.position[0]),"旧PDF原稿の構造変更は未対応: "+e.id);const re=rx(e.id);assert(re.test(sources[e.source]??""),"原稿ブロックがありません");sources[e.source]=sources[e.source].replace(re,"")};
 for(const o of ops){
  assert(o&&typeof o==="object","不正な操作");
  if(o.type==="new-note"){
   const t=ledger.treatises.find(t=>t.id===o.treatise);assert(t,"篇が存在しません");
   const number=Math.max(0,...byNote.keys())+1;
   const n={number,title:o.title,area:o.area??o.title,status:"planned",depends_on:o.depends_on??[],goals:o.goals,treatise:o.treatise,display_index:Math.max(0,...ledger.notes.filter(n=>n.treatise===o.treatise).map(n=>n.display_index??0))+1,web_only:true,web_preview:false};
   assert(typeof n.title==="string"&&n.title.trim()&&!/[{}\r\n\\%]/.test(n.title),"新規ノート名にTeX制御文字は使えません");
   ledger.notes.push(n);byNote.set(number,n);created.push("N-"+number);noteChanges.add(number);continue;
  }
  if(o.type==="note"){
   const n=note(o.number);
   for(const k of ["title","area","goals","depends_on"])if(Object.hasOwn(o,k))n[k]=copy(o[k]);
   if(o.treatise&&o.treatise!==n.treatise){assert(ledger.treatises.some(t=>t.id===o.treatise),"篇が存在しません");n.treatise=o.treatise;n.display_index=Math.max(0,...ledger.notes.filter(x=>x.treatise===n.treatise&&x!==n).map(x=>x.display_index??0))+1}
   noteChanges.add(n.number);continue;
  }
  if(o.type==="new"){
   const n=note(o.note),num=Math.max(0,...ledger.entries.map(e=>Number(e.id.slice(2))))+1;
   assert(num<=999999,"知識IDの上限");
   const id="K-"+String(num).padStart(6,"0"),kind=o.heading_kind??"proposition";
   const e={id,kind,heading_kind:kind,title:o.title,statement:o.statement,assumptions:o.assumptions??[],position:nextPos(n.number),depends_on:o.depends_on??[],status:"draft",source:pathFor(n.number),review:"編集室で新規登録・数学的査読未了"};
   if(kind==="worked_example")e.problem_tex=o.problem_tex;
   sectionAppend(sources,n,e,o.body);ledger.entries.push(e);byId.set(id,e);created.push(id);changed.add(id);noteChanges.add(n.number);continue;
  }
  const e=find(o.id),from=e.position[0];changed.add(e.id);noteChanges.add(from);
  if(o.type==="retire"){remove(e);e.status="retired";e.source=null;continue}
  assert(o.type==="edit"||o.type==="move","未知の操作: "+o.type);
  const body=o.body??block(sources,e);
  for(const k of ["title","statement","assumptions","depends_on","problem_tex"])if(Object.hasOwn(o,k))e[k]=copy(o[k]);
  if(o.type==="move"&&Number(o.note)!==from){const n=note(o.note);remove(e);e.position=nextPos(n.number);sectionAppend(sources,n,e,body);noteChanges.add(n.number)}
  else {assert(e.source,"原稿がありません");sources[e.source]=sources[e.source].replace(rx(e.id),()=>makeBlock(e,body))}
 }
 // Retain planned edges; add only missing actual inter-note prerequisites.
 for(const e of ledger.entries.filter(active))for(const id of e.depends_on){
  const d=byId.get(id);assert(d&&active(d),"存在しない又は廃止済みの参照: "+e.id+" → "+id);
  const n=note(e.position[0]);if(d.position[0]!==n.number&&!planPrerequisites(ledger,"N-"+n.number).some(x=>x.number===d.position[0])){n.depends_on.push(d.position[0]);noteChanges.add(n.number)}
 }
 const impact=affected([old,ledger],[...changed]);
 const queue=new Set([...impact.changed,...impact.affected]);
 for(const id of queue){const e=byId.get(id);if(e&&active(e)){if(e.status==="verified")e.status="draft";e.review="編集室による変更又は依存変更・再査読未了";noteChanges.add(e.position[0])}}
 for(const no of noteChanges){const n=byNote.get(no);if(n&&n.status!=="retired"&&ledger.entries.some(e=>active(e)&&e.position[0]===no))n.status="draft"}
 // Verified plans cannot depend on draft plans; propagate without altering mathematical content.
 let again=true;while(again){again=false;for(const n of ledger.notes)if(n.status==="verified"&&n.depends_on.some(d=>byNote.get(d)?.status!=="verified")){n.status="draft";noteChanges.add(n.number);again=true}}
 const result=validate(ledger,sources);
 const warnings=result.warnings.filter(w=>!/^UNVERIFIED_DEPENDENCY: .* \(draft\)$/.test(w));
 assert(!result.errors.length&&!warnings.length,[...result.errors,...warnings].join("\n"));
 const before=maps(old),after=maps(ledger),changes={};
 for(const k of Object.keys(after))changes[k]=[...new Set([...Object.keys(before[k]),...Object.keys(after[k])])].filter(id=>before[k][id]!==after[k][id]).map(id=>({id,before:before[k][id]??null,after:after[k][id]??null}));
 const review=copy(oldReview);for(const id of queue)if(active(byId.get(id)??{status:"retired"}))review.push({id,reason:changed.has(id)?"本文・参照・配置の変更":"前提知識の変更",status:"pending",date:new Date().toISOString()});
 const files=Object.fromEntries(Object.entries(sources).filter(([p,s])=>s!==oldSources[p]));
 files["docs/knowledge.json"]=JSON.stringify(ledger,null,2)+"\n";
 files["docs/roadmap.md"]=planMarkdown(ledger);
 files["docs/statements.md"]=statementsMarkdown(ledger);
 files["docs/editor-review.json"]=JSON.stringify(review,null,2)+"\n";
 return {ledger,sources,files,impact,changes,created,review};
}
