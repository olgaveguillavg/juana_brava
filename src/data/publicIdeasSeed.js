// Seed React from the exact published notes used to produce this HTML.
// The build snapshot contains only converted public notes, never draft rows.
import { ideas } from "./ideas.js";
const slugPattern=/^[a-z0-9-]+$/;
function validated(notes) {
  if (!Array.isArray(notes)) throw new TypeError("Invalid public ideas snapshot");
  const slugs=notes.map(n=>n?.slug);
  if(slugs.some(s=>typeof s!=="string"||!slugPattern.test(s))||new Set(slugs).size!==slugs.length||
     notes.some(n=>typeof n.title!=="string"||!Array.isArray(n.body)))throw new TypeError("Invalid public idea");
  // Build conversion produces plain text blocks. Never inject rich HTML from this seed.
  return notes.map(n=>({...n,body:n.body.map(b=>{
    if(!b||typeof b!=="object"||Array.isArray(b))throw new TypeError("Invalid public block");
    const {html,...plain}=b;
    return plain;
  })}));
}
export function serializePublicIdeas(notes) {
  return JSON.stringify(validated(notes)).replace(/</g,"\\u003c").replace(/\u2028/g,"\\u2028").replace(/\u2029/g,"\\u2029");
}
export function seedPublicIdeas(serialized) {
  try {
    if(typeof serialized!=="string"||!serialized)return false;
    const notes=validated(JSON.parse(serialized));
    ideas.splice(0,ideas.length,...notes);
    return true;
  }catch{return false;}
}
