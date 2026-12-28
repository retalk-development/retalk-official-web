const R010_ID="STE-R010",R010_DOI="10.1371/journal.pone.0319805";
const recognized=new Set(["日本","米国","国際・多言語","ドイツ","英国","ポーランド","オーストラリア","海外（英語）","中国","ハンガリー","国際文献（スペイン研究チーム）","スウェーデン","ノルウェー","国際文献・中国の研究チーム","中国（レビュー著者所属）","米国（コホート）","英国（多国籍研究のレビュー）","カナダ","フィンランド","国際（アイルランド・オランダ・イタリア）","韓国","アイスランド・米国","英国・米国","デンマーク・英国・スイス","米国・中国","イタリア","スペイン","米国・英国","ギリシャ","中国（国際研究集約）","セルビア","アイルランド","海外（英国；レビュー対象は国際研究）","米国・スペイン","ベルギー","海外","オーストラリア・ニュージーランド","国際","英国・カナダ","フランス","オランダ","キプロス","コロンビア・米国","スイス","スイス・オーストラリア","米国・オーストラリア等","フランス・カナダ・米国","カナダ・フランス","ドイツほか","中国・米国","ベルギー・アルメニア","米国・ドイツ・スウェーデン","国際（スイス・カナダ）","イスラエル・カナダ","豪州","ドイツ（米国共同研究）","国際（英国・米国・オーストラリア）","カナダ・米国","英国・豪州・カナダ・米国等","スロベニア・ギリシャ・米国","国内（日本の研究グループによる国際文献レビュー）"]);
const newRegions=new Map([["日本","japan"],["国内関連（日本の著者、日本語研究中心の総説）","japan-related"],["米国","international"],["中国","international"],["ギリシャ","international"],["英国","international"],["フランス","international"],["スペイン","international"],["米国（理論論文）","international"],["ブラジル","international"],["カナダ","international"],["ドイツ","international"],["カナダ・フランス・ベルギー（著者所属）","international"],["イタリア","international"],["国内関連","japan-related"],["タイ","international"],["韓国","international"],["カナダ（レビュー実施機関）","international"],["国際・多言語","international"],["パキスタン","international"],["海外","international"],["国際","international"]]);
const regions500=new Set(["アイルランド","アラビア語話者・国際","イタリア","イラン","インド","インド・英国","インド関連","エストニア","オランダ","オーストラリア","オーストラリア・国際","オーストリア","カナダ","キプロス","サウジアラビア","スイス","スウェーデン","スペイン","スロベニア","セルビア","トルコ","ドイツ","ドイツ・オーストリア","ドイツ語圏","ニュージーランド","ノルウェー","パキスタン","フィンランド","ブラジル","ベルギー","ポルトガル","ポーランド","ロシア語話者・国際","ロシア関連・国際","中国","中国・外部検証集団","中国語話者・国際","国際","国際・海外","国際・英国主導","日本","米国","米国ほか","英国","英国・ドイツ","英国・米国","香港"]);
export function regionClass(a){
 if(/^JP-GUIDE-\d{3}$/.test(a.id)){if(a.region!=="国内文献")throw Error("Unknown guide region");return {domesticRelated:true,label:"国内文献"}}
 if(/^STE-Y[a-f0-9]{12}$/.test(a.id)){
  if(!regions500.has(a.region))throw Error("Unknown release 500 region");
  return {domesticRelated:a.region==="日本",label:a.region==="日本"?"国内":a.region};
 }
 if(/^STE-X[a-f0-9]{12}$/.test(a.id)){
  const region=newRegions.get(a.region);if(!region)throw Error("Unknown new evidence region");
  return {domesticRelated:region!=="international",label:region==="japan"?"国内":a.region};
 }
 if(!recognized.has(a.region))throw Error("Unknown evidence region");
 const id=a.id===R010_ID,doi=decodeURIComponent(String(a.doi).trim()).replace(/^(?:doi:|https?:\/\/(?:dx\.)?doi\.org\/)/i,"").toLowerCase()===R010_DOI;
 if(id!==doi)throw Error("Evidence region identity mismatch");
 if(id&&doi)return {domesticRelated:true,label:"国内関連（日本の研究グループによる国際文献レビュー）"};
 const domesticRelated=a.region==="日本"||a.region==="国内";
 return {domesticRelated,label:domesticRelated?"国内":a.region};
}
export function regionMatches(a,region){
 return !region||region==="jp"&&regionClass(a).domesticRelated||region==="intl"&&!regionClass(a).domesticRelated;
}

