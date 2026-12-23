import fs from "node:fs";
import path from "node:path";
import {fileURLToPath} from "node:url";
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),"..");
const read=p=>JSON.parse(fs.readFileSync(path.join(root,p),"utf8"));
const fields=["id","title_ja","original_title","authors","year","journal","region","design","design_group","themes","lead","population","procedure","results","discussion","clinical","limits","source","doi","license_url","locator","change_notice","study_id"];
const pick=(x,keys)=>Object.fromEntries(keys.map(k=>[k,x[k]]));
export function makeCatalog(articles,index,approvedIds,preview=false,date=null){
 if(!Array.isArray(approvedIds)||new Set(approvedIds).size!==approvedIds.length)throw Error("Invalid allowlist");
 if(!preview&&approvedIds.length&&(!date||!/^\d{4}-\d{2}-\d{2}$/.test(date)))throw Error("Actual publication date required");
 const ids=new Set(approvedIds),selected=articles.filter(a=>ids.has(a.id));
 if(selected.length!==ids.size||new Set(selected.map(a=>a.id)).size!==ids.size||new Set(selected.map(a=>a.doi.toLowerCase())).size!==ids.size)throw Error("Duplicate or missing article");
 for(const a of selected){
  if(!/^STE-[PN]\d{2,3}$/.test(a.id)||(!preview&&a.public_approval!==true)||a.license_url!=="https://creativecommons.org/licenses/by/4.0/"||!a.source.startsWith("https://")||fields.some(k=>a[k]==null))throw Error("Article not eligible: "+a.id);
  if(!Array.isArray(a.procedure)||!a.procedure.every(x=>typeof x==="string"))throw Error("Invalid procedure");
 }
 const rows=index.records.filter(r=>ids.has(r.id)).map(r=>pick(r,["id","doi","title","original_title","year","region","design","design_group","themes","author","study_id","tags_by_axis"]));
 if(rows.length!==ids.size||new Set(rows.map(r=>r.id)).size!==ids.size)throw Error("Missing index");
 const used=new Set(rows.flatMap(r=>Object.values(r.tags_by_axis).flat()));
 const dictionary=index.dictionary.filter(t=>used.has(t.id)).map(t=>({...pick(t,["id","axis","label","aliases","source_labels"]),record_ids:rows.filter(r=>r.tags_by_axis[t.axis]?.includes(t.id)).map(r=>r.id)}));
 if(dictionary.length!==used.size||dictionary.some(t=>!t.record_ids.length))throw Error("Bad index");
 for(const r of rows){const a=selected.find(a=>a.id===r.id);if(a.doi!==r.doi||a.title_ja!==r.title||a.study_id!==r.study_id)throw Error("Index mismatch: "+r.id)}
 return {preview,publication_date:preview?null:date,articles:selected.map(a=>({...pick(a,fields),...(typeof a.copyright==="string"&&a.copyright?{copyright:a.copyright}:{})})),index:{dictionary,records:rows}};
}
export function prepare(){
 const preview=process.env.STAMU_EVIDENCE_LOCAL_PREVIEW==="1";
 if(preview&&(process.env.CONTEXT||process.env.NETLIFY||process.env.CI||process.env.VERCEL))throw Error("Private evidence preview forbidden in hosted/CI environments");
 const src=preview?read(".evidence-private/articles.json"):read("evidence-release/approved.json");
 const idx=preview?read(".evidence-private/search.json"):src.index;
 const out=makeCatalog(src.articles,idx,preview?src.articles.map(a=>a.id):src.approved_ids,preview,src.publication_date);
 fs.writeFileSync(path.join(root,"src/data/evidence/catalog.generated.json"),JSON.stringify(out));
 console.log("Evidence:",out.articles.length,"articles; local preview:",preview);
}
if(process.argv[1]&&path.resolve(process.argv[1])===fileURLToPath(import.meta.url))prepare();
