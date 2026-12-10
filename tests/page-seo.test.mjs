import test from "node:test";
import assert from "node:assert/strict";
import {PAGES,articleMetadata,projectMetadata} from "../src/data/pageSeo.js";
import {PAGES as buildPages} from "../scripts/seo-data.mjs";
test("prerender and client share the exact same eight page definitions",()=>{
 assert.strictEqual(buildPages,PAGES);assert.equal(PAGES.length,8);
 assert.equal(new Set(PAGES.map(x=>x.title)).size,8);
 assert.equal(new Set(PAGES.map(x=>x.description)).size,8);
 assert(PAGES.every(x=>x.title.length<=75&&x.description.length<=170&&x.description.length>0));
});
test("published article SEO fields override display title and excerpt with safe fallbacks",()=>{
 assert.deepEqual(articleMetadata({title:"Fixture.",excerpt:"Resumen",seoTitle:"  SEO publicado  ",seoDesc:" Descripción publicada "}),{title:"SEO publicado",description:"Descripción publicada"});
 assert.deepEqual(articleMetadata({title:"Fixture.",excerpt:"Resumen",seoTitle:" ",seoDesc:null}),{title:"Fixture — Juana Brava",description:"Resumen"});
});
test("project metadata retains honest classification",()=>{
 const p={name:"Fixture",lead:"Un concepto.",sector:"Moda",discipline:"Branding / Diseño web"};
 assert.equal(projectMetadata(p,"Concepto").title,"Fixture — Juana Brava");
 assert.match(projectMetadata(p,"Concepto").description,/Branding, Diseño web. Concepto de Juana Brava/);
});
