import {regionClass} from "@/data/evidence/region.mjs";
import type {Metadata} from "next";
import {EvidenceBackLink} from "../EvidenceBackLink";
import {EvidenceReaderActions} from "../EvidenceReader";
import {notFound} from "next/navigation";
import {SiteHeader} from "@/components/SiteHeader";
import {SiteFooter} from "@/components/SiteFooter";
import {JsonLd} from "@/components/JsonLd";
import {createPageMetadata} from "@/config/seo";
import {siteUrl} from "@/config/site";
import {catalog,getEvidence,evidencePath} from "@/data/evidence/catalog";
import {makeEngine} from "@/data/evidence/search.mjs";
import styles from "../evidence.module.css";
type Props={params:Promise<{id:string}>};
export const dynamicParams=false;
export function generateStaticParams(){return catalog.articles.map(a=>({id:a.id.toLowerCase()}))}
export async function generateMetadata({params}:Props):Promise<Metadata>{
 const a=getEvidence((await params).id);
 if(!a)return {robots:{index:false,follow:false}};
 const m=createPageMetadata({title:a.title_ja.includes("失語")?a.title_ja:a.title_ja+"｜失語症の研究",description:a.lead,path:evidencePath(a.id)});
 return catalog.preview?{...m,alternates:{},openGraph:undefined,twitter:undefined,robots:{index:false,follow:false}}:{...m,openGraph:{...m.openGraph,type:"article"} as Metadata["openGraph"]};
}
const sectionNames=["研究対象・デザイン","方法・訓練手順","研究結果","著者の考察","臨床で考えたいこと（編集部）","研究の限界・注意点"];
const labels:Record<string,string>={language_functions:"言語機能",symptoms_errors:"症状・誤反応",mechanisms:"病態・処理機序",aphasia_types:"失語型・病型",interventions:"訓練・支援法",prognosis_recovery:"予後・回復",assessment:"評価法",population_context:"対象・背景"};
export default async function ArticlePage({params}:Props){
 const a=getEvidence((await params).id);if(!a)notFound();
 const e=makeEngine({articles:catalog.articles},catalog.index);
 const row=catalog.index.records.find(r=>r.id===a.id)!;
 const values=[a.population,a.procedure,a.results,a.discussion,a.clinical,a.limits];
 const shortForm=/^STE-Y[a-f0-9]{12}$/.test(a.id);
 const first=(s:string)=>s.split("。")[0]+"。";
 return <><SiteHeader/><main className={styles.shell}><EvidenceBackLink className={styles.back}/>
 <article className={styles.article}><div className={styles.meta}><span className={styles.kind}>{regionClass(a).label}</span><span>{a.year}年</span><span>{a.design}</span></div><h1>{a.title_ja}</h1><p className={styles.original}>{a.original_title}</p><EvidenceReaderActions doi={a.doi} title={a.title_ja}/>
 <div className={styles.leadBox}><strong>要点</strong><p>{a.lead}</p></div><div className={styles.summaryBox}><strong>対象・研究デザイン</strong><p>{first(a.population)}</p><strong>主要結果</strong><p>{first(a.results)}</p><strong>解釈の注意</strong><p>{first(a.limits)}</p><a href={a.source} target="_blank" rel="noopener noreferrer">原著を読む</a><nav className={styles.readerNav} aria-label="記事内目次">{["対象","方法","結果","著者考察","臨床","限界"].map((n,i)=>shortForm&&i===3?null:<a key={n} href={"#section-"+i}>{n}</a>)}</nav></div>
 {sectionNames.map((name,i)=>shortForm&&i===3?null:<section key={name} id={"section-"+i} className={i===5?styles.limits:undefined}><h2>{name}</h2>{Array.isArray(values[i])?<ol>{(values[i] as string[]).map((x,j)=><li key={j}>{x}</li>)}</ol>:<p>{values[i]}</p>}</section>)}
 <section><h2>関連する検索タグ</h2><ul className={styles.detailTags}>{e.facets.filter(f=>f.record_ids.includes(a.id)).map(f=><li key={f.id}>{f.label}</li>)}</ul><details className={styles.raw}><summary>原著に基づく詳細タグ</summary>{Object.entries(labels).map(([axis,label])=>row.tags_by_axis[axis]?.length?<div key={axis}><strong>{label}</strong><ul className={styles.detailTags}>{row.tags_by_axis[axis].map(id=><li key={id}>{e.dict.get(id)?.label}</li>)}</ul></div>:null)}</details></section>
 <section className={styles.source}><h2>出典・ライセンス</h2><p>{a.authors}（{a.year}）{a.original_title} {a.journal}</p><p>DOI: <a href={"https://doi.org/"+a.doi} target="_blank" rel="noopener noreferrer">{a.doi}</a></p>{a.copyright&&<p>{a.copyright}</p>}<p><a href={a.source} target="_blank" rel="noopener noreferrer">原著を読む</a>　<a href={a.license_url} target="_blank" rel="noopener noreferrer">{a.license_url.endsWith("/2.0/")?"CC BY 2.0":a.license_url.endsWith("/3.0/")?"CC BY 3.0":"CC BY 4.0"} ライセンス</a></p><p>根拠位置：{a.locator}</p><p>{a.change_notice}</p><p className={styles.hint}>AI支援による独自解説。診断・個別の治療方針を代替しません。{catalog.preview?"編集候補・公開未承認。人による臨床監修は未完了。":""}</p></section>
 </article><section className={styles.related}><h2>関連する文献</h2><ul>{e.related(a.id).map(({r,why}:{r:{id:string;title:string};why:string[]})=><li key={r.id}><a href={evidencePath(r.id)}>{r.title}</a><p className={styles.hint}>共通するテーマ：{why.join("・")}</p></li>)}</ul></section>
 {!catalog.preview&&catalog.publication_date&&<JsonLd data={{"@context":"https://schema.org","@type":"Article","headline":a.title_ja,"description":a.lead,"url":siteUrl+evidencePath(a.id),"datePublished":a.datePublished??catalog.publication_date,"dateModified":a.dateModified??catalog.publication_date,"author":{"@type":"Organization","name":"STAMU Evidence"},"citation":{"@type":"ScholarlyArticle","name":a.original_title,"identifier":a.doi,"url":a.source,"datePublished":String(a.year)}}}/>}
 </main><SiteFooter/></>;
}
