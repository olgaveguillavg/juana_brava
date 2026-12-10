import test from "node:test";
import assert from "node:assert/strict";
import { ideas } from "../src/data/ideas.js";
import { serializePublicIdeas,seedPublicIdeas } from "../src/data/publicIdeasSeed.js";
import { addPublishedIdeas } from "../src/data/cloudIdeas.js";
const note={slug:"fixture",title:"Prueba </script><script>no</script>",body:[{type:"p",text:"Texto",html:"<script>no</script>"}],iso:"2026-12-09"};
test("seed is JSON, escapes script termination, and does not inject rich HTML",()=>{
 const old=[...ideas];try {
  const serialized=serializePublicIdeas([note]);
  assert(!serialized.includes("<"));assert(seedPublicIdeas(serialized));assert.equal(ideas[0].title,note.title);assert(!Object.hasOwn(ideas[0].body[0],"html"));
 }finally{ideas.splice(0,ideas.length,...old)}
});
test("invalid or duplicate seed leaves existing notes alone",()=>{
 const old=[...ideas];try {const before=JSON.stringify(ideas);
 assert.equal(seedPublicIdeas("not json"),false);assert.equal(seedPublicIdeas(JSON.stringify([note,note])),false);
 assert.equal(JSON.stringify(ideas),before);
 }finally{ideas.splice(0,ideas.length,...old)}
});
test("failed refresh preserves deployed public snapshot; successful empty refresh clears it",async()=>{
 const old=[...ideas];try {
  seedPublicIdeas(serializePublicIdeas([note]));
  await addPublishedIdeas({replacePublished:true,fetcher:async()=>{throw Error("offline")}});
  assert.equal(ideas[0].slug,"fixture");
  await addPublishedIdeas({replacePublished:true,fetcher:async()=>({ok:true,json:async()=>[{}]})});
  assert.equal(ideas[0].slug,"fixture");
  await addPublishedIdeas({replacePublished:true,fetcher:async()=>({ok:true,json:async()=>[]})});
  assert.equal(ideas.length,0);
 }finally{ideas.splice(0,ideas.length,...old)}
});
test("successful refresh drops withdrawn notes and uses current public version",async()=>{
 const old=[...ideas];try{
  seedPublicIdeas(serializePublicIdeas([note]));
  const row={contenido:{slug:"another",title:"Publicada",deck:"Texto",type:"note",category:"Notas",blocks:[{kind:"text",style:"p",html:"<p>Texto</p>"}]},publicada_el:"2026-12-09T12:00:00Z"};
  await addPublishedIdeas({replacePublished:true,fetcher:async()=>({ok:true,json:async()=>[row]})});
  assert.deepEqual(ideas.map(n=>n.slug),["another"]);
 }finally{ideas.splice(0,ideas.length,...old)}
});
