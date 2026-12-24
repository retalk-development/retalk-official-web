"use client";
import {useEffect,useRef} from "react";
import Link from "next/link";
const prefix="#from-evidence=";
function valid(encoded){
 if(typeof encoded!=="string"||encoded.length>10000)return false;
 try{return JSON.parse(decodeURIComponent(encoded)).version?.startsWith("stamu-evidence-search-v4-")===true}catch{return false}
}
function fromList(){
 try{const ref=new URL(document.referrer);return ref.origin===window.location.origin&&/^\/evidence\/?$/.test(ref.pathname)}catch{return false}
}
export function EvidenceBackLink({className}){
 const snapshot=useRef(null);
 useEffect(()=>{
  const hash=window.location.hash,prior=window.history.state?.stamuEvidenceReturn;
  if(hash.startsWith(prefix)&&fromList()&&valid(hash.slice(prefix.length)))snapshot.current=hash.slice(prefix.length);
  else if(valid(prior))snapshot.current=prior;
  // Retain the valid entry snapshot when an in-article contents anchor changes the fragment.
  const remember=()=>{if(snapshot.current)try{window.history.replaceState({...window.history.state,stamuEvidenceReturn:snapshot.current},"")}catch{}};
  remember();window.addEventListener("hashchange",remember);
  return()=>window.removeEventListener("hashchange",remember);
 },[]);
 return <Link className={className} href="/evidence" onClick={ev=>{
  if(ev.ctrlKey||ev.metaKey||ev.shiftKey||ev.altKey||ev.button!==0)return;
  try{
   const hash=window.location.hash;
   const encoded=snapshot.current??(hash.startsWith(prefix)&&fromList()?hash.slice(prefix.length):null);
   if(!valid(encoded))return;
   ev.preventDefault();
   // Hard navigation intentionally matches the owner-only static export and ensures
   // the new document restores its URL fragment before the state is persisted.
   // eslint-disable-next-line @next/next/no-location-assign-relative-destination
   window.location.assign("/evidence#ev="+encoded);
  }catch{/* direct incoming article uses clean list */}
 }}>文献一覧に戻る</Link>;
}
