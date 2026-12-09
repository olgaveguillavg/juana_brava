// Pure planning only: no HTTP, credentials, timers, database or deployment writes.
const origin = "https://www.juanabrava.com";
const allowed = /^(\/|\/(?:proyectos|estudio|ideas|contacto)|\/(?:ideas|proyectos)\/[a-z0-9-]+)$/;
function validate(snapshot) {
  if (!snapshot || snapshot.complete !== true || snapshot.origin !== origin || !Array.isArray(snapshot.pages)) throw new TypeError("Expected complete verified production snapshot");
  const map = new Map();
  for (const page of snapshot.pages) {
    if (!page || typeof page.url !== "string" || typeof page.hash !== "string" || !/^[a-f0-9]{64}$/.test(page.hash)) throw new TypeError("Invalid page fingerprint");
    const u = new URL(page.url);
    if (u.origin !== origin || page.url !== origin + u.pathname || !allowed.test(u.pathname) || map.has(page.url)) throw new TypeError("Noncanonical, private or duplicate URL");
    map.set(page.url,page.hash);
  }
  if (!map.has(origin + "/")) throw new TypeError("Missing public home");
  return map;
}
export function planIndexNow(previous,current) {
  const before=validate(previous),after=validate(current);
  const added=[],changed=[],removed=[];
  for(const [url,hash] of after) {
    if(!before.has(url)) added.push(url);
    else if(before.get(url)!==hash) changed.push(url);
  }
  for(const url of before.keys()) if(!after.has(url)) removed.push(url);
  return {mode:"dry-run",added:added.sort(),changed:changed.sort(),removed:removed.sort(),urlList:[...added,...changed,...removed].sort()};
}
