import * as cloud from "../../landing/expedition.js";
// Answer checking is kept apart from the puzzle content. Only SHA-256 prefixes are stored.
const CHECK = { 1: "cd1d2dfa79f6830fff34e1b1", 2: "3f5d268126bc072373d45bbc", 3: "9ce9bf69f2d440bed32738e7" };
export function validate(stage,text){ return cloud.verify(7,stage,text,()=>practice(stage,text)) }
async function practice(stage,text){
  const clean = text.toUpperCase().replace(/[^A-Z0-9]/g, "");
  const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(`l7:${stage}:${clean}`));
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, "0")).join("").startsWith(CHECK[stage]);
}
