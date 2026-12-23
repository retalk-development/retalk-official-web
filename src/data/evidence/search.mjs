import {makeFacets} from './facets.mjs';
export const normalize=s=>String(s??"").normalize("NFKC").toLowerCase().replace(/\s+/g,"");
const normalizedDOI=s=>normalize(s).replace(/^https?:\/\/(?:dx\.)?doi\.org\//,"").replace(/^doi:/,"");
export function makeEngine(data,index){
 const dict=new Map(index.dictionary.map(t=>[t.id,t])),arts=new Map(data.articles.map(a=>[a.id,a])),rows=index.records;
 const facets=makeFacets(index), facetMap=new Map(facets.map(f=>[f.id,f]));
 const lookup=(axis,value)=>index.dictionary.filter(t=>t.axis===axis&&[t.label,...t.aliases,...t.source_labels].some(v=>normalize(v)===normalize(value))).map(t=>t.id);
 const fields=r=>{const a=arts.get(r.id),t=Object.values(r.tags_by_axis).flat().map(id=>dict.get(id));return {doi:normalize(r.doi),title:normalize(r.title+" "+r.original_title),author:normalize(r.author),tag:t.map(v=>normalize(v.label)).join(" "),alias:t.flatMap(v=>[...v.aliases,...v.source_labels]).map(normalize).join(" "),lead:normalize([a.lead,r.region,r.year,r.design,r.design_group,...r.themes].join(" ")),body:normalize([a.population,a.results,a.discussion,a.clinical,a.limits,...a.procedure].join(" "))}};
 const hay=new Map(rows.map(r=>[r.id,fields(r)]));
 function score(r,keyword){const tokens=(keyword??"").trim().normalize("NFKC").split(/\s+/).filter(Boolean).map(normalizedDOI);if(!tokens.length)return 0;const f=hay.get(r.id);let points=0;for(const w of tokens){const v=f.doi===w?1000:f.title.includes(w)?30:f.tag.includes(w)?20:f.alias.includes(w)?16:f.author.includes(w)?12:f.lead.includes(w)?8:f.body.includes(w)||f.doi.includes(w)?3:0;if(!v)return -1;points+=v}return points}
 function search(q={}){const selected=q.tags??[],by={};for(const id of selected){const t=dict.get(id)??facetMap.get(id);if(t)(by[t.axis]??=[]).push(id)}
 return rows.filter(r=>score(r,q.keyword)>=0&&Object.entries(by).every(([axis,ids])=>ids.some(id=>facetMap.has(id)?facetMap.get(id).record_ids.includes(r.id):r.tags_by_axis[axis].includes(id)))&&(!q.theme||r.themes.includes(q.theme))&&(!q.region||(q.region==="jp"?r.region==="日本":r.region!=="日本"))&&(!q.year||Number(q.year)===r.year)&&(!q.design||r.design_group===q.design));}
 function related(id){const r=rows.find(x=>x.id===id);if(!r)return [];let weights={language_functions:3,symptoms_errors:3,interventions:4,aphasia_types:2,assessment:1,prognosis_recovery:2};return rows.filter(x=>x.id!==id&&x.study_id!==r.study_id).map(x=>{let shared=Object.keys(weights).flatMap(k=>x.tags_by_axis[k].filter(t=>r.tags_by_axis[k].includes(t)).map(t=>({t,w:weights[k]})));return {r:x,score:shared.reduce((s,v)=>s+v.w,0),why:shared.slice(0,3).map(v=>dict.get(v.t).label)}}).filter(x=>x.score>0).sort((a,b)=>b.score-a.score||b.r.year-a.r.year||a.r.id.localeCompare(b.r.id)).slice(0,3)}
 return {dict,arts,rows,lookup,score,search,related,facets,facetMap};
}
