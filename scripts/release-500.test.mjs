import test from "node:test";import assert from "node:assert/strict";import fs from "node:fs";
import {admit337} from "./release-337.mjs";
import {admit500} from "./release-500.mjs";
import {makeCatalog} from "./prepare-evidence.mjs";
import {makeEngine} from "../src/data/evidence/search.mjs";
import {regionClass} from "../src/data/evidence/region.mjs";
import {cleanPrefs,loadPrefs,savePrefs,togglePref,matchesPrefs,storageKey} from "../src/data/evidence/prefs.mjs";
const [b,p,d,n]=["approved","release-200","release-337","release-500"].map(x=>fs.readFileSync("evidence-release/"+x+".json"));
const a=admit500(b,p,d,n),old=admit337(b,p,d);
const c=makeCatalog(a.articles,a.index,a.approved_ids,false,a.publication_date,null,a.dates),prior=makeCatalog(old.articles,old.index,old.approved_ids,false,old.publication_date,null,old.dates);
const e=makeEngine({articles:c.articles},c.index);
test("500 exactly, prior 337 byte-equivalent and publication dates unchanged",()=>{
 assert.equal(c.articles.length,500);assert.equal(c.preview,false);assert.deepEqual(c.articles.slice(0,337),prior.articles);assert.deepEqual(c.index.records.slice(0,337),prior.index.records);
 assert.equal(c.articles.filter(x=>x.datePublished==="2026-12-24").length,50);assert.equal(c.articles.filter(x=>x.datePublished==="2026-12-25").length,287);assert.equal(c.articles.filter(x=>x.datePublished==="2026-12-29").length,163);
 assert.equal(e.search({region:"jp"}).length,54);assert.equal(e.search({region:"intl"}).length,446);assert.equal(c.articles.slice(337).filter(x=>x.license_url.endsWith("/3.0/")).length,5);
 assert.equal(new Set(c.articles.map(x=>x.id)).size,500);assert.equal(new Set(c.articles.map(x=>x.doi.toLowerCase())).size,500);
});
test("all 163 tamper and count approvals rejected",()=>{
 const raw=JSON.parse(n);
 for(let i=0;i<163;i++){const x=structuredClone(raw);x.rows[i].article.lead+=" changed";assert.throws(()=>admit500(b,p,d,JSON.stringify(x)),/Release 500 gate/)}
 for(const mutate of [x=>x.rows.pop(),x=>x.rows.push(x.rows[0]),x=>x.approval.mode="TEST",x=>x.approval.publication_date="2026-12-30",x=>x.rows[0].article.license_url="https://creativecommons.org/licenses/by/2.0/",x=>x.rows[1].article.region="unknown"]){const x=structuredClone(raw);mutate(x);assert.throws(()=>admit500(b,p,d,JSON.stringify(x)))}
 assert.throws(()=>admit500(b,p,d,Buffer.concat([n,Buffer.from(" ")])));assert.throws(()=>admit500(b,p,Buffer.concat([d,Buffer.from(" ")]),n));
});
test("all DOI searches, precise license and source, clinical data and audit exclusions",()=>{
 for(const x of c.articles){for(const q of [x.doi,x.doi.toUpperCase(),"https://doi.org/"+x.doi,encodeURIComponent(x.doi)])assert.deepEqual(e.search({keyword:q}).map(r=>r.id),[x.id]);assert.ok(!e.related(x.id).some(r=>r.r.study_id===x.study_id));for(const k of ["review","public_approval","audit","tag_evidence","original_locator","internal_audit_note"])assert.equal(Object.hasOwn(x,k),false)}
 assert.equal(e.facets.filter(f=>f.record_ids.length).length,42);assert.ok(e.search({keyword:"STELA"}).some(x=>x.doi==="10.2196/42219"));assert.ok(e.search({keyword:"SFA"}).length>=6);assert.ok(e.search({keyword:"呼称"}).length>=206);
 assert.throws(()=>regionClass({...c.articles.at(-1),region:"unknown"}));assert.equal(e.search({region:"what"}).length,0);
 for(const x of c.articles.slice(337)){assert.match(x.source,/^https:\/\/pmc\.ncbi\.nlm\.nih\.gov\/articles\/PMC\d+\/$/);assert.ok(x.authors&&x.journal&&x.original_title&&x.change_notice&&x.copyright);}
 assert.equal(e.search({keyword:"10.2496/apr.7.222"}).length,0);
});
test("reader storage across old and new documents, normalized DOI, corruption safety",()=>{
 const oldRow=c.articles[0],newRow=c.articles.at(-1);
 let items=cleanPrefs(null);items=togglePref(items,oldRow.doi,"fave");items=togglePref(items,"https://doi.org/"+newRow.doi.toUpperCase(),"read");
 assert.ok(matchesPrefs(oldRow.doi,items,{favoriteOnly:true}));assert.ok(matchesPrefs(newRow.doi,items,{readFilter:"read"}));
 const mem=new Map(),storage={getItem:k=>mem.get(k),setItem:(k,v)=>mem.set(k,v)};
 assert.ok(savePrefs(storage,items));assert.deepEqual(loadPrefs(storage).items,items);
 items=togglePref(items,newRow.doi,"read");assert.ok(matchesPrefs(newRow.doi,items,{readFilter:"unread"}));
 mem.set(storageKey,"corrupt");assert.equal(loadPrefs(storage).saved,false);assert.equal(Object.keys(loadPrefs(storage).items).length,0);
 assert.equal(savePrefs({setItem(){throw Error("denied")}},items),false);
});
