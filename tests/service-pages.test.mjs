import test from "node:test";
import assert from "node:assert/strict";
import {servicePages,findService} from "../src/data/servicePages.js";
import {projects} from "../src/data/projects.js";
import {PAGES} from "../src/data/pageSeo.js";
import {planIndexNow} from "../scripts/indexnow-plan.mjs";
const origin="https://www.juanabrava.com";
test("three distinct service pages have actual public examples and metadata",()=>{
 assert.equal(servicePages.length,3);assert.equal(new Set(servicePages.map(s=>s.path)).size,3);
 for(const s of servicePages){assert.equal(findService(s.path),s);assert(PAGES.some(p=>p.path===s.path));assert(s.projects.every(slug=>projects.some(p=>p.slug===slug)));assert.equal(s.sections.length,3);assert.equal(s.faq.length,3);}
});
test("only explicit service paths are eligible for IndexNow, not arbitrary services",()=>{
 const a={origin,complete:true,pages:[{url:origin+"/",hash:"a".repeat(64)}]};
 const b={...a,pages:[...a.pages,...servicePages.map(s=>({url:origin+s.path,hash:"b".repeat(64)}))]};
 assert.equal(planIndexNow(a,b).added.length,3);assert.throws(()=>planIndexNow(a,{...a,pages:[...a.pages,{url:origin+"/servicios/privado",hash:"b".repeat(64)}]}));
});
