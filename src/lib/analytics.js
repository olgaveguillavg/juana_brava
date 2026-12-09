// GA4: basic consent mode, no tag or network request before explicit acceptance.
// Preview deployments never send production measurements.
export const MEASUREMENT_ID = "G-ZKFPJB1YKG";
// Legal identity and privacy review pending: deliberate release lock.
export const ANALYTICS_RELEASE_APPROVED = false;
export const CONTACT_FORM_RELEASE_APPROVED = false;
export const CONSENT_KEY = "jb.analytics.consent.v1";
export const SETTINGS_EVENT = "jb:cookie-settings";
const MAX_AGE = 180 * 24 * 60 * 60 * 1000;
const production = w => w.location.origin === "https://www.juanabrava.com";
export function readConsent(w, now = Date.now()) {
  try {
    const value = JSON.parse(w.localStorage.getItem(CONSENT_KEY));
    return value && (value.choice === "accepted" || value.choice === "rejected") &&
      Number.isFinite(value.at) && value.at <= now && now - value.at < MAX_AGE
      ? value.choice : null;
  } catch { return null; }
}
export function saveConsent(w, choice, now = Date.now()) {
  if (choice !== "accepted" && choice !== "rejected") return false;
  try {
    w.localStorage.setItem(CONSENT_KEY, JSON.stringify({ choice, at: now }));
    return readConsent(w, now) === choice;
  } catch { return false; }
}
export function safePage(path) {
  return typeof path === "string" &&
    /^(\/|\/(?:proyectos|ideas|estudio|contacto)|\/(?:ideas|proyectos)\/[a-z0-9-]+)$/.test(path)
    ? path : null;
}
export function createAnalytics(w, doc, { releaseApproved = ANALYTICS_RELEASE_APPROVED } = {}) {
  let started = false, previous = null;
  const disabled = "ga-disable-" + MEASUREMENT_ID;
  w[disabled] = true;
  const allowed = () => releaseApproved === true && production(w) && readConsent(w) === "accepted";
  function start() {
    if (!allowed()) return false;
    if (started) return !w[disabled];
    w[disabled] = false;
    w.dataLayer = w.dataLayer || [];
    w.gtag = function () { w.dataLayer.push(arguments); };
    w.gtag("consent", "default", { analytics_storage: "denied", ad_storage: "denied", ad_user_data: "denied", ad_personalization: "denied" });
    w.gtag("consent", "update", { analytics_storage: "granted" });
    w.gtag("js", new Date());
    w.gtag("config", MEASUREMENT_ID, { send_page_view: false, allow_google_signals: false, allow_ad_personalization_signals: false, cookie_expires: 15552000, cookie_update: false });
    const script = doc.createElement("script");
    script.async = true;
    script.src = "https://www.googletagmanager.com/gtag/js?id=" + MEASUREMENT_ID;
    script.dataset.jbAnalytics = "true";
    doc.head.appendChild(script);
    started = true;
    return true;
  }
  function page(path) {
    const clean = safePage(path);
    if (!clean || !allowed() || !start() || previous === clean) return false;
    let referrer = "";
    try { referrer = previous ? w.location.origin + previous : new URL(doc.referrer).origin; } catch {}
    w.gtag("event", "page_view", { page_location: w.location.origin + clean, page_title: doc.title, page_referrer: referrer });
    previous = clean;
    return true;
  }
  function lead() {
    if (!allowed() || !start()) return false;
    // Never pass name, email, subject, free text, form data or URL query parameters.
    w.gtag("event", "generate_lead", { page_location: w.location.origin + "/contacto", method: "contact_form" });
    return true;
  }
  function revoke() {
    w[disabled] = true;
    // Prevent further tag execution via reload; do not send a new event on refusal.
    for (const entry of (doc.cookie || "").split(";")) {
      const name = entry.trim().split("=")[0];
      if (!/^_ga(?:_|$)/.test(name)) continue;
      for (const domain of ["", "; domain=juanabrava.com", "; domain=www.juanabrava.com"]) {
        doc.cookie = name + "=; Max-Age=0; path=/" + domain + "; Secure; SameSite=Lax";
      }
    }
    return started;
  }
  return { page, lead, revoke };
}
let instance;
function current() {
  if (typeof window === "undefined") return null;
  return instance || (instance = createAnalytics(window, document));
}
export function trackPage(path) { try { return current()?.page(path) || false; } catch { return false; } }
export function trackLead() { try { return current()?.lead() || false; } catch { return false; } }
export function stopAnalytics() { try { return current()?.revoke() || false; } catch { return false; } }
