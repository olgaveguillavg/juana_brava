import test from "node:test";
import assert from "node:assert/strict";
import {createFichaRegistry,needsFichas} from "../src/casos/registry.js";
import {projects} from "../src/data/projects.js";
import {createNavigationGate} from "../src/lib/navigationGate.js";
const layouts=Object.fromEntries(projects.filter(p=>p.ficha).map(p=>[p.slug,{Content:"fixture"}]));
test("registry starts empty, deduplicates concurrent loads, and populates once",async()=>{
 let calls=0;const r=createFichaRegistry(async()=>{calls++;return {fichas:layouts}});
 assert(!r.isReady());assert.deepEqual(r.fichas,{});
 await Promise.all([r.load(),r.load()]);assert(r.isReady());assert.equal(calls,1);assert.deepEqual(r.fichas,layouts);
 await r.load();assert.equal(calls,1);
});
test("registry refuses incomplete layouts and can retry",async()=>{
 let calls=0;const r=createFichaRegistry(async()=>({fichas:++calls===1?{}:layouts}));
 await assert.rejects(r.load());assert(!r.isReady());await r.load();assert(r.isReady());
});
test("public project routes alone require layouts",()=>{
 assert(needsFichas("/proyectos/soy-de-moto"));assert(!needsFichas("/"));assert(!needsFichas("/ideas"));assert(!needsFichas("/proyectos"));assert(!needsFichas("/proyectos/fixture"));
});
test("cold navigation waits for assets, warm and noncase navigation stay synchronous",async()=>{
 let ready=false,resolve,calls=[];
 const g=createNavigationGate({requires:p=>p==="case",ready:()=>ready,load:()=>new Promise(r=>{resolve=()=>{ready=true;r()}})});
 g.run("home",()=>calls.push("home"),()=>calls.push("fallback"));assert.deepEqual(calls,["home"]);
 const p=g.run("case",()=>calls.push("case"),()=>calls.push("fallback"));await Promise.resolve();assert.deepEqual(calls,["home"]);resolve();await p;assert.deepEqual(calls,["home","case"]);
 g.run("case",()=>calls.push("warm"),()=>calls.push("fallback"));assert.deepEqual(calls,["home","case","warm"]);
});
test("new navigation and browser back cancel an old pending navigation",async()=>{
 for(const cancel of ["new","back"]){
  let resolve,calls=[];const g=createNavigationGate({requires:p=>p==="case",ready:()=>false,load:()=>new Promise(r=>{resolve=r})});
  const p=g.run("case",()=>calls.push("stale"),()=>calls.push("fallback"));await Promise.resolve();
  if(cancel==="new")g.run("home",()=>calls.push("home"),()=>{});else g.cancel();
  resolve();await p;assert.deepEqual(calls,cancel==="new"?["home"]:[]);
 }
});
test("failed active load uses native fallback; stale failure does not navigate",async()=>{
 for(const stale of [false,true]){
  let reject,calls=[];const g=createNavigationGate({requires:()=>true,ready:()=>false,load:()=>new Promise((r,j)=>{reject=j})});
  const p=g.run("case",()=>calls.push("commit"),()=>calls.push("fallback"));await Promise.resolve();if(stale)g.cancel();reject(Error("offline"));await p;assert.deepEqual(calls,stale?[]:["fallback"]);
 }
});
