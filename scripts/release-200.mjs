import crypto from "node:crypto";
import {regionClass} from "../src/data/evidence/region.mjs";
const sha=x=>crypto.createHash("sha256").update(x).digest("hex");
const canonical=x=>Array.isArray(x)?x.map(canonical):x&&typeof x==="object"?Object.fromEntries(Object.keys(x).sort().map(k=>[k,canonical(x[k])])):x;
const norm=s=>{if(typeof s!=="string")throw Error("Bad DOI");let v=decodeURIComponent(s.trim()).replace(/^(?:doi:|https?:\/\/(?:dx\.)?doi\.org\/)/i,"").toLowerCase();if(!/^10\.\d{4,9}\/[^\s]+$/.test(v))throw Error("Bad DOI");return v};
const requireOk=(ok,msg)=>{if(!ok)throw Error("Release gate: "+msg)};
export const approvedPin="97c745b8fd89f592c08432b5935ae554f4cfaa48ff01ff64be28bcc4eb15982b";
export const baselinePin="8c7b28bbc26c8ef57ad8486a433f527a2df94855ae3b5f56adef235441e8a6bd";
export function admitRelease(baseBytes,releaseBytes){
 requireOk(sha(baseBytes)===baselinePin,"historical bytes");requireOk(sha(releaseBytes)===approvedPin,"release bytes");
 const b=JSON.parse(baseBytes),d=JSON.parse(releaseBytes),p=d.approval;
 requireOk(p.mode==="OWNER_APPROVED_EXACT_200"&&p.candidate_manifest_sha256==="95f94d3d25592759ea6f5c2669320bf025ac6ee5ea4a39f78056a16b228f92ac"&&p.publication_date==="2026-12-25"&&p.approved_at==="2026-12-25T08:14+09:00","approval scope/date");
 requireOk(b.articles.length===50&&d.articles.length===150&&d.rows.length===150&&d.index.records.length===200,"count");
 const arts=[...b.articles,...d.articles], ids=new Set(arts.map(a=>a.id)), dois=new Set(arts.map(a=>norm(a.doi)));
 requireOk(ids.size===200&&dois.size===200&&new Set(d.rows.map(r=>r.id)).size===150,"duplicates");
 const by4="https://creativecommons.org/licenses/by/4.0/",by2="https://creativecommons.org/licenses/by/2.0/";
 for(const a of d.articles){const r=d.rows.find(r=>r.id===a.id);requireOk(/^STE-[ER]\d{3}$/.test(a.id)&&r&&norm(r.doi)===norm(a.doi)&&r.license_url===a.license_url&&r.sha256===sha(JSON.stringify(canonical(a)))&&/^[a-f0-9]{64}$/.test(r.source_normalized_sha256),"row binding "+a.id);requireOk(a.license_url===by4||(a.id==="STE-E171"&&norm(a.doi)==="10.1186/1471-2377-13-158"&&a.license_url===by2),"license");}
 requireOk(d.articles.filter(a=>a.license_url===by2).length===1,"BY2 scoped");
 for(const a of arts){regionClass(a);requireOk(typeof a.source==="string"&&a.source.startsWith("https://")&&!JSON.stringify(a).includes("\ufffd"),"source/text");}
 requireOk(arts.filter(a=>regionClass(a).domesticRelated).length===32&&b.articles.filter(a=>regionClass(a).domesticRelated).length===17,"region count");
 requireOk(new Set(d.index.records.map(a=>a.id)).size===200&&d.index.records.every(r=>ids.has(r.id)),"index count");
 for(const row of d.index.records){const a=arts.find(a=>a.id===row.id);requireOk(norm(a.doi)===norm(row.doi)&&row.region===a.region&&row.title===a.title_ja&&row.study_id===a.study_id,"index identity");}
 return {articles:arts.map(a=>({...a,public_approval:true})),index:d.index,approved_ids:arts.map(a=>a.id),publication_date:p.publication_date,dates:Object.fromEntries(arts.map(a=>[a.id,b.approved_ids.includes(a.id)?b.publication_date:p.publication_date]))};
}
