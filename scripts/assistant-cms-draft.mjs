// Pure draft proposal; never performs database or network writes.
export function planDraftEdit(row,request){
  if(!row||!request||typeof row.id!=="string"||row.id!==request.id||!row.contenido||typeof row.contenido!=="object"||Array.isArray(row.contenido))throw new TypeError("Invalid draft target");
  if(typeof row.actualizada_el!=="string"||!Number.isFinite(Date.parse(row.actualizada_el))||row.actualizada_el!==request.expectedUpdatedAt)throw new RangeError("Stale draft: reload before proposing");
  if(row.programada!=null||row.programada_para!=null)throw new RangeError("Scheduled publication: review manually");
  if(!request.changes||typeof request.changes!=="object"||Array.isArray(request.changes))throw new TypeError("Expected text changes");
  const limits={title:220,deck:2000,seoTitle:220,seoDesc:500,geoSummary:4000};
  const entries=Object.entries(request.changes);
  if(!entries.length||entries.length>Object.keys(limits).length)throw new TypeError("Empty or invalid change list");
  const changes=[];
  for(const [field,value] of entries){
    if(!Object.hasOwn(limits,field)||typeof value!=="string"||value.length>limits[field]||/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/.test(value)||/[<>]/.test(value)||(field==="title"&&!value.trim()))throw new TypeError("Unsupported text field");
    if(row.contenido[field]!==value)changes.push({field,before:row.contenido[field]??"",after:value});
  }
  return {mode:"dry-run",id:row.id,expectedUpdatedAt:row.actualizada_el,changes,
    proposedContent:{...row.contenido,...Object.fromEntries(changes.map(c=>[c.field,c.after]))},publishedUnchanged:true,scheduledUnchanged:true};
}
