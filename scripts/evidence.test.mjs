import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import {makeCatalog} from "./prepare-evidence.mjs";
import {makeEngine} from "../src/data/evidence/search.mjs";
const privatePresent=fs.existsSync(".evidence-private/articles.json");
const source=privatePresent?JSON.parse(fs.readFileSync(".evidence-private/articles.json")):null;
const index=privatePresent?JSON.parse(fs.readFileSync(".evidence-private/search.json")):null;
const publicInput=JSON.parse(fs.readFileSync("evidence-release/approved.json"));
test("public release contains only approved candidates",()=>{const c=makeCatalog(publicInput.articles,publicInput.index,publicInput.approved_ids,false,publicInput.publication_date);assert.equal(c.articles.length,publicInput.approved_ids.length);assert.ok(c.articles.every(a=>!Object.hasOwn(a,"review")));});
test("unapproved candidate cannot enter release", {skip:!privatePresent},()=>{assert.throws(()=>makeCatalog(source.articles,index,[source.articles[0].id],false,"2026-12-24"),/eligible/);});
test("private view preserves 50 records and 485 tags without audit metadata",{skip:!privatePresent},()=>{let c=makeCatalog(source.articles,index,source.articles.map(a=>a.id),true);assert.equal(c.articles.length,50);assert.equal(c.index.dictionary.length,485);assert.ok(c.articles.every(a=>!Object.hasOwn(a,"review")&&!Object.hasOwn(a,"tag_evidence")&&!Object.hasOwn(a,"internal_audit_note")));const e=makeEngine({articles:c.articles},c.index);assert.equal(e.search().length,50);assert.equal(e.search({keyword:"SFA"}).length,2);const ids=(...labels)=>labels.map(l=>e.facets.find(f=>f.label===l).id);assert.equal(e.search({tags:ids("呼称","慢性期")}).length,10);assert.equal(e.facets.filter(f=>f.record_ids.length).length,42);for(const a of c.articles)assert.ok(!e.related(a.id).some(x=>x.r.id===a.id||x.r.study_id===a.study_id));});
test("partial release excludes unrelated rows, terms, audit data",{skip:!privatePresent},()=>{const a={...source.articles[0],public_approval:true};const c=makeCatalog([a,...source.articles.slice(1)],index,[a.id],false,"2026-12-24");assert.equal(c.articles.length,1);assert.equal(c.index.records.length,1);assert.ok(c.index.dictionary.every(t=>t.record_ids.length===1&&t.record_ids[0]===a.id));assert.ok(!JSON.stringify(c).includes(source.articles[1].title_ja));assert.equal(makeEngine({articles:c.articles},c.index).search().length,1)});

test("public release includes no private audit fields",()=>{const c=makeCatalog(publicInput.articles,publicInput.index,publicInput.approved_ids,false,publicInput.publication_date);for(const a of publicInput.articles)for(const k of ["review","tag_evidence","status","internal_audit_note","study_overlap_note","checked_jst","correction_status"])assert.equal(Object.hasOwn(a,k),false);assert.ok(c.articles.every(a=>!Object.hasOwn(a,"public_approval")));});
