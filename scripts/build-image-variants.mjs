// Build-time only: no runtime image transformations, no paid image service.
// Keep every original intact. Generate variants only when smaller than original.
import sharp from "sharp";
import {readFile,mkdir,writeFile,rm} from "node:fs/promises";
import {createHash} from "node:crypto";
import {dirname} from "node:path";
const out="public/_jb-media";
const manifestFile="src/data/imageVariants.generated.json";
const remote="https://jkksnyueshgqnjaodukj.supabase.co/storage/v1/object/public/ideas/c8e9e229-0494-4862-91bb-a9cb048f9dca";
const inputs=[
 ["/brand/hero.jpg",[960,1280,1672],93],
 ["/casos/vyrk-r01/v09.jpg",[640,960,1280,1800],91],
 ["/casos/soy-de-moto/a29.jpg",[640,960,1280,1800],91],
 ["/casos/marcen-gt/a06.jpg",[640,960,1280,1800],91],
 ["/casos/yara/hero-nueva.jpg",[640,960,1280,1800],91],
 ["/brand/logo-horizontal.png",[240,480,820],100],
 ["/ideas/68e74f8b-9745-4709-a1a4-7d254aac6410.webp",[480,800,1200],91],
 ["/ideas/8aed7ef2-38df-4a6f-ad0c-02d0072cfc05.webp",[480,800,1200],91],
 ["/brand/mara.webp",[480,800,1200],91],
 ["/brand/nacar.webp",[480,800,1200],91],
 ["/brand/umbral.webp",[480,800,1200],91],
 [remote,[480,800,1200],91],
];
async function source(src){
 if(src.startsWith("/"))return readFile("public"+src);
 if(src!==remote)throw Error("Unexpected remote image");
 const response=await fetch(src,{redirect:"error",signal:AbortSignal.timeout(12000)});
 if(!response.ok||!/^image\//i.test(response.headers.get("content-type")||""))throw Error("Public image unavailable");
 const parts=[];let total=0;
 for await(const part of response.body){total+=part.byteLength;if(total>8*1024*1024)throw Error("Public image too large");parts.push(part)}
 return Buffer.concat(parts);
}
// Compare decoded pixels at original resolution. PSNR is a technical
// guardrail, not a substitute for human comparison on the final screen.
async function fullResolutionCandidate(input,initialQuality){
 const baseline=await sharp(input).toColourspace("srgb").removeAlpha().raw().toBuffer();
 for(const quality of [...new Set([initialQuality,90,88,86].filter(q=>q<=initialQuality))]){
  const buffer=await sharp(input).keepIccProfile().webp({quality,effort:5}).toBuffer();
  if(buffer.length>input.length*0.90)continue;
  const decoded=await sharp(buffer).toColourspace("srgb").removeAlpha().raw().toBuffer();
  if(decoded.length!==baseline.length)continue;
  let sum=0;for(let i=0;i<baseline.length;i++){const d=baseline[i]-decoded[i];sum+=d*d}
  const mse=sum/baseline.length;
  const psnr=mse===0?100:10*Math.log10(255*255/mse);
  if(psnr>=40)return {buffer,quality,psnr:Math.round(psnr*100)/100};
 }
 return null;
}
await rm(out,{recursive:true,force:true});await mkdir(out,{recursive:true});
const manifest={};const report=[];
for(const [src,widths,quality] of inputs){
 try{
  const input=await source(src);
  const meta=await sharp(input,{limitInputPixels:40000000}).metadata();
  // No animated files, no EXIF rotated originals: preserve framing.
  if(!meta.width||!meta.height||(meta.pages||1)>1||(meta.orientation&&meta.orientation!==1)||!["jpeg","png","webp"].includes(meta.format))throw Error("Unsupported static image");
  const hash=createHash("sha256").update(input).digest("hex").slice(0,16);
  const variants=[];
  for(const w of [...new Set([...widths.map(n=>Math.min(n,meta.width)),meta.width])].sort((a,b)=>a-b)){
   let buffer,validation;
   if(w===meta.width&&!meta.hasAlpha&&!src.includes("logo-horizontal")){
    const candidate=await fullResolutionCandidate(input,quality);
    if(!candidate)continue; // keep the original at full resolution
    buffer=candidate.buffer;validation={quality:candidate.quality,psnr:candidate.psnr};
   }else{
    buffer=await sharp(input,{limitInputPixels:40000000})
      .resize({width:w,withoutEnlargement:true})
      .keepIccProfile()
      .webp(src.includes("logo-horizontal")?{lossless:true,effort:5}:{quality,effort:5})
      .toBuffer();
   }
   if(buffer.length>=input.length)continue;
   const check=await sharp(buffer).metadata();
   if(check.width!==w||Math.abs(check.height-meta.height*w/meta.width)>1||Boolean(check.hasAlpha)!==Boolean(meta.hasAlpha))continue;
   const path="/_jb-media/"+hash+"-"+w+".webp";
   await writeFile("public"+path,buffer);
   variants.push({src:path,width:w,bytes:buffer.length,...(validation||{})});
  }
  if(!variants.some(v=>v.width===meta.width))variants.push({src,width:meta.width,bytes:input.length});
  if(variants.some(v=>v.src!==src))manifest[src]={width:meta.width,height:meta.height,variants};
  report.push({src,originalBytes:input.length,width:meta.width,height:meta.height,variants});
 }catch(error){
  // Optional optimizations fail closed to the original URL; no broken references.
  report.push({src,skipped:true,reason:String(error.message).slice(0,120)});
 }
}
await mkdir(dirname(manifestFile),{recursive:true});
await writeFile(manifestFile,JSON.stringify(manifest,null,2)+"\n");
await writeFile(out+"/report.json",JSON.stringify(report,null,2)+"\n");
console.log("JB image variants:",Object.keys(manifest).length,"of",inputs.length,"sources optimized");
