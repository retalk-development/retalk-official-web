import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import {admit500} from "./release-500.mjs";
import {makeCatalog} from "./prepare-evidence.mjs";
import {addGuides} from "./guide-600.mjs";
import {makeEngine} from "../src/data/evidence/search.mjs";
const [b,p,d,n,g]=["approved","release-200","release-337","release-500","guide-600"].map(x=>fs.readFileSync("evidence-release/"+x+".json"));
const a=admit500(b,p,d,n),base=makeCatalog(a.articles,a.index,a.approved_ids,false,a.publication_date,null,a.dates);
const c=addGuides(base,g),e=makeEngine(c,c.searchIndex);
test("1100 unique, exactly 500 research and 600 bibliography-only guides",()=>{
 assert.equal(c.articles.length,500);assert.equal(c.guides.length,600);assert.deepEqual(c.articles,base.articles);assert.deepEqual(c.index,base.index);
 assert.equal(e.search().length,1100);assert.equal(e.search({type:"research"}).length,500);assert.equal(e.search({type:"guide"}).length,600);
 assert.equal(e.search({region:"jp"}).length,654);assert.equal(e.search({region:"intl"}).length,446);
 assert.equal(e.search({type:"guide",region:"intl"}).length,0);assert.equal(e.search({type:"guide",design:"RCT"}).length,0);
 for(const x of c.guides){assert.equal(x.type,"guide");assert.equal(x.domestic,true);assert.match(x.doi,/^10\.\d{4,9}\//);for(const k of ["abstract","lead","summary","results","clinical","source","url","score","design","discussion","audit"])assert.equal(Object.hasOwn(x,k),false)}
 assert.equal(new Set([...c.articles,...c.guides].map(x=>x.doi.toLowerCase())).size,1100);
});
test("complete DOI lookup and original titles, guide cannot be a related research article",()=>{
 for(const x of [...c.articles,...c.guides])for(const q of [x.doi,x.doi.toUpperCase(),"https://doi.org/"+x.doi,encodeURIComponent(x.doi)])assert.deepEqual(e.search({keyword:q}).map(r=>r.id),[x.id]);
 assert.ok(e.search({type:"guide",keyword:"呼称"}).length>0);
 assert.ok(e.search({type:"guide",keyword:"SFA"}).some(r=>r.id==="JP-GUIDE-001"));
 for(const x of c.articles)assert.ok(e.related(x.id).every(v=>v.r.type!=="guide"));
});
test("guide approval pin rejects mutations",()=>{
 for(const f of [x=>x.pop(),x=>x[0].title+=" modified",x=>x[0].summary="abstract",x=>x[0].doi=x[1].doi]){const raw=JSON.parse(g);f(raw);assert.throws(()=>addGuides(base,JSON.stringify(raw)),/Guide 600 gate/)}
});
