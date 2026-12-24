import {regionClass} from "@/data/evidence/region.mjs";
import type {Metadata} from "next";
import {notFound} from "next/navigation";
import {SiteHeader} from "@/components/SiteHeader";
import {SiteFooter} from "@/components/SiteFooter";
import {createPageMetadata} from "@/config/seo";
import {catalog,evidencePath,evidenceVisible} from "@/data/evidence/catalog";
import {topics,topicPath} from "@/data/evidence/topics";
import EvidenceSearch from "./EvidenceSearch";
import styles from "./evidence.module.css";
export function generateMetadata():Metadata{
 const m=createPageMetadata({title:"STAMU Evidence｜失語症の文献・論文紹介",description:"失語症とST臨床に役立つ国内外の研究を、日本語の独自解説・原著リンクとともに検索できます。",path:"/evidence"});
 return catalog.preview||!evidenceVisible?{...m,alternates:{},openGraph:undefined,twitter:undefined,robots:{index:false,follow:false}}:m;
}
export default function EvidencePage(){
 if(!evidenceVisible)notFound();
 const jp=catalog.articles.filter(a=>regionClass(a).domesticRelated).length;
 return <><SiteHeader/><main className={styles.shell}><section className={styles.hero}><p className={styles.eyebrow}>STAMU Evidence｜失語症・言語聴覚療法の文献集</p><h1>臨床の疑問から、<br/>研究を探す。</h1><p>原著に基づく独自の日本語解説。研究方法、結果、臨床での読み解きを整理しました。</p><div className={styles.stats}><span><strong>{catalog.articles.length}</strong> 文献</span><span><strong>{jp}</strong> 国内関連</span><span><strong>{catalog.articles.length-jp}</strong> 海外・国際</span></div></section>
 {catalog.preview&&<p className={styles.notice}>非公開の編集候補です。人による臨床監修・一般公開は未完了です。</p>}
 <EvidenceSearch catalog={catalog}/>
 <details className={styles.allLinks}><summary>臨床テーマから文献を探す</summary><ul>{topics.map(t=><li key={t.id}><a href={topicPath(t.id)}>{t.title}（{t.articles.length}件）</a></li>)}</ul></details>
 <details className={styles.allLinks}><summary>全記事の一覧（{catalog.articles.length}件）</summary><ul>{catalog.articles.map(a=><li key={a.id}><a href={evidencePath(a.id)}>{a.title_ja}</a></li>)}</ul></details>
 <p className={styles.hint}>AI支援による独自解説です。原著・ライセンス情報は各記事に記載しています。診断や個別の治療方針を代替しません。</p></main><SiteFooter/></>;
}
