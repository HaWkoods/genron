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
export function applyEdits(old,oldSources,ops,oldReview=[],protectedIds=[]){
 assert(Array.isArray(ops)&&ops.length,"変更がありません");
 const ledger=copy(old),sources={...oldSources},changed=new Set(),noteChanges=new Set(),created=[],review=copy(oldReview),protectedSet=new Set(protectedIds);
 ledger.editor_reserved_display_indices??={};
 const byId=new Map(ledger.entries.map(e=>[e.id,e])),byNote=new Map(ledger.notes.map(n=>[n.number,n]));
 const find=id=>{const e=byId.get(id);assert(e&&active(e),"知識が存在しません: "+id);return e};
 const note=no=>{const n=byNote.get(Number(no));assert(n&&n.status!=="retired","ノートが存在しません: "+no);return n};
 const nextDisplay=t=>1+Math.max(0,...ledger.notes.filter(n=>n.treatise===t).map(n=>n.display_index??0),...(ledger.editor_reserved_display_indices[t]??[]));
 const nextPos=no=>{const positions=ledger.entries.filter(e=>active(e)&&e.position[0]===no).map(e=>e.position).sort((a,b)=>a[1]-b[1]||a[2]-b[2]||a[3]-b[3]);const p=positions.at(-1)??[no,1,1,0];return [no,p[1],p[2],p[3]+1]};
 const remove=e=>{assert(e.source===pathFor(e.position[0]),"旧PDF原稿の構造変更は未対応: "+e.id);const re=rx(e.id);assert(re.test(sources[e.source]??""),"原稿ブロックがありません");sources[e.source]=sources[e.source].replace(re,"")};
 const movable=e=>{const b=block(sources,e);assert(!/\\(?:label|ref|eqref|pageref)\s*\{/.test(b)&&!/\\(?:newcommand|renewcommand|providecommand|DeclareMathOperator)\b/.test(sources[e.source]??""),"ローカル参照・独自マクロのある原稿は手動再編が必要です: "+e.id);return b};
 const move=(e,n,body)=>{movable(e);remove(e);e.position=nextPos(n.number);sectionAppend(sources,n,e,body);changed.add(e.id);noteChanges.add(n.number)};
 for(const o of ops){
  assert(o&&typeof o==="object","不正な操作");
  if(o.type==="resolve-review"){
   const row=review.find(r=>r.id===o.id&&r.date===o.date&&r.status==="pending");
   assert(row&&typeof o.resolution==="string"&&o.resolution.trim(),"再査読記録又は確認内容がありません");
   row.status="resolved";row.resolution=o.resolution.trim();row.resolved_at=new Date().toISOString();continue;
  }
  if(o.type==="merge"){
   const from=note(o.from),to=note(o.to);assert(from.number!==to.number&&from.web_only&&to.web_only,"異なるWeb専用ノートを選択してください");
   const members=ledger.entries.filter(e=>active(e)&&e.position[0]===from.number).sort((a,b)=>a.position[1]-b.position[1]||a.position[2]-b.position[2]||a.position[3]-b.position[3]);
   assert(members.length,"統合元に知識がありません");
   const ids=members.map(e=>e.id);for(const e of members)move(e,to,block(sources,e));
   to.depends_on=[...new Set([...to.depends_on,...from.depends_on])].filter(d=>d!==from.number&&d!==to.number);
   for(const n of ledger.notes){if(n.number!==to.number&&n.depends_on.includes(from.number)){n.depends_on=[...new Set(n.depends_on.map(d=>d===from.number?to.number:d))];noteChanges.add(n.number)}}
   from.status="retired";from.depends_on=[];from.web_preview=false;
   ledger.note_aliases??={};ledger.note_aliases[from.number]={number:to.number,title:from.title,first:ids[0],ids};
   noteChanges.add(from.number);noteChanges.add(to.number);continue;
  }
  if(o.type==="new-note"){
   const t=ledger.treatises.find(t=>t.id===o.treatise);assert(t,"篇が存在しません");
   const number=Math.max(0,...byNote.keys())+1;
   const n={number,title:o.title,area:o.area??o.title,status:"planned",depends_on:o.depends_on??[],goals:o.goals,treatise:o.treatise,display_index:nextDisplay(o.treatise),web_only:true,web_preview:false};
   assert(typeof n.title==="string"&&n.title.trim()&&!/[{}\r\n\\%]/.test(n.title),"新規ノート名にTeX制御文字は使えません");
   ledger.notes.push(n);byNote.set(number,n);created.push("N-"+number);noteChanges.add(number);continue;
  }
  if(o.type==="note"){
   const n=note(o.number);
   for(const k of ["title","area","goals","depends_on"])if(Object.hasOwn(o,k))n[k]=copy(o[k]);
   if(o.treatise&&o.treatise!==n.treatise){assert(ledger.treatises.some(t=>t.id===o.treatise),"篇が存在しません");(ledger.editor_reserved_display_indices[n.treatise]??=[]).push(n.display_index);n.treatise=o.treatise;n.display_index=nextDisplay(o.treatise)}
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
  if(o.type==="retire"){assert(!protectedSet.has(e.id),"図・記号・演習等の外部参照が残っています: "+e.id);assert(!Object.values(ledger.note_aliases??{}).some(a=>a.ids?.includes(e.id)),"旧ノートURLの参照先は廃止できません: "+e.id);remove(e);e.status="retired";e.source=null;continue}
  assert(o.type==="edit"||o.type==="move","未知の操作: "+o.type);
  const body=o.body??block(sources,e);
  for(const k of ["title","statement","assumptions","depends_on","problem_tex"])if(Object.hasOwn(o,k))e[k]=copy(o[k]);
  if(o.type==="move"&&Number(o.note)!==from){move(e,note(o.note),body)}
  else {assert(e.source&&rx(e.id).test(sources[e.source]??""),"原稿ブロックがありません");sources[e.source]=sources[e.source].replace(rx(e.id),()=>makeBlock(e,body))}
 }
 // Retain deliberate plan edges; add missing actual prerequisites.
 const closureCache=new Map();
 function ancestors(no){if(closureCache.has(no))return closureCache.get(no);const q=[...(note(no).depends_on??[])],seen=new Set();for(let i=0;i<q.length;i++){const d=q[i];if(seen.has(d))continue;seen.add(d);q.push(...(byNote.get(d)?.depends_on??[]))}closureCache.set(no,seen);return seen}
 for(const e of ledger.entries.filter(active))for(const id of e.depends_on){
  const d=byId.get(id);assert(d&&active(d),"存在しない又は廃止済みの参照: "+e.id+" → "+id);
  const n=note(e.position[0]);if(d.position[0]!==n.number&&!ancestors(n.number).has(d.position[0])){n.depends_on.push(d.position[0]);closureCache.clear();noteChanges.add(n.number)}
 }
 for(const a of Object.values(ledger.note_aliases??{})){const first=byId.get(a.first);assert(first&&active(first),"旧ノートURLの参照先が失われます: "+a.first);a.number=first.position[0]}
 for(const n of ledger.notes){if(n.status!=="retired"&&old.notes.some(x=>x.number===n.number&&["draft","verified","review"].includes(x.status))&&!ledger.entries.some(e=>active(e)&&e.position[0]===n.number))throw Error("執筆済みノートを空にできません。統合操作を使用してください: N-"+n.number)}
 // Check math delimiters on edited source blocks, not TeX comments or escaped dollars.
 for(const id of changed){const e=byId.get(id);if(!active(e))continue;const body=block(sources,e).replace(/(?<!\\)%[^\n]*/g,"");
  assert((body.match(/(?<!\\)\$/g)??[]).length%2===0,"数式のドル区切りが不均衡です: "+id);
  assert((body.match(/\\\[/g)??[]).length===(body.match(/\\\]/g)??[]).length,"ディスプレイ数式の区切りが不均衡です: "+id);
 }
 const impact=affected([old,ledger],[...changed]);
 const queue=new Set([...impact.changed,...impact.affected]);
 for(const id of queue){const e=byId.get(id);if(e&&active(e)){if(e.status==="verified")e.status="draft";e.review="編集室による変更又は依存変更・再査読未了";noteChanges.add(e.position[0])}}
 const draftNote=n=>{if(n.status==="verified")n.web_preview=true;n.status="draft"};
 for(const no of noteChanges){const n=byNote.get(no);if(n&&n.status!=="retired"&&ledger.entries.some(e=>active(e)&&e.position[0]===no))draftNote(n)}
 // Verified plans cannot depend on draft plans; propagate without altering mathematical content.
 let again=true;while(again){again=false;for(const n of ledger.notes)if(n.status==="verified"&&n.depends_on.some(d=>byNote.get(d)?.status!=="verified")){draftNote(n);noteChanges.add(n.number);again=true}}
 const result=validate(ledger,sources);
 const warnings=result.warnings.filter(w=>!/^UNVERIFIED_DEPENDENCY: .* \(draft\)$/.test(w));
 assert(!result.errors.length&&!warnings.length,[...result.errors,...warnings].join("\n"));
 const before=maps(old),after=maps(ledger),changes={};
 for(const k of Object.keys(after))changes[k]=[...new Set([...Object.keys(before[k]),...Object.keys(after[k])])].filter(id=>before[k][id]!==after[k][id]).map(id=>({id,before:before[k][id]??null,after:after[k][id]??null}));
 for(const id of queue)if(active(byId.get(id)??{status:"retired"})){const reason=changed.has(id)?"本文・参照・配置の変更":"前提知識の変更";if(!review.some(r=>r.id===id&&r.status==="pending"))review.push({id,reason,status:"pending",date:new Date().toISOString()})}
 const files=Object.fromEntries(Object.entries(sources).filter(([p,s])=>s!==oldSources[p]));
 files["docs/knowledge.json"]=JSON.stringify(ledger,null,2)+"\n";
 files["docs/roadmap.md"]=planMarkdown(ledger);
 files["docs/statements.md"]=statementsMarkdown(ledger);
 files["docs/editor-review.json"]=JSON.stringify(review,null,2)+"\n";
 return {ledger,sources,files,impact,changes,created,review,noteChanges:[...noteChanges]};
}
