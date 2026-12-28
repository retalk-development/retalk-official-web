"use client";
import {useState,useEffect,useCallback,useRef} from "react";
import {doiKey,loadPrefs,savePrefs,togglePref,storageKey} from "@/data/evidence/prefs.mjs";
import styles from "./evidence.module.css";
const changeEvent="stamu-evidence-reader-change";
function getStorage(){try{return window.localStorage}catch{return undefined}}
export function useReaderPrefs(){
 const [items,setItems]=useState(()=>Object.create(null));
 const [available,setAvailable]=useState(null);
 const itemRef=useRef(items);
 const update=useCallback((next,saved)=>{itemRef.current=next;setItems(next);setAvailable(saved)},[]);
 useEffect(()=>{
  const sync=()=>{const r=loadPrefs(getStorage());if(r.saved)update(r.items,true);else setAvailable(false)};
  const storage=e=>{if(e.key===storageKey||e.key===null)sync()};
  const frame=requestAnimationFrame(sync);
  window.addEventListener("storage",storage);window.addEventListener(changeEvent,sync);
  window.addEventListener("pageshow",sync);
  return()=>{cancelAnimationFrame(frame);window.removeEventListener("storage",storage);window.removeEventListener(changeEvent,sync);window.removeEventListener("pageshow",sync)};
 },[update]);
 const toggle=useCallback((doi,field)=>{
  const storage=getStorage(),current=loadPrefs(storage);
  const next=togglePref(current.saved?current.items:itemRef.current,doi,field);
  const saved=savePrefs(storage,next);
  update(next,saved);
  if(saved)window.dispatchEvent(new Event(changeEvent));
 },[update]);
 return {items,available,toggle};
}
export function ReaderButtons({doi,title,items,toggle}){
 const state=items[doiKey(doi)]??{fave:false,read:false};
 return <div className={styles.readerActions}>
  <button type="button" aria-label={(state.fave?"お気に入り解除：":"お気に入り登録：")+title} aria-pressed={state.fave} onClick={()=>toggle(doi,"fave")}>{state.fave?"★ お気に入り":"☆ お気に入り"}</button>
  <button type="button" aria-label={(state.read?"未読に戻す：":"既読にする：")+title} aria-pressed={state.read} onClick={()=>toggle(doi,"read")}>{state.read?"✓ 既読 → 未読":"既読にする"}</button>
 </div>;
}
export function ReaderHint({available}){return <p className={styles.hint}>{available===false?"このブラウザーでは保存できないため、この画面内でのみ保持します。":"お気に入り・既読はこのブラウザー内に保存されます。端末間の同期はありません。"}</p>}
export function EvidenceReaderActions({doi,title}){
 const{items,available,toggle}=useReaderPrefs();
 return <div className={styles.readerPanel} aria-label="読書管理"><ReaderButtons doi={doi} title={title} items={items} toggle={toggle}/><ReaderHint available={available}/></div>
}
