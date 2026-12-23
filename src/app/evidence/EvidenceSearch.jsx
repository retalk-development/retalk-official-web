"use client";
import {useEffect,useMemo,useState} from "react";
import {makeEngine} from "@/data/evidence/search.mjs";
import styles from "./evidence.module.css";
const themes=["訓練法","予後・回復","評価法","病態・機序","生活・会話支援"];
const groups=["機能","症状","訓練・支援","予後・評価","失語型・病型"];
const quickLabels=["呼称","聴理解","復唱","音読","読理解","書字","会話・実用コミュニケーション"];
const initial={keyword:"",tags:[],region:"",year:"",design:"",theme:"",limit:12,sort:"relevance"};
const path=id=>"/evidence/"+id.toLowerCase();
function Chip({children,active=false,disabled=false,onClick}){return <button type="button" className={styles.chip} aria-pressed={active} disabled={disabled} onClick={onClick}>{children}</button>}
export default function EvidenceSearch({catalog}){
 const e=useMemo(()=>makeEngine({articles:catalog.articles},catalog.index),[catalog]);
 const [s,update]=useState(initial);
 const [phase,setPhase]=useState("");
 const [restored,setRestored]=useState(false);
 useEffect(()=>{
  const restore=requestAnimationFrame(()=>{
  try {
   const old=JSON.parse(sessionStorage.getItem("stamu-evidence-search-v1")||"null");
   if(old&&typeof old==="object"){
    const kept={...initial};
    for(const k of ["keyword","region","year","design","theme","sort"])if(typeof old.s?.[k]==="string")kept[k]=old.s[k];
    if(Array.isArray(old.s?.tags))kept.tags=old.s.tags.filter(id=>typeof id==="string"&&e.facetMap.has(id));
    if(Number.isInteger(old.s?.limit))kept.limit=Math.max(12,Math.min(old.s.limit,e.rows.length||12));
    update(kept);
    if(typeof old.phase==="string"&&e.facetMap.get(old.phase)?.section==="病期")setPhase(old.phase);
   }
  } catch { /* only search preferences; storage unavailable is safe */ }
  setRestored(true);
  });
  return ()=>cancelAnimationFrame(restore);
 },[e]);
 useEffect(()=>{if(restored){try{sessionStorage.setItem("stamu-evidence-search-v1",JSON.stringify({s,phase}));}catch{}}},[restored,s,phase]);
 const set=(k,v)=>update(old=>({...old,[k]:v,limit:12}));
 const toggle=id=>update(old=>({...old,tags:old.tags.includes(id)?old.tags.filter(t=>t!==id):[...old.tags,id],limit:12}));
 const chosen=[...s.tags,...(phase?[phase]:[])];
 const result=e.search({...s,tags:chosen}).sort((a,b)=>s.sort==="old"?a.year-b.year||a.id.localeCompare(b.id):s.sort==="title"?a.title.localeCompare(b.title,"ja"):(s.sort==="relevance"?e.score(b,s.keyword)-e.score(a,s.keyword):0)||b.year-a.year||a.id.localeCompare(b.id));
 const facets=e.facets.filter(f=>f.record_ids.length);
 const counts=f=>{const allowed=new Set(e.search({...s,tags:chosen.filter(id=>e.facetMap.get(id)?.axis!==f.axis)}).map(r=>r.id));return f.record_ids.filter(id=>allowed.has(id)).length;};
 const reset=()=>{update(initial);setPhase("")};
 function card(r){const a=e.arts.get(r.id),applicable=facets.filter(f=>f.section!=="病期"&&f.record_ids.includes(r.id));const tags=[...applicable.filter(f=>f.axis==="interventions").slice(0,1),...applicable.filter(f=>f.axis==="language_functions").slice(0,2),...applicable.filter(f=>["symptoms_errors","prognosis_recovery","assessment"].includes(f.axis)).slice(0,1)].slice(0,4);return <article className={styles.card} key={r.id}><div className={styles.meta}><span className={styles.kind}>{r.region==="日本"?"国内":r.region}</span><span>{r.year}</span><span>{r.design_group}</span></div><h3><a href={path(r.id)}>{r.title}</a></h3><p className={styles.population}>{a.population}</p><p>{a.lead}</p><div className={styles.chips}>{tags.map(f=><Chip key={f.id} active={s.tags.includes(f.id)} onClick={()=>toggle(f.id)}>{f.label}</Chip>)}</div></article>}
 const years=[...new Set(e.rows.map(r=>r.year))].sort((a,b)=>b-a);
 const designs=[...new Set(e.rows.map(r=>r.design_group))].sort((a,b)=>a.localeCompare(b,"ja"));
 return <>
 <section className={styles.searchArea} aria-label="文献検索"><label className={styles.label} htmlFor="evidence-query">キーワード検索</label><div className={styles.searchBox}><input id="evidence-query" type="search" placeholder="呼称、SFA、SLTA、論文名など" value={s.keyword} onChange={ev=>set("keyword",ev.target.value)}/><button className={styles.plain} type="button" onClick={()=>set("keyword","")}>クリア</button></div>
 <div className={styles.quick}><p>目的から探す</p><div className={styles.chips}>{themes.filter(t=>e.rows.some(r=>r.themes.includes(t))).map(t=><Chip key={t} active={s.theme===t} onClick={()=>set("theme",s.theme===t?"":t)}>{t}</Chip>)}</div></div>
 <div className={styles.quick}><p>よく使うタグ</p><div className={styles.chips}>{quickLabels.map(l=>facets.find(f=>f.label===l)).filter(Boolean).map(f=><Chip key={f.id} active={s.tags.includes(f.id)} onClick={()=>toggle(f.id)}>{f.label}</Chip>)}</div></div></section>
 <details className={styles.filters}><summary>絞り込み・専門タグ</summary><div className={styles.fields}>
 <label>研究地域<select aria-label="研究地域" value={s.region} onChange={ev=>set("region",ev.target.value)}><option value="">すべて</option><option value="jp">国内関連</option><option value="intl">海外・国際</option></select></label>
 <label>発表年<select aria-label="発表年" value={s.year} onChange={ev=>set("year",ev.target.value)}><option value="">すべて</option>{years.map(y=><option key={y}>{y}</option>)}</select></label>
 <label>研究デザイン<select aria-label="研究デザイン" value={s.design} onChange={ev=>set("design",ev.target.value)}><option value="">すべて</option>{designs.map(d=><option key={d}>{d}</option>)}</select></label>
 <label>病期<select aria-label="病期" value={phase} onChange={ev=>{setPhase(ev.target.value);set("limit",12)}}><option value="">すべて</option>{facets.filter(f=>f.section==="病期").map(f=><option value={f.id} key={f.id}>{f.label}</option>)}</select></label></div>
 <div className={styles.groups}>{groups.map(g=><section className={styles.group} key={g}><h3>{g}</h3><div className={styles.chips}>{facets.filter(f=>f.section===g).map(f=><Chip key={f.id} active={s.tags.includes(f.id)} disabled={!s.tags.includes(f.id)&&counts(f)===0} onClick={()=>toggle(f.id)}>{f.label} {counts(f)}</Chip>)}</div></section>)}</div>
 <button type="button" className={styles.secondary} onClick={reset}>条件をすべて解除</button><p className={styles.hint}>同じ軸は「いずれか」、異なる軸は「すべて」。関連タグは研究テーマのまとまりであり、同義語や治療効果を意味しません。細かい語はキーワード検索で探せます。</p></details>
 <section aria-label="検索結果"><div className={styles.resultHead}><h2 role="status" aria-live="polite">{result.length}件の文献（{Math.min(s.limit,result.length)}件表示）</h2><label>並び順<select aria-label="並び順" value={s.sort} onChange={ev=>set("sort",ev.target.value)}><option value="relevance">関連度順</option><option value="new">新しい順</option><option value="old">古い順</option><option value="title">タイトル順</option></select></label></div>
 <div className={styles.chips}>{s.tags.map(id=><Chip key={id} active onClick={()=>toggle(id)}>{e.facetMap.get(id)?.label} ×</Chip>)}{phase&&<Chip active onClick={()=>setPhase("")}>{e.facetMap.get(phase)?.label} ×</Chip>}{["theme","region","year","design"].filter(k=>s[k]).map(k=><Chip key={k} active onClick={()=>set(k,"")}>{k==="region"?s[k]==="jp"?"国内関連":"海外・国際":s[k]} ×</Chip>)}</div>
 {result.slice(0,s.limit).map(card)}{!result.length&&<div className={styles.card}><h3>該当する文献がありません</h3><p>検索語を短くしたり、絞り込み条件を解除してみてください。</p><button className={styles.secondary} type="button" onClick={reset}>条件を解除</button></div>}
 {s.limit<result.length&&<button className={styles.secondary+" "+styles.more} type="button" onClick={()=>update(old=>({...old,limit:old.limit+12}))}>さらに表示（残り{result.length-s.limit}件）</button>}</section>
 </>;
}
