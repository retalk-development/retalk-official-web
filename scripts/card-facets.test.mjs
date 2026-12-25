import test from "node:test";import assert from "node:assert/strict";import fs from "node:fs";
import {admit337} from "./release-337.mjs";import {makeCatalog} from "./prepare-evidence.mjs";
import {makeEngine} from "../src/data/evidence/search.mjs";import {selectCardFacets} from "../src/data/evidence/card-facets.mjs";
const a=admit337(...["approved.json","release-200.json","release-337.json"].map(p=>fs.readFileSync("evidence-release/"+p)));
const c=makeCatalog(a.articles,a.index,a.approved_ids,false,a.publication_date,null,a.dates);
const e=makeEngine({articles:c.articles},c.index);
test("all single selected facets appear first on every matching card",()=>{
 for(const f of e.facets){const found=e.search({tags:[f.id]});assert.equal(found.length,f.record_ids.length);for(const r of found){const tags=selectCardFacets(e.facets,r.id,[f.id]);assert.equal(tags[0].id,f.id);assert.ok(tags.every(t=>t.record_ids.includes(r.id)));assert.equal(new Set(tags.map(t=>t.id)).size,tags.length);}}
});
test("user report: digital training 18 results, every card visibly shows digital training",()=>{
 const f=e.facets.find(f=>f.label==="デジタル訓練");const found=e.search({tags:[f.id]});assert.equal(found.length,18);assert.ok(found.some(r=>r.id==="STE-E053"));
 for(const r of found)assert.equal(selectCardFacets(e.facets,r.id,[f.id])[0].label,"デジタル訓練");
});
test("selected matching facets are never omitted; OR within axis, AND across axes preserved",()=>{
 for(const f of e.facets)for(const g of e.facets){const selected=[f.id,g.id];const found=e.search({tags:selected});for(const r of found){const tags=selectCardFacets(e.facets,r.id,selected),active=[...new Set(selected)].filter(id=>e.facetMap.get(id).record_ids.includes(r.id));assert.deepEqual(tags.slice(0,active.length).map(t=>t.id),active);assert.ok(tags.every(t=>t.record_ids.includes(r.id)));}}
 const r=e.rows.find(x=>e.facets.filter(f=>f.record_ids.includes(x.id)).length>4);assert.ok(r);const all=e.facets.filter(f=>f.record_ids.includes(r.id)).map(f=>f.id);assert.deepEqual(selectCardFacets(e.facets,r.id,all).map(f=>f.id),all);
});
test("unfiltered cards retain existing maximum four discovery chips and article data/index unchanged",()=>{
 for(const r of e.rows){const t=selectCardFacets(e.facets,r.id);assert.ok(t.length<=4&&t.every(x=>x.section!=="病期"&&x.record_ids.includes(r.id)))}
 assert.equal(e.rows.length,337);assert.equal(e.search({keyword:"SFA"}).length,6);assert.equal(e.search({keyword:"呼称"}).length,206);
});
