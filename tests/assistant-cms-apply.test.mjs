import test from 'node:test';
import {applyApprovedDraftEdit} from '../scripts/assistant-cms-apply.mjs';
async function exercise(apply){
  let assertions=0;
  const check=(v,m)=>{if(!v)throw new Error(m);assertions++};
  const prior="2026-12-09T12:00:00.000Z",next="2026-12-09T12:01:00.000Z";
  const original={id:"fixture",actualizada_el:prior,contenido:{title:"Antes",slug:"no-tocar",blocks:[{html:"<p>Ficticio</p>"}]},programada:null,programada_para:null,publicada:{title:"Publicada"}};
  const input={id:"fixture",expectedUpdatedAt:prior,changes:{title:"Después",seoDesc:"Texto de prueba"}};
  function fixture({approval=true,read=[original],result=[{id:"fixture",actualizada_el:next}],fail=false}={}){
    const calls=[];
    const deps={async request(path,options){
      calls.push({path,options});
      if(options.method==="GET")return JSON.parse(JSON.stringify(read));
      if(fail)throw Error("Fixture transport failed");
      return result;
    },async confirm(plan){check(plan.changes[0].after==="Después"&&!Object.hasOwn(plan,"proposedContent"),"confirm bounded diff");return approval;},clock:()=>Date.parse(next)};
    return {calls,deps};
  }
  let f=fixture(),r=await apply(input,f.deps);
  check(r.status==="updated"&&r.updatedAt===next,"successful result");
  const patch=f.calls.filter(c=>c.options.method==="PATCH");check(patch.length===1,"exactly one PATCH");
  const body=JSON.parse(patch[0].options.body);
  check(Object.keys(body).sort().join()==="actualizada_el,contenido,modificada_el","only draft fields");
  check(body.contenido.title==="Después"&&body.contenido.slug==="no-tocar"&&JSON.stringify(body.contenido.blocks)===JSON.stringify(original.contenido.blocks),"preserve slug and blocks");
  check(patch[0].path.includes("actualizada_el=eq.")&&patch[0].path.includes("&programada=is.null&programada_para=is.null"),"atomic preconditions");
  f=fixture({approval:false});r=await apply(input,f.deps);check(r.status==="not_approved"&&f.calls.length===1,"denied approval no PATCH");
  f=fixture({read:[]});let rejected=false;try{await apply(input,f.deps)}catch{rejected=true}check(rejected&&f.calls.length===1,"RLS/no row denied");
  f=fixture({read:[{...original,programada_para:next}]});rejected=false;try{await apply(input,f.deps)}catch{rejected=true}check(rejected&&f.calls.length===1,"scheduled row denied");
  f=fixture();rejected=false;try{await apply({...input,expectedUpdatedAt:next},f.deps)}catch{rejected=true}check(rejected&&f.calls.length===1,"stale revision denied");
  f=fixture();rejected=false;try{await apply({...input,id:"fixture&or=anything"},f.deps)}catch{rejected=true}check(rejected&&f.calls.length===0,"filter injection denied");
  f=fixture({result:[]});r=await apply(input,f.deps);check(r.status==="conflict_or_denied"&&f.calls.length===2,"empty response is conflict");
  f=fixture({fail:true});rejected=false;try{await apply(input,f.deps)}catch(e){rejected=e.message.includes("do not retry")}check(rejected&&f.calls.length===2,"ambiguous transport no retry");
  f=fixture({result:[{id:"other",actualizada_el:next}]});rejected=false;try{await apply(input,f.deps)}catch{rejected=true}check(rejected&&f.calls.length===2,"invalid response not success");
  f=fixture();r=await apply({...input,changes:{title:"Antes"}},f.deps);check(r.status==="noop"&&f.calls.length===1,"unchanged no PATCH");
  return assertions;
}
test('authenticated CMS adapter with mocked transport',async()=>{await exercise(applyApprovedDraftEdit)});
