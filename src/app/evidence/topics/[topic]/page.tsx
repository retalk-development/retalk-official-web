import type {Metadata} from "next";
import Link from "next/link";
import {notFound} from "next/navigation";
import {SiteHeader} from "@/components/SiteHeader";
import {SiteFooter} from "@/components/SiteFooter";
import {createPageMetadata} from "@/config/seo";
import {catalog,evidencePath} from "@/data/evidence/catalog";
import {topics,topicPath} from "@/data/evidence/topics";
import styles from "../../evidence.module.css";
type Props={params:Promise<{topic:string}>};
export const dynamicParams=false;
export function generateStaticParams(){return topics.map(t=>({topic:t.id}))}
export async function generateMetadata({params}:Props):Promise<Metadata>{
 const slug=(await params).topic;const topic=topics.find(t=>t.id===slug);
 if(!topic)return {robots:{index:false,follow:false}};
 const m=createPageMetadata({title:topic.title+"｜論文・文献",description:topic.lead,path:topicPath(topic.id)});
 return catalog.preview?{...m,alternates:{},openGraph:undefined,twitter:undefined,robots:{index:false,follow:false}}:m;
}
export default async function TopicPage({params}:Props){
 const slug=(await params).topic,t=topics.find(t=>t.id===slug);if(!t)notFound();
 return <><SiteHeader/><main className={styles.shell}><Link className={styles.back} href="/evidence">STAMU Evidence 文献一覧</Link><header className={styles.hero}><p className={styles.eyebrow}>STAMU Evidence｜テーマ別文献</p><h1>{t.title}</h1><p>{t.lead}</p><div className={styles.stats}><strong>{t.articles.length}件</strong></div></header>
 {catalog.preview&&<p className={styles.notice}>非公開の編集候補です。人による臨床監修・一般公開は未完了です。</p>}
 {t.articles.map(a=><article key={a.id} className={styles.card}><div className={styles.meta}><span className={styles.kind}>{a.region}</span><span>{a.year}年</span><span>{a.design_group}</span></div><h3><a href={evidencePath(a.id)}>{a.title_ja}</a></h3><p className={styles.population}>{a.population}</p><p>{a.lead}</p><p className={styles.hint}>原著の限界：{a.limits}</p></article>)}
 <section className={styles.related}><h2>他のテーマを探す</h2><ul>{topics.filter(x=>x.id!==t.id).map(x=><li key={x.id}><a href={topicPath(x.id)}>{x.title}（{x.articles.length}件）</a></li>)}</ul></section>
 <p className={styles.hint}>AI支援による独自解説。診断や個別の治療方針を代替しません。</p></main><SiteFooter/></>;
}
