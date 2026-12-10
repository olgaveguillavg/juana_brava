// Pure planning only: no HTTP, credentials, timers, database or deployment writes.
const origin = "https://www.juanabrava.com";
const allowed = /^(\/|\/(?:proyectos|estudio|ideas|contacto)|\/(?:ideas|proyectos)\/[a-z0-9-]+|\/servicios\/(?:branding|diseno-web|produccion-creativa-ia))$/;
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

/** Verify candidate changes using observations from a trusted release checker.
 * Pure dry-run: does not fetch, send, persist, or grant authorization.
 * Caller must independently verify production deployment and observations.
 */
export function verifyIndexNowPlan(previous,current,release,observations) {
  const planned=planIndexNow(previous,current);
  if (!release || release.target !== "production" || release.state !== "READY" ||
      release.origin !== origin || release.live !== true ||
      typeof release.id !== "string" || !/^dpl_[a-zA-Z0-9]+$/.test(release.id)) {
    throw new TypeError("Expected verified live production release");
  }
  if (!Array.isArray(observations)) throw new TypeError("Expected observed URLs");
  const seen=new Map();
  for(const item of observations) {
    if (!item || !planned.urlList.includes(item.url) || seen.has(item.url) ||
        item.deploymentId!==release.id) throw new TypeError("Unexpected or stale observation");
    seen.set(item.url,item);
  }
  const currentHashes=new Map(current.pages.map(p=>[p.url,p.hash]));
  const blocked=[];
  for(const url of [...planned.added,...planned.changed]) {
    const o=seen.get(url);
    if(!o || o.status!==200 || o.canonical!==url || o.indexable!==true ||
       o.hash!==currentHashes.get(url)) blocked.push({url,reason:"Public content not verified"});
  }
  for(const url of planned.removed) {
    const o=seen.get(url);
    // Redirects require separate human review; don't guess whether a removal is intentional.
    if(!o || ![404,410].includes(o.status) || o.finalUrl!==url) blocked.push({url,reason:"Removal not verified"});
  }
  return {mode:"dry-run",releaseId:release.id,ready:blocked.length===0,
    eligibleUrls:blocked.length===0?planned.urlList:[],blocked};
}
