import test from "node:test";import assert from "node:assert/strict";import fs from "node:fs";
import {admitRelease} from "./release-200.mjs";
import {admit337} from "./release-337.mjs";
import {makeCatalog} from "./prepare-evidence.mjs";
import {makeEngine} from "../src/data/evidence/search.mjs";
import {regionClass} from "../src/data/evidence/region.mjs";
const b=fs.readFileSync("evidence-release/approved.json"),p=fs.readFileSync("evidence-release/release-200.json"),d=fs.readFileSync("evidence-release/release-337.json");
const a=admit337(b,p,d),old=admitRelease(b,p);
const c=makeCatalog(a.articles,a.index,a.approved_ids,false,a.publication_date,null,a.dates),prior=makeCatalog(old.articles,old.index,old.approved_ids,false,old.publication_date,null,old.dates);
const e=makeEngine({articles:c.articles},c.index);
test("337 approved, all preceding articles and records byte-equivalent, dates retained",()=>{
 assert.equal(c.articles.length,337);assert.equal(c.preview,false);assert.deepEqual(c.articles.slice(0,200),prior.articles);assert.deepEqual(c.index.records.slice(0,200),prior.index.records);
 assert.equal(c.articles.filter(x=>x.datePublished==="2026-12-24").length,50);assert.equal(c.articles.filter(x=>x.datePublished==="2026-12-25").length,287);
 assert.equal(e.search({region:"jp"}).length,51);assert.equal(e.search({region:"intl"}).length,286);assert.equal(c.articles.filter(x=>x.license_url.endsWith("/2.0/")).map(x=>x.id).join(),"STE-E171");
 assert.equal(new Set(c.articles.map(x=>x.id)).size,337);assert.equal(new Set(c.articles.map(x=>x.doi.toLowerCase())).size,337);
});
test("all 137 tampered or replaced individual rows and changed approval fail closed",()=>{const raw=JSON.parse(d);
 for(let i=0;i<137;i++){const x=structuredClone(raw);x.rows[i].article.lead+=" changed";assert.throws(()=>admit337(b,p,JSON.stringify(x)),/Release 337 gate/)}
 for(const mutate of [x=>x.rows.pop(),x=>x.rows.push(x.rows[0]),x=>x.approval.mode="TEST",x=>x.approval.publication_date="2026-12-26",x=>x.rows[0].article.license_url="https://creativecommons.org/licenses/by/2.0/",x=>x.rows[1].article.region="unknown"]){const x=structuredClone(raw);mutate(x);assert.throws(()=>admit337(b,p,JSON.stringify(x)))}
 assert.throws(()=>admit337(b,p,Buffer.concat([d,Buffer.from(" ")])));assert.throws(()=>admit337(Buffer.concat([b,Buffer.from(" ")]),p,d));assert.throws(()=>admit337(b,Buffer.concat([p,Buffer.from(" ")]),d));
});
test("DOI search, facets, exact domestic region and held/audit exclusion",()=>{
 for(const x of c.articles){for(const q of [x.doi,x.doi.toUpperCase(),"https://doi.org/"+x.doi,encodeURIComponent(x.doi)])assert.deepEqual(e.search({keyword:q}).map(r=>r.id),[x.id]);assert.ok(!e.related(x.id).some(r=>r.r.study_id===x.study_id));for(const k of ["review","public_approval","audit","tag_evidence","original_locator","internal_audit_note"])assert.equal(Object.hasOwn(x,k),false)}
 assert.equal(e.facets.filter(f=>f.record_ids.length).length,42);assert.equal(c.index.dictionary.length,1513);assert.equal(e.search({keyword:"SFA"}).length,6);assert.equal(e.search({keyword:"呼称"}).length,206);
 assert.throws(()=>regionClass({...c.articles[200],region:"unknown"}));assert.equal(e.search({region:"what"}).length,0);
});
