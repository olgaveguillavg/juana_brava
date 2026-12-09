// Critical resources are preloaded in the document head, with the same candidate set as the React image.
import { responsiveImage,HERO_SRC,HERO_SIZES,IDEA_SIZES } from "../src/data/responsiveImages.js";
const esc=s=>String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"})[c]);
export function imagePreload(src,sizes){
 if(!src)return "";
 const p=responsiveImage(src,sizes);
 return p.srcSet
  ? '<link rel="preload" as="image" imagesrcset="'+esc(p.srcSet)+'" imagesizes="'+esc(p.sizes)+'" fetchpriority="high" />'
  : '<link rel="preload" as="image" href="'+esc(src)+'" fetchpriority="high" />';
}
const font=name=>'<link rel="preload" href="/fonts/'+name+'-latin.woff2" as="font" type="font/woff2" crossorigin />';
export function criticalResourceHints(path,ideas){
 if(path==="/")return [imagePreload(HERO_SRC,HERO_SIZES),font("spacegrotesk")].join("\n    ");
 if(path==="/ideas")return [imagePreload(ideas[0]?.image,IDEA_SIZES),font("anton"),font("syne")].filter(Boolean).join("\n    ");
 return "";
}
