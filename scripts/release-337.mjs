import crypto from "node:crypto";
import {admitRelease} from "./release-200.mjs";
import {regionClass} from "../src/data/evidence/region.mjs";
const sha=x=>crypto.createHash("sha256").update(x).digest("hex");
const canonical=x=>Array.isArray(x)?x.map(canonical):x&&typeof x==="object"?Object.fromEntries(Object.keys(x).sort().map(k=>[k,canonical(x[k])])):x;
const ok=(v,m)=>{if(!v)throw Error("Release 337 gate: "+m)};
export const releasePin="2d8270514a9df17b1859bff28e6f333b28a6cdcf21df957b6beffb24cd641eeb";
const manifestPin="fe3c7c4477acd6c1e32ee868655a8b46eae27a97f1489d11b5e0335ed46b21a2";
const projectionPin="74c3e1b7cb2e8b76e538477ad653e832b8e2dcb17fbafc5e0572f0dbc17a7583";
const axes=["language_functions","symptoms_errors","mechanisms","aphasia_types","interventions","prognosis_recovery","assessment","population_context"];
const fields=["id","title_ja","original_title","authors","year","journal","region","design","design_group","themes","lead","population","procedure","results","discussion","clinical","limits","source","doi","license_url","locator","change_notice","study_id","copyright","tags_by_axis"];
const sameKeys=(o,k)=>o&&typeof o==="object"&&!Array.isArray(o)&&Object.keys(o).length===k.length&&k.every(x=>Object.hasOwn(o,x));
const doi=s=>{ok(typeof s==="string","DOI type");const d=decodeURIComponent(s.trim()).replace(/^(?:doi:\s*|https?:\/\/(?:dx\.)?doi\.org\/)/i,"").toLowerCase();ok(/^10\.\d{4,9}\/[^\s<>"?#]+$/.test(d),"DOI syntax");return d};
const validText=s=>typeof s==="string"&&s.trim().length>0&&!/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f\ufffd]/u.test(s);
const validUrl=s=>{try{const u=new URL(s);return u.protocol==="https:"&&!u.username&&!u.password&&!u.port&&!["localhost","127.0.0.1"].includes(u.hostname)&&!u.hostname.endsWith(".local")&&!u.hostname.endsWith(".internal")}catch{return false}};
const aliases=new Map([
 ["language_functions\u0000書き","書字"],
 ["interventions\u0000段階的キュー","段階的手掛かり"],
 ["aphasia_types\u0000非流暢性／失文法型PPA","非流暢性・失文法型PPA"],
 ["aphasia_types\u0000ロゴペニック型（語減少型）PPA","ロゴペニック型PPA"],
 ["aphasia_types\u0000原発性進行性失語症","原発性進行性失語"],
 ["assessment\u0000Token test","Token Test"]
]);
export function admit337(baseBytes,priorBytes,newBytes){
 const prior=admitRelease(baseBytes,priorBytes);
 ok(sha(newBytes)===releasePin,"entire approved release bytes");
 const d=JSON.parse(newBytes),p=d.approval;
 ok(sameKeys(d,["approval","rows"])&&sameKeys(p,["mode","approved_at","scope","candidate_manifest_sha256","source_projection_sha256","publication_date"]),"schema");
 ok(p.mode==="OWNER_APPROVED_EXACT_337"&&p.approved_at==="2026-12-25T20:16:16+09:00"&&p.candidate_manifest_sha256===manifestPin&&p.source_projection_sha256===projectionPin&&p.publication_date==="2026-12-25","exact approval scope");
 ok(Array.isArray(d.rows)&&d.rows.length===137&&prior.articles.length===200,"exact count");
 const arts=structuredClone(prior.articles),index=structuredClone(prior.index),dates={...prior.dates};
 const ids=new Set(arts.map(a=>a.id)),dois=new Set(arts.map(a=>doi(a.doi)));
 const dictId=new Set(index.dictionary.map(t=>t.id)),lookup=new Map(index.dictionary.map(t=>[t.axis+"\0"+t.label,t]));
 ok(lookup.size===index.dictionary.length&&dictId.size===lookup.size,"baseline dictionary uniqueness");
 for(const r of d.rows){
  ok(sameKeys(r,["article","sha256"])&&sameKeys(r.article,fields)&&r.sha256===sha(JSON.stringify(canonical(r.article))),"approved row binding");
  const a=r.article,b=doi(a.doi);
  ok(a.doi===b&&a.id==="STE-X"+sha(b).slice(0,12)&&!ids.has(a.id)&&!dois.has(b),"duplicate or identity");
  ok(a.license_url==="https://creativecommons.org/licenses/by/4.0/"&&validUrl(a.source),"rights/source");
  ok(Number.isInteger(a.year)&&a.year>=1900&&a.year<=2026&&Array.isArray(a.themes)&&a.themes.length&&new Set(a.themes).size===a.themes.length&&a.themes.every(t=>["訓練法","予後・回復","生活・会話支援","評価法","病態・機序"].includes(t))&&prior.index.records.some(x=>x.design_group===a.design_group),"bibliography");
  ok(fields.filter(k=>!["year","themes","procedure","tags_by_axis"].includes(k)).every(k=>validText(a[k]))&&Array.isArray(a.procedure)&&a.procedure.length&&a.procedure.every(validText),"text");
  ok(sameKeys(a.tags_by_axis,axes)&&axes.every(k=>Array.isArray(a.tags_by_axis[k])&&new Set(a.tags_by_axis[k]).size===a.tags_by_axis[k].length&&a.tags_by_axis[k].every(v=>validText(v)&&v.length<=160)),"eight-axis labels");
  ok(!/STE-[A-F]\d{3}|G0_G3_PASS|G4_PENDING|public_approval|internal_audit_note|original_locator/.test(JSON.stringify(a)),"private material");
  regionClass(a);
  const tags_by_axis={};
  for(const axis of axes){
   const selected=[];
   for(const label of a.tags_by_axis[axis]){
    const key=axis+"\0"+label;
    let t=lookup.get(key);
    if(!t&&aliases.has(key))t=lookup.get(axis+"\0"+aliases.get(key));
    if(!t){const matches=index.dictionary.filter(t=>t.axis===axis&&[...t.aliases,...t.source_labels].includes(label));if(matches.length===1)t=matches[0]}
    if(!t){const id=axis+":x"+sha(key).slice(0,16);ok(!dictId.has(id),"tag collision");dictId.add(id);t={id,axis,label,aliases:[],source_labels:[label],record_ids:[]};lookup.set(key,t);index.dictionary.push(t)}
    if(!selected.includes(t.id)){selected.push(t.id);t.record_ids.push(a.id)}
   }
   tags_by_axis[axis]=selected;
  }
  const article=Object.fromEntries(Object.entries(a).filter(([k])=>k!=="tags_by_axis"));
  arts.push({...article,public_approval:true});
  index.records.push({id:a.id,doi:a.doi,title:a.title_ja,original_title:a.original_title,year:a.year,region:a.region,design:a.design,design_group:a.design_group,themes:a.themes,author:a.authors,study_id:a.study_id,tags_by_axis});
  dates[a.id]=p.publication_date;ids.add(a.id);dois.add(b);
 }
 ok(arts.length===337&&index.records.length===337&&ids.size===337&&dois.size===337,"whole release count");
 ok(arts.filter(a=>regionClass(a).domesticRelated).length===51&&arts.slice(200).filter(a=>regionClass(a).domesticRelated).length===19,"regional count");
 ok(JSON.stringify(arts.slice(0,200))===JSON.stringify(prior.articles)&&JSON.stringify(index.records.slice(0,200))===JSON.stringify(prior.index.records),"legacy rows unchanged");
 for(let i=0;i<prior.index.dictionary.length;i++){
  const b=prior.index.dictionary[i],n=index.dictionary[i];
  ok(JSON.stringify({...n,record_ids:n.record_ids.slice(0,b.record_ids.length)})===JSON.stringify(b),"legacy dictionary");
 }
 const rowMap=new Map(index.records.map(r=>[r.id,r])),tagMap=new Map(index.dictionary.map(t=>[t.id,t]));
 for(const r of index.records)for(const axis of axes)for(const t of r.tags_by_axis[axis])ok(tagMap.get(t)?.axis===axis&&tagMap.get(t).record_ids.includes(r.id),"index mapping");
 for(const t of index.dictionary){ok(new Set(t.record_ids).size===t.record_ids.length,"duplicate tag rows");for(const id of t.record_ids)ok(rowMap.get(id)?.tags_by_axis[t.axis].includes(t.id),"reverse index mapping")}
 return {articles:arts,index,approved_ids:arts.map(a=>a.id),publication_date:p.publication_date,dates};
}
