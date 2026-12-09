import test from "node:test";
import assert from "node:assert/strict";
import { ideas } from "../src/data/ideas.js";
import { addPublishedIdeas } from "../src/data/cloudIdeas.js";
const response = rows => async () => ({ok:true,json:async()=>rows});
const fixture = {contenido:{slug:"fixture",title:"Prueba",deck:"Texto",seoTitle:" SEO publicado ",seoDesc:" Descripción publicada ",type:"note",category:"Notas",blocks:[{kind:"text",style:"p",html:"<p>Contenido ficticio.</p>"}]},publicada_el:"2026-12-09T12:00:00Z"};
test("strict build refuses unavailable, empty or malformed public collection without mutation",async()=>{
 const before=JSON.stringify(ideas);
 for(const fetcher of [async()=>{throw Error("offline")},async()=>({ok:false}),response([]),response({error:"bad"}),response([{}]),response([fixture,fixture])]){
  await assert.rejects(addPublishedIdeas({strict:true,fetcher}),/compilación cancelada/);
  assert.equal(JSON.stringify(ideas),before);
 }
});
test("browser fallback remains nonthrowing",async()=>{assert.equal(await addPublishedIdeas({fetcher:async()=>{throw Error("offline")}}),false);});
test("strict mode accepts valid fixture and produces a note",async()=>{
 const previous=[...ideas];
 try{assert.equal(await addPublishedIdeas({strict:true,fetcher:response([fixture])}),true);assert.equal(ideas.find(x=>x.slug==="fixture").title,"Prueba");assert.equal(ideas.find(x=>x.slug==="fixture").seoTitle,"SEO publicado");assert.equal(ideas.find(x=>x.slug==="fixture").seoDesc,"Descripción publicada");}
 finally{ideas.splice(0,ideas.length,...previous);}
});
