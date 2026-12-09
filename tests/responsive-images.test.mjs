import test from "node:test";
import assert from "node:assert/strict";
import {responsiveImage, HERO_SRC, HERO_SIZES} from "../src/data/responsiveImages.js";
import {criticalResourceHints,imagePreload} from "../scripts/critical-resource-hints.mjs";
test("original src is not overridden and candidate selection preserves widths",()=>{
 const mock={a:{width:1600,height:900,variants:[{src:"/small.webp",width:800},{src:"a",width:1600}]}};
 assert.deepEqual(responsiveImage("a","100vw",mock),{srcSet:"/small.webp 800w, a 1600w",sizes:"100vw"});
 assert.deepEqual(responsiveImage("missing","100vw",mock),{});
});
test("home and Ideas have exactly one high priority image hint; other routes unchanged",()=>{
 const home=criticalResourceHints("/",[]);
 assert.equal((home.match(/as="image"/g)||[]).length,1);
 assert.match(home,/fetchpriority="high"/);
 assert.match(home,/spacegrotesk-latin\.woff2/);
 const ideas=criticalResourceHints("/ideas",[{image:"/test.jpg"},{image:"/next.jpg"}]);
 assert.match(ideas,/\/test\.jpg/);assert(!ideas.includes("/next.jpg"));
 assert.equal((ideas.match(/as="image"/g)||[]).length,1);
 assert.match(ideas,/anton-latin\.woff2/);assert.match(ideas,/syne-latin\.woff2/);
 assert.equal(criticalResourceHints("/estudio",[]),"");
});
test("hint uses matching responsive candidates or the original",()=>{
 const p=responsiveImage(HERO_SRC,HERO_SIZES);const h=imagePreload(HERO_SRC,HERO_SIZES);
 if(p.srcSet){assert(h.includes('imagesrcset="'+p.srcSet+'"'));assert(h.includes('imagesizes="'+p.sizes+'"'));}
 else assert(h.includes('href="'+HERO_SRC+'"'));
 assert.equal(imagePreload("","100vw"),"");
});
