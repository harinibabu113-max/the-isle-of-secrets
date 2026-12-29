import * as cloud from "../../landing/expedition.js";
// Only salted SHA-256 prefixes are stored. Without a server this is obscurity, not security.
const H = { 1: "5666a6046aa5b7165d476f9d", 2: "60507cedc577ea8ac25d2fdd", 3: "f08792e4512d7b3acf58c197" };
export function check(n,text){return cloud.verify(8,n,text,()=>practice(n,text))}
async function practice(n,text){
  const clean = text.trim().toUpperCase().replace(/\s+/g, " ");
  const b = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(`l8:${n}:${clean}`));
  return [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, "0")).join("").startsWith(H[n]);
}
