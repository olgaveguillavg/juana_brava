// Not exposed as an endpoint. Only an authenticated editor session with RLS and a trusted confirmation mechanism may supply these dependencies.
import {planDraftEdit} from './assistant-cms-draft.mjs';
export async function applyApprovedDraftEdit(input,{request,confirm,clock=()=>Date.now()}){
  if(typeof request!=="function"||typeof confirm!=="function")throw new TypeError("Authenticated user transport and trusted approval required");
  if(!input||typeof input.id!=="string"||!/^[a-zA-Z0-9_-]{1,120}$/.test(input.id))throw new TypeError("Unsupported publication ID");
  const filter="id=eq."+encodeURIComponent(input.id);
  // RLS of publicaciones enforces the real editor permission; do not bypass it.
  const rows=await request("/rest/v1/publicaciones?"+filter+"&select=id,contenido,actualizada_el,programada,programada_para",{method:"GET"});
  if(!Array.isArray(rows)||rows.length!==1)throw new Error("Editor access or draft unavailable");
  const row=JSON.parse(JSON.stringify(rows[0])),plan=planDraftEdit(row,input);
  if(!plan.changes.length)return {status:"noop"};
  const summary={id:plan.id,expectedUpdatedAt:plan.expectedUpdatedAt,changes:plan.changes,publishedUnchanged:true,scheduledUnchanged:true};
  if(await confirm(JSON.parse(JSON.stringify(summary)))!==true)return {status:"not_approved"};
  const at=clock();
  if(!Number.isFinite(at)||at<Date.parse(row.actualizada_el))throw new Error("Invalid clock; reload");
  const timestamp=new Date(Math.max(at,Date.parse(row.actualizada_el)+1)).toISOString();
  let result;
  try{
    result=await request("/rest/v1/publicaciones?"+filter+"&actualizada_el=eq."+encodeURIComponent(plan.expectedUpdatedAt)+"&programada=is.null&programada_para=is.null&select=id,actualizada_el",{method:"PATCH",headers:{"Content-Type":"application/json",Prefer:"return=representation"},body:JSON.stringify({contenido:plan.proposedContent,modificada_el:timestamp,actualizada_el:timestamp})});
  }catch{throw new Error("Write outcome unconfirmed; reload and reconcile, do not retry automatically");}
  if(Array.isArray(result)&&result.length===0)return {status:"conflict_or_denied"};
  if(!Array.isArray(result)||result.length!==1||result[0].id!==plan.id||Date.parse(result[0].actualizada_el)!==Date.parse(timestamp))throw new Error("Unexpected write result; reload and reconcile, do not retry automatically");
  return {status:"updated",id:plan.id,updatedAt:result[0].actualizada_el,fields:plan.changes.map(c=>c.field)};
}
