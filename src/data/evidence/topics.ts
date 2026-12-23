import {catalog} from "./catalog";
import {makeFacets} from "./facets.mjs";
const config=[
 {id:"prognosis",title:"失語症の予後・回復・予後予測",lead:"発症後の時期、回復経過、予後関連因子を扱う研究を集めました。集団の平均的な経過と個人の予測を区別し、対象者・観察期間・評価指標を照らし合わせて読むための文献一覧です。",theme:"予後・回復",tags:["予後予測・関連因子"],},
 {id:"naming",title:"失語症の呼称障害・喚語困難",lead:"呼称や喚語困難を扱う研究です。言葉の想起、手掛かりの利用、意味・音韻に着目した訓練、訓練していない語への般化など、評価と訓練の疑問に応じて読み進められます。呼称という課題と喚語困難という症状は区別して紹介します。",tags:["呼称","喚語困難"]},
 {id:"auditory-comprehension",title:"失語症の聴理解・聴覚的理解障害",lead:"単語・文の聴理解を扱う研究を探せるページです。課題条件、理解評価、訓練や言語処理の考察を比較できます。原著が扱う理解の種類に注意して読むことを想定しています。",tags:["聴理解"]},
 {id:"reading-writing",title:"失語症の読み書き・失読・失書",lead:"音読、読理解、書字、失読や失書に関する研究をまとめました。読むことと理解すること、漢字と仮名の違い、書取・書称などの評価条件を区別して参照できます。",tags:["音読","読理解","書字","失読関連","失書関連"]},
 {id:"repetition",title:"失語症の復唱障害・復唱の評価",lead:"復唱に関する研究を紹介します。復唱を評価項目とした研究も含み、復唱障害を対象とした介入効果だけを検証した研究とは限りません。対象の失語型、課題の条件、結果の範囲を確認できます。",tags:["復唱"]},
 {id:"treatment",title:"失語症の訓練法・言語聴覚療法の研究",lead:"失語症の訓練方法を調べたい言語聴覚士に向けた文献一覧です。研究デザイン、対象者、刺激・提示方法、訓練量、評価時点、般化・維持の検討を参照できます。掲載順は効果の優劣を意味しません。",theme:"訓練法",tags:[]},
 {id:"assessment",title:"失語症の評価法・言語検査の研究",lead:"失語症の検査・評価方法を扱う研究を探せます。評価法を開発・検証した研究と、別の目的のために検査を使用した研究は区別して読めるようにしています。",theme:"評価法",tags:[]},
];
const facets=makeFacets(catalog.index) as {label:string;record_ids:string[]}[];
export const topicPath=(id:string)=>"/evidence/topics/"+id;
export const topics=config.map(t=>{
 const ids=new Set(facets.filter(f=>t.tags.includes(f.label)).flatMap(f=>f.record_ids));
 const articles=catalog.articles.filter(a=>ids.has(a.id)||(t.theme!==undefined&&a.themes.includes(t.theme))).sort((a,b)=>b.year-a.year||a.id.localeCompare(b.id));
 return {...t,articles};
}).filter(t=>t.articles.length>=3);
