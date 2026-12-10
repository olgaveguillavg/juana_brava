// Fingerprint only public, canonical, indexable HTML produced by this site's prerender.
import {createHash} from "node:crypto";
import {planIndexNow} from "./indexnow-plan.mjs";
const origin="https://www.juanabrava.com";
const begin="<!-- jb-public-content:start -->",end="<!-- jb-public-content:end -->";
function single(html,re){
 const found=[...html.matchAll(re)];
 if(found.length!==1||!found[0][1].trim())throw new TypeError("Missing or duplicate public metadata");
 return found[0][1];
}
export function fingerprintPublicHtml(html,url){
 if(typeof html!=="string"||html.split(begin).length!==2||html.split(end).length!==2)throw new TypeError("Missing or duplicate public content markers");
 const canonical=single(html,/<link rel="canonical" href="([^"]+)"\s*\/?\s*>/g);
 if(canonical!==url)throw new TypeError("Wrong canonical URL");
 const robots=single(html,/<meta name="robots" content="([^"]+)"\s*\/?\s*>/g);
 if(/\bnoindex\b/i.test(robots)||!/(?:^|[,\s])index(?:$|[,\s])/.test(robots))throw new TypeError("Page not indexable");
 const title=single(html,/<title>([^<]+)<\/title>/g);
 const description=single(html,/<meta name="description" content="([^"]+)"\s*\/?\s*>/g);
 const start=html.indexOf(begin)+begin.length,stop=html.indexOf(end);
 if(stop<=start||!html.slice(start,stop).trim())throw new TypeError("Invalid public content");
 const markup=html.slice(start,stop).replace(/<img\b[^>]*>/gi,tag=>tag.replace(/\s+(?:srcset|sizes|loading|decoding|fetchpriority)="[^"]*"/gi,""));
 return createHash("sha256").update(JSON.stringify({canonical,title,description,markup})).digest("hex");
}
export function makeBuildSnapshot(entries){
 if(!Array.isArray(entries)||!entries.length)throw new TypeError("Missing complete output");
 const snapshot={origin,complete:true,pages:entries.map(({url,html})=>({url,hash:fingerprintPublicHtml(html,url)})).sort((a,b)=>a.url.localeCompare(b.url))};
 planIndexNow(snapshot,snapshot); // enforce allowed URLs, uniqueness and home
 return snapshot;
}
