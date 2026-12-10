import test from "node:test";
import assert from "node:assert/strict";
import {fingerprintPublicHtml,makeBuildSnapshot} from "../scripts/indexnow-snapshot.mjs";
import {planIndexNow} from "../scripts/indexnow-plan.mjs";
const origin="https://www.juanabrava.com";
const make=(path="/",text="Contenido ficticio",bundle="bundle-a")=>({url:origin+path,html:`<html><head><title>Fixture</title><meta name="description" content="Descripción" /><link rel="canonical" href="${origin+path}" /><meta name="robots" content="index, follow" /><script src="/${bundle}.js"></script></head><body><!-- jb-public-content:start --><main>${text}</main><!-- jb-public-content:end --><nav>Mapa</nav></body></html>`});
test("same public content ignores bundle name and outer nav changes",()=>{
 const a=make(),b=make("/","Contenido ficticio","bundle-b");b.html=b.html.replace("Mapa","Otro mapa");
 assert.equal(fingerprintPublicHtml(a.html,a.url),fingerprintPublicHtml(b.html,b.url));
});
test("changed public content or title changes fingerprint",()=>{
 const a=make(),b=make("/","Otro texto");assert.notEqual(fingerprintPublicHtml(a.html,a.url),fingerprintPublicHtml(b.html,b.url));
 assert.notEqual(fingerprintPublicHtml(a.html,a.url),fingerprintPublicHtml(a.html.replace("<title>Fixture","<title>Otro"),a.url));
});
test("produces sorted public manifest and computes eligible change candidates",()=>{
 const a=makeBuildSnapshot([make("/ideas/fixture"),make()]);
 const b=makeBuildSnapshot([make(),make("/ideas/fixture","Updated")]);
 assert.deepEqual(planIndexNow(a,b).changed,[origin+"/ideas/fixture"]);
 assert(a.pages.every(p=>Object.keys(p).sort().join()==="hash,url"));
});
test("rejects missing markers, wrong canonical, nonindexable content and private routes",()=>{
 const a=make();for(const html of [a.html.replace("<!-- jb-public-content:start -->",""),a.html.replace("index, follow","noindex, follow"),a.html.replace('href="'+origin+'/','href="https://other.invalid/')])assert.throws(()=>fingerprintPublicHtml(html,a.url));
 assert.throws(()=>makeBuildSnapshot([make("/cms.html"),make()]));assert.throws(()=>makeBuildSnapshot([make("/ideas/fixture")]));assert.throws(()=>makeBuildSnapshot([make(),make()]));
});

test("responsive variants and priority hints do not trigger a content change",()=>{const a=make(),b=make();a.html=a.html.replace("</main>",'<img src="/original.jpg" alt="Foto" loading="lazy"/></main>');b.html=b.html.replace("</main>",'<img src="/original.jpg" alt="Foto" srcSet="/sm.webp 640w" sizes="100vw" fetchPriority="high"/></main>');assert.equal(fingerprintPublicHtml(a.html,a.url),fingerprintPublicHtml(b.html,b.url));assert.notEqual(fingerprintPublicHtml(a.html,a.url),fingerprintPublicHtml(b.html.replace('alt="Foto"','alt="Otra foto"'),b.url));});
