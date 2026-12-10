import test from "node:test";
import assert from "node:assert/strict";
import {planIndexNow,verifyIndexNowPlan} from "../scripts/indexnow-plan.mjs";
const origin="https://www.juanabrava.com";
const page=(path,n="a")=>({url:origin+path,hash:n.repeat(64)});
const snapshot=(...pages)=>({origin,complete:true,pages:[page("/"),...pages]});
test("no change means no URLs",()=>{const a=snapshot(page("/ideas/a"));assert.deepEqual(planIndexNow(a,a).urlList,[])});
test("new, changed and removed only",()=>{const a=snapshot(page("/ideas/old"),page("/ideas/edit"),page("/ideas/same"));const b=snapshot(page("/ideas/new"),page("/ideas/edit","b"),page("/ideas/same"));const p=planIndexNow(a,b);assert.deepEqual(p.added,[origin+"/ideas/new"]);assert.deepEqual(p.changed,[origin+"/ideas/edit"]);assert.deepEqual(p.removed,[origin+"/ideas/old"]);assert.equal(p.urlList.length,3)});
test("fails closed on incomplete snapshots",()=>{assert.throws(()=>planIndexNow({...snapshot(),complete:false},snapshot()));assert.throws(()=>planIndexNow(snapshot(),{origin,complete:true,pages:[]}))});
test("rejects foreign, private, query, duplicate and malformed entries",()=>{for(const bad of [{url:"https://preview.vercel.app/ideas/a",hash:"a".repeat(64)},page("/cms.html"),page("/ideas/a?draft=1"),page("/"),{url:origin+"/ideas/a",hash:"not-a-hash"}])assert.throws(()=>planIndexNow(snapshot(),snapshot(bad)))});

const release={id:"dpl_fixture123",target:"production",state:"READY",origin,live:true};
const observed=(url,hash)=>({url,deploymentId:release.id,status:200,canonical:url,indexable:true,hash});
test("verifies change and removal against same live release, without sending",()=>{
 const a=snapshot(page("/ideas/old")),b=snapshot(page("/ideas/new","b"));
 const p=verifyIndexNowPlan(a,b,release,[observed(origin+"/ideas/new","b".repeat(64)),{url:origin+"/ideas/old",deploymentId:release.id,status:404,finalUrl:origin+"/ideas/old"}]);
 assert.equal(p.ready,true);assert.equal(p.mode,"dry-run");assert.equal(p.eligibleUrls.length,2);
});
test("blocks entire batch when content is stale, non-indexable or missing",()=>{
 const a=snapshot(),b=snapshot(page("/ideas/new","b"));
 for(const observations of [[],[observed(origin+"/ideas/new","a".repeat(64))],[{...observed(origin+"/ideas/new","b".repeat(64)),indexable:false}]]){
 const p=verifyIndexNowPlan(a,b,release,observations);assert.equal(p.ready,false);assert.deepEqual(p.eligibleUrls,[]);
 }
});
test("rejects preview, nonlive and stale release observations",()=>{
 const a=snapshot(),b=snapshot(page("/ideas/new"));
 for(const rel of [{...release,target:"preview"},{...release,live:false},{...release,state:"BUILDING"}]) assert.throws(()=>verifyIndexNowPlan(a,b,rel,[]));
 assert.throws(()=>verifyIndexNowPlan(a,b,release,[{...observed(origin+"/ideas/new","a".repeat(64)),deploymentId:"dpl_old"}]));
});
test("redirects or successful responses do not prove removal",()=>{
 const a=snapshot(page("/ideas/old")),b=snapshot();
 for(const status of [200,301,302,503]){
 const p=verifyIndexNowPlan(a,b,release,[{url:origin+"/ideas/old",deploymentId:release.id,status,finalUrl:origin+"/ideas/old"}]);
 assert.equal(p.ready,false);assert.deepEqual(p.eligibleUrls,[]);
 }
});
