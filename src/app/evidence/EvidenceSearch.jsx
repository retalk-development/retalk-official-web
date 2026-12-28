"use client";
import {useEffect,useMemo,useState,useRef,useCallback} from "react";
import {regionClass} from "@/data/evidence/region.mjs";
import {makeEngine} from "@/data/evidence/search.mjs";
import {selectCardFacets} from "@/data/evidence/card-facets.mjs";
import styles from "./evidence.module.css";
import {useReaderPrefs,ReaderButtons,ReaderHint} from "./EvidenceReader";
import {doiKey,matchesPrefs} from "@/data/evidence/prefs.mjs";
const themes=["訓練法","予後・回復","評価法","病態・機序","生活・会話支援"];
const groups=["機能","症状","訓練・支援","予後・評価","失語型・病型"];
const quickLabels=["呼称","聴理解","復唱","音読","読理解","書字","会話・実用コミュニケーション"];
const initial={keyword:"",tags:[],region:"",year:"",design:"",theme:"",limit:12,sort:"relevance",type:"",favoriteOnly:false,readFilter:"all"};
const stateKey="stamu-evidence-search-v4-fe3c7c4477acd6c1e32ee868655a8b46eae27a97f1489d11b5e0335ed46b21a2";
const path=id=>"/evidence/"+id.toLowerCase();
function Chip({children,active=false,disabled=false,onClick}){return <button type="button" className={styles.chip} aria-pressed={active} disabled={disabled} onClick={onClick}>{children}</button>}
export default function EvidenceSearch({catalog}){
 const e=useMemo(()=>makeEngine({articles:catalog.articles,guides:catalog.guides},catalog.searchIndex??catalog.index),[catalog]);
 const [s,update]=useState(initial);
 const reader=useReaderPrefs();
 const [phase,setPhase]=useState("");
 const [restored,setRestored]=useState(false);
 const returnState=useRef(null), filterRef=useRef(null), resultHeadRef=useRef(null), scrollRequested=useRef(false);
 // URL is the authoritative list-entry snapshot. Unlike sessionStorage it survives
 // full-document Back navigation and remains scoped to this history entry.
 // Fragment keeps search terms out of HTTP request URLs.
 const save=useCallback((snapshot)=>{try{
   const url=new URL(window.location.href);
   url.hash="ev="+encodeURIComponent(JSON.stringify({version:stateKey,...snapshot}));
   window.history.replaceState(window.history.state,"",url);
 }catch{/* unavailable browser history is safe; do not persist elsewhere */}},[]);

 useEffect(()=>{
  const restore=requestAnimationFrame(()=>{
  try {
   const old=JSON.parse(window.location.hash.startsWith("#ev=")?decodeURIComponent(window.location.hash.slice(4)):"null");
   if(old&&typeof old==="object"&&old.version===stateKey){
    const kept={...initial};
    for(const k of ["keyword","region","year","design","theme","sort","readFilter","type"])if(typeof old.s?.[k]==="string")kept[k]=old.s[k];
    if(Array.isArray(old.s?.tags))kept.tags=old.s.tags.filter(id=>typeof id==="string"&&e.facetMap.has(id));
    if(Number.isInteger(old.s?.limit))kept.limit=Math.max(12,Math.min(old.s.limit,e.rows.length||12));
    if(typeof old.s?.favoriteOnly==="boolean")kept.favoriteOnly=old.s.favoriteOnly;
    if(!["all","read","unread"].includes(kept.readFilter))kept.readFilter="all";
    if(!["","research","guide"].includes(kept.type))kept.type="";
    if(!["","jp","intl"].includes(kept.region))kept.region="";
    if(!["relevance","new","old","title"].includes(kept.sort))kept.sort="relevance";
    if(!["",...themes].includes(kept.theme))kept.theme="";
    if(kept.year&&!e.rows.some(r=>String(r.year)===kept.year))kept.year="";
    if(kept.design&&!e.rows.some(r=>r.design_group===kept.design))kept.design="";
    kept.tags=[...new Set(kept.tags)].filter(id=>e.facetMap.get(id)?.section!=="病期");
    if(old.returnState&&typeof old.returnState.id==="string"&&e.arts.has(old.returnState.id)&&Number.isFinite(old.returnState.scroll)&&old.returnState.scroll>=0)returnState.current=old.returnState;
    if(filterRef.current)filterRef.current.open=old.detailsOpen===true;
    update(kept);
    if(typeof old.phase==="string"&&e.facetMap.get(old.phase)?.section==="病期")setPhase(old.phase);
   }
  } catch { /* only search preferences; storage unavailable is safe */ }
  setRestored(true);
  });
  return ()=>cancelAnimationFrame(restore);
 },[e]);
 useEffect(()=>{if(restored)save({s,phase,returnState:returnState.current,detailsOpen:filterRef.current?.open===true});},[restored,s,phase,save]);
 useEffect(()=>{
  if(!restored||!returnState.current)return;
  const target=returnState.current;
  let inner;const f=requestAnimationFrame(()=>{inner=requestAnimationFrame(()=>{
    const link=document.querySelector('[data-evidence-id="'+target.id+'"]');
    if(link){window.scrollTo(0,target.scroll);link.focus({preventScroll:true});}
    else window.scrollTo(0,0);
    returnState.current=null;save({s,phase,returnState:null,detailsOpen:filterRef.current?.open===true});
  });});return()=>{cancelAnimationFrame(f);if(inner)cancelAnimationFrame(inner)};
 },[restored,s,phase,save]);
 // A tag clicked on a result card changes the result set; return to its
 // heading rather than leaving the reader halfway through a shortened list.
 // Deliberately do not run this for typing, other controls, or history restore.
 useEffect(()=>{
  if(!restored||!scrollRequested.current)return;
  let inner;const frame=requestAnimationFrame(()=>{inner=requestAnimationFrame(()=>{
   scrollRequested.current=false;
   const head=resultHeadRef.current;if(!head)return;
   head.focus({preventScroll:true});
   head.scrollIntoView({block:"start",behavior:"auto"});
  });});
  return()=>{cancelAnimationFrame(frame);if(inner)cancelAnimationFrame(inner)};
 },[restored,s.tags,phase]);
 const remember=(ev,id)=>{
   if(ev.metaKey||ev.ctrlKey||ev.shiftKey||ev.altKey||ev.button!==0)return;
   const snapshot={s,phase,returnState:{id,scroll:window.scrollY},detailsOpen:filterRef.current?.open===true};
   save(snapshot);
   // UI return link has the same entry snapshot even if referrer strips fragments.
   ev.currentTarget.hash="from-evidence="+encodeURIComponent(JSON.stringify({version:stateKey,...snapshot}));
 };
 const set=(k,v)=>update(old=>({...old,[k]:v,limit:12}));
 const toggle=id=>update(old=>({...old,tags:old.tags.includes(id)?old.tags.filter(t=>t!==id):[...old.tags,id],limit:12}));
 const chooseCardFacet=f=>{
  scrollRequested.current=true;
  if(f.section==="病期"){setPhase(old=>old===f.id?"":f.id);update(old=>({...old,limit:12}));}
  else toggle(f.id);
 };
 const chosen=[...s.tags,...(phase?[phase]:[])];
 const matchesReader=r=>matchesPrefs(r.doi,reader.items,{favoriteOnly:s.favoriteOnly,readFilter:s.readFilter});
 const result=e.search({...s,tags:chosen}).filter(matchesReader).sort((a,b)=>s.sort==="old"?a.year-b.year||a.id.localeCompare(b.id):s.sort==="title"?a.title.localeCompare(b.title,"ja"):(s.sort==="relevance"?e.score(b,s.keyword)-e.score(a,s.keyword):0)||b.year-a.year||a.id.localeCompare(b.id));
 const facets=e.facets.filter(f=>f.record_ids.length);
 const counts=f=>{const allowed=new Set(e.search({...s,tags:chosen.filter(id=>e.facetMap.get(id)?.axis!==f.axis)}).filter(matchesReader).map(r=>r.id));return f.record_ids.filter(id=>allowed.has(id)).length;};
 const reset=()=>{update(initial);setPhase("")};
 function card(r){const a=e.arts.get(r.id),tags=selectCardFacets(facets,r.id,chosen),isRead=reader.items[doiKey(r.doi)]?.read===true,isGuide=r.type==="guide";return <article className={styles.card} key={r.id}><div className={styles.meta}><span className={styles.kind}>{regionClass(r).label}</span><span>{r.year}</span><span>{isGuide?"原著ガイド":"研究紹介"}</span>{!isGuide&&<span>{r.design_group}</span>}<span className={styles.readerStatus}>{isRead?"既読":"未読"}</span></div><h3>{isGuide?<a href={"https://doi.org/"+r.doi} target="_blank" rel="noopener noreferrer">{r.title}</a>:<a href={path(r.id)} data-evidence-id={r.id} onClick={ev=>remember(ev,r.id)}>{r.title}</a>}</h3>{isGuide?<><p className={styles.population}>{a.authors}</p><p>{a.journal} {a.volume}{a.issue?"("+a.issue+")":""}{a.pages?", "+a.pages:""}</p><p className={styles.hint}>書誌情報・独自検索タグのみ。<a href={"https://doi.org/"+r.doi} target="_blank" rel="noopener noreferrer">原著を読む（DOI）</a></p></>:<><p className={styles.population}>{a.population}</p><p>{a.lead}</p></>}<div className={styles.chips}>{tags.map(f=><Chip key={f.id} active={chosen.includes(f.id)} onClick={()=>chooseCardFacet(f)}>{f.label}</Chip>)}</div><ReaderButtons doi={r.doi} title={r.title} items={reader.items} toggle={reader.toggle}/></article>}
 const years=[...new Set(e.rows.map(r=>r.year))].sort((a,b)=>b-a);
 const designs=[...new Set(e.rows.map(r=>r.design_group).filter(Boolean))].sort((a,b)=>a.localeCompare(b,"ja"));
 return <>
 <section className={styles.searchArea} aria-label="文献検索"><label className={styles.label} htmlFor="evidence-query">キーワード検索</label><div className={styles.searchBox}><input id="evidence-query" type="search" placeholder="呼称、SFA、SLTA、論文名など" value={s.keyword} onChange={ev=>set("keyword",ev.target.value)}/><button className={styles.plain} type="button" onClick={()=>set("keyword","")}>クリア</button></div>
 <p className={styles.hint}>検索語・条件はブラウザーの履歴に残ります。患者さんの氏名など、個人を特定する情報は入力しないでください。</p>{catalog.guides?.length>0&&<div className={styles.quick}><p>掲載形式</p><div className={styles.chips}>{[["","すべて"],["research","研究紹介"],["guide","国内原著ガイド"]].map(([v,label])=><Chip key={v} active={s.type===v} onClick={()=>update(old=>({...old,type:v,design:v==="guide"?"":old.design,limit:12}))}>{label}</Chip>)}</div></div>}<div className={styles.quick}><p>目的から探す</p><div className={styles.chips}>{themes.filter(t=>e.rows.some(r=>r.themes.includes(t))).map(t=><Chip key={t} active={s.theme===t} onClick={()=>set("theme",s.theme===t?"":t)}>{t}</Chip>)}</div></div>
 <div className={styles.quick}><p>よく使うタグ</p><div className={styles.chips}>{quickLabels.map(l=>facets.find(f=>f.label===l)).filter(Boolean).map(f=><Chip key={f.id} active={s.tags.includes(f.id)} onClick={()=>toggle(f.id)}>{f.label}</Chip>)}</div></div></section>
 <details className={styles.filters} ref={filterRef} onToggle={()=>{if(restored)save({s,phase,returnState:returnState.current,detailsOpen:filterRef.current?.open===true})}}><summary>絞り込み・専門タグ</summary><div className={styles.fields}>
 <label>研究地域<select aria-label="研究地域" value={s.region} onChange={ev=>set("region",ev.target.value)}><option value="">すべて</option><option value="jp">国内関連</option><option value="intl">海外・国際</option></select></label>
 <label>発表年<select aria-label="発表年" value={s.year} onChange={ev=>set("year",ev.target.value)}><option value="">すべて</option>{years.map(y=><option key={y}>{y}</option>)}</select></label>
 <label>研究デザイン<select aria-label="研究デザイン" disabled={s.type==="guide"} value={s.design} onChange={ev=>set("design",ev.target.value)}><option value="">すべて</option>{designs.map(d=><option key={d}>{d}</option>)}</select></label>
 <label>病期<select aria-label="病期" value={phase} onChange={ev=>{setPhase(ev.target.value);set("limit",12)}}><option value="">すべて</option>{facets.filter(f=>f.section==="病期").map(f=><option value={f.id} key={f.id}>{f.label}</option>)}</select></label></div>
 <div className={styles.groups}>{groups.map(g=><section className={styles.group} key={g}><h3>{g}</h3><div className={styles.chips}>{facets.filter(f=>f.section===g).map(f=><Chip key={f.id} active={s.tags.includes(f.id)} disabled={!s.tags.includes(f.id)&&counts(f)===0} onClick={()=>toggle(f.id)}>{f.label} {counts(f)}</Chip>)}</div></section>)}</div>
 <button type="button" className={styles.secondary} onClick={reset}>条件をすべて解除</button><p className={styles.hint}>同じ軸は「いずれか」、異なる軸は「すべて」。関連タグは研究テーマのまとまりであり、同義語や治療効果を意味しません。細かい語はキーワード検索で探せます。</p></details>
 <section aria-label="検索結果"><div className={styles.readerPanel} aria-label="読書管理"><div className={styles.readerControls}><Chip active={s.favoriteOnly} onClick={()=>set("favoriteOnly",!s.favoriteOnly)}>☆ お気に入りのみ</Chip><div className={styles.chips} role="group" aria-label="読了状態">{[["all","すべて"],["unread","未読"],["read","既読"]].map(([value,label])=><Chip key={value} active={s.readFilter===value} onClick={()=>set("readFilter",value)}>{label}</Chip>)}</div></div><ReaderHint available={reader.available}/></div><div className={styles.resultHead}><h2 ref={resultHeadRef} tabIndex={-1} role="status" aria-live="polite">{result.length}件の文献（{Math.min(s.limit,result.length)}件表示）</h2><label>並び順<select aria-label="並び順" value={s.sort} onChange={ev=>set("sort",ev.target.value)}><option value="relevance">関連度順</option><option value="new">新しい順</option><option value="old">古い順</option><option value="title">タイトル順</option></select></label></div>
 <div className={styles.chips}>{s.tags.map(id=><Chip key={id} active onClick={()=>toggle(id)}>{e.facetMap.get(id)?.label} ×</Chip>)}{phase&&<Chip active onClick={()=>setPhase("")}>{e.facetMap.get(phase)?.label} ×</Chip>}{["theme","region","year","design"].filter(k=>s[k]).map(k=><Chip key={k} active onClick={()=>set(k,"")}>{k==="region"?s[k]==="jp"?"国内関連":"海外・国際":s[k]} ×</Chip>)}</div>
 {result.slice(0,s.limit).map(card)}{!result.length&&<div className={styles.card}><h3>該当する文献がありません</h3><p>検索語を短くしたり、絞り込み条件を解除してみてください。</p><button className={styles.secondary} type="button" onClick={reset}>条件を解除</button></div>}
 {s.limit<result.length&&<button className={styles.secondary+" "+styles.more} type="button" onClick={()=>update(old=>({...old,limit:old.limit+12}))}>さらに表示（残り{result.length-s.limit}件）</button>}</section>
 </>;
}
