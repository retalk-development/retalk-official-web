export const storageKey='stamu.evidence.reader.v1';
export const doiKey=str=>String(str??'').normalize('NFKC').trim().toLowerCase().replace(/^https?:\/\/(?:dx\.)?doi\.org\//,'').replace(/^doi:\s*/,'');
export function cleanPrefs(value){
 const result=Object.create(null);
 if(typeof value!=='object'||value===null||Array.isArray(value))return result;
 for(const [k,v] of Object.entries(value)){
  const key=doiKey(k);
  if(!/^10\.\d{4,9}\/.+/.test(key)||typeof v!=='object'||v===null)continue;
  if(v.fave===true||v.read===true)result[key]={fave:v.fave===true,read:v.read===true};
 }
 return result;
}
export function loadPrefs(storage){
 try{return {items:cleanPrefs(JSON.parse(storage.getItem(storageKey)||'{}')),saved:true};}
 catch{return {items:Object.create(null),saved:false};}
}
export function savePrefs(storage,items){
 try{storage.setItem(storageKey,JSON.stringify(cleanPrefs(items)));return true;}catch{return false;}
}
export function togglePref(items,doi,field){
 const k=doiKey(doi);if(!/^10\.\d{4,9}\/.+/.test(k)||!['fave','read'].includes(field))return cleanPrefs(items);
 const next=cleanPrefs(items), prev=next[k]??{fave:false,read:false};
 const updated={...prev,[field]:!prev[field]};
 if(updated.fave||updated.read)next[k]=updated;else delete next[k];
 return next;
}
export function matchesPrefs(doi,items,{favoriteOnly=false,readFilter='all'}={}){
 const row=items[doiKey(doi)]??{fave:false,read:false};
 return (!favoriteOnly||row.fave)&& (readFilter==='all'||(readFilter==='read'&&row.read)||(readFilter==='unread'&&!row.read));
}
