import test from "node:test";
import assert from "node:assert/strict";
import { createAnalytics, saveConsent, readConsent, safePage, CONSENT_KEY } from "../src/lib/analytics.js";
function fixture(origin="https://www.juanabrava.com", releaseApproved=true) {
  const store=new Map(), scripts=[];
  const w={location:{origin},localStorage:{getItem:k=>store.get(k)??null,setItem:(k,v)=>store.set(k,v)}};
  const d={title:"Prueba",referrer:"https://example.com/private?email=test",cookie:"",createElement:()=>({dataset:{}}),head:{appendChild:s=>scripts.push(s)}};
  return {w,d,scripts,store,a:createAnalytics(w,d,{releaseApproved})};
}
test("no tag, event or network injection before consent or after rejection",()=>{
 const {w,a,scripts}=fixture();
 assert.equal(a.page("/"),false); assert.equal(a.lead(),false); assert.equal(scripts.length,0);
 saveConsent(w,"rejected"); assert.equal(a.page("/"),false); assert.equal(scripts.length,0);
});
test("preview never sends production analytics",()=>{
 const {w,a,scripts}=fixture("https://preview.vercel.app"); saveConsent(w,"accepted");
 assert.equal(a.page("/"),false);assert.equal(a.lead(),false);assert.equal(scripts.length,0);
});
test("consented pages dedupe SPA route and remove query/referrer details",()=>{
 const {w,a,scripts}=fixture();saveConsent(w,"accepted");
 assert.equal(a.page("/"),true);assert.equal(a.page("/"),false);assert.equal(a.page("/contacto"),true);
 assert.equal(scripts.length,1);const events=w.dataLayer.map(x=>Array.from(x)).filter(x=>x[0]==="event");
 assert.equal(events.length,2);assert.equal(events[0][2].page_referrer,"https://example.com");
 assert.equal(safePage("/contacto?email=test"),null);
 assert.equal(a.lead(),true);assert.equal(w.dataLayer.at(-1)[1],"generate_lead");
 saveConsent(w,"rejected");assert.equal(a.revoke(),true);assert.equal(a.lead(),false);
});
test("consent expires and invalid stored data fails closed",()=>{
 const {w,store}=fixture();const now=Date.now();saveConsent(w,"accepted",now);
 assert.equal(readConsent(w,now+181*86400000),null);store.set(CONSENT_KEY,"invalid");assert.equal(readConsent(w),null);
});

test("legal release lock blocks analytics even with accepted consent",()=>{
 const {w,a,scripts}=fixture("https://www.juanabrava.com",false);saveConsent(w,"accepted");
 assert.equal(a.page("/"),false);assert.equal(a.lead(),false);assert.equal(scripts.length,0);
});
