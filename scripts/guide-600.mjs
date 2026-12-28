import crypto from "node:crypto";
const sha=x=>crypto.createHash("sha256").update(x).digest("hex");
const pin="4bb322538e7545e6e451126cc65973896fa6788ca97b8af34359994c05fdb7ca";
const axes=["language_functions","symptoms_errors","mechanisms","aphasia_types","interventions","prognosis_recovery","assessment","population_context"];
const fields=["id","type","title","authors","year","journal","volume","issue","pages","region","domestic","themes","doi","tags"];
const ok=(v,m)=>{if(!v)throw Error("Guide 600 gate: "+m)};
const keys=(o,k)=>o&&typeof o==="object"&&!Array.isArray(o)&&Object.keys(o).length===k.length&&k.every(x=>Object.hasOwn(o,x));
const string=x=>typeof x==="string"&&!/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f\ufffd]/u.test(x);
const doi=x=>String(x).toLowerCase();
export function addGuides(catalog,bytes){
 ok(sha(bytes)===pin,"approved file pin");
 const guides=JSON.parse(bytes);
 ok(Array.isArray(guides)&&guides.length===600&&catalog.articles.length===500,"exact scope");
 const index=structuredClone(catalog.index),ids=new Set(catalog.articles.map(a=>a.id)),dois=new Set(catalog.articles.map(a=>doi(a.doi)));
 const dictIds=new Set(index.dictionary.map(t=>t.id)),lookup=new Map(index.dictionary.map(t=>[t.axis+"\0"+t.label,t]));
 for(const g of guides){
  ok((keys(g,fields)||keys(g,[...fields,"original_title"]))&&g.type==="guide"&&/^JP-GUIDE-\d{3}$/.test(g.id)&&g.region==="国内文献"&&g.domestic===true,"strict bibliography-only schema");
  ok(!ids.has(g.id)&&!dois.has(doi(g.doi))&&/^10\.\d{4,9}\/[^\s<>"?#]+$/.test(g.doi),"unique identity");
  ok(Number.isInteger(g.year)&&g.year>=1900&&g.year<=2026&&["title","authors","journal"].every(k=>string(g[k]))&&["volume","issue","pages"].every(k=>g[k]==null||string(g[k])||Number.isInteger(g[k]))&&(!Object.hasOwn(g,"original_title")||string(g.original_title))&&g.title.trim()&&g.authors.trim()&&g.journal.trim(),"bibliography");
  ok(Array.isArray(g.themes)&&g.themes.every(t=>["訓練法","予後・回復","評価法","病態・機序","生活・会話支援"].includes(t))&&keys(g.tags,axes)&&axes.every(axis=>Array.isArray(g.tags[axis])&&new Set(g.tags[axis]).size===g.tags[axis].length&&g.tags[axis].every(v=>string(v)&&v.trim()&&v.length<=160)),"themes and eight axes");
  const tags_by_axis={};
  for(const axis of axes){
   const selected=[];
   for(const label of g.tags[axis]){
    const key=axis+"\0"+label;
    let t=lookup.get(key);
    if(!t){const matches=index.dictionary.filter(t=>t.axis===axis&&[...t.aliases,...t.source_labels].includes(label));if(matches.length===1)t=matches[0]}
    if(!t){const id=axis+":g"+sha(key).slice(0,16);ok(!dictIds.has(id),"tag collision");dictIds.add(id);t={id,axis,label,aliases:[],source_labels:[label],record_ids:[]};lookup.set(key,t);index.dictionary.push(t)}
    if(!selected.includes(t.id)){selected.push(t.id);t.record_ids.push(g.id)}
   }
   tags_by_axis[axis]=selected;
  }
  ids.add(g.id);dois.add(doi(g.doi));
  index.records.push({type:"guide",id:g.id,doi:g.doi,title:g.title,original_title:g.original_title??g.title,year:g.year,region:g.region,design:"",design_group:"",themes:g.themes,author:g.authors,study_id:g.id,tags_by_axis});
 }
 ok(ids.size===1100&&dois.size===1100&&index.records.length===1100,"1100 unique rows");
 for(let i=1;i<=600;i++)ok(ids.has("JP-GUIDE-"+String(i).padStart(3,"0")),"guide ID coverage");
 const rows=new Map(index.records.map(r=>[r.id,r])),dict=new Map(index.dictionary.map(t=>[t.id,t]));
 for(const r of index.records)for(const axis of axes)for(const t of r.tags_by_axis[axis])ok(dict.get(t)?.axis===axis&&dict.get(t).record_ids.includes(r.id),"index mapping");
 for(const t of index.dictionary){ok(new Set(t.record_ids).size===t.record_ids.length,"duplicate tag rows");for(const id of t.record_ids)ok(rows.get(id)?.tags_by_axis[t.axis].includes(t.id),"reverse index mapping")}
 return {...catalog,guides,searchIndex:index};
}
