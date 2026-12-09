import { createRoot } from "react-dom/client";
import { App } from "./App.jsx";
import { seedPublicIdeas } from "./data/publicIdeasSeed.js";
import { JBEditorialOpening } from "./lib/editorialOpening.js";
import { go, parseRoute } from "./lib/router.js";
import {needsFichas,loadFichas} from "./casos/registry.js";
import "./styles/site.css";

// Direcciones antiguas con #! (por ejemplo juanabrava.com/#!/proyectos/mara) pasan a su dirección normal.
if (location.hash.startsWith("#!")) {
  const [path, query = ""] = location.hash.slice(2).split("?");
  const section = new URLSearchParams(query).get("section");
  history.replaceState(null, "", (path || "/") + (section ? "#" + section : ""));
}

// Use the public content already shipped with this page before React mounts.
const seed = document.getElementById("jb-public-ideas");
if (seed) { seedPublicIdeas(seed.textContent); seed.remove(); }
function mountApp() {
const appRoot = document.getElementById("app");
// El texto estático del HTML (para lectores sin JavaScript) se retira antes de montar la web.
appRoot.replaceChildren();

// Transiciones de proyecto (van primero): si ya han gestionado un clic, no se hace nada más.
JBEditorialOpening();

"scrollRestoration" in history && (history.scrollRestoration = "manual");

// Enlaces de la web: se resuelven aquí, sin recargar la página. Va al final de la cadena de clics para
// respetar a quien ya haya gestionado el suyo (transiciones, ficha de proyecto).
window.addEventListener(
  "click",
  (t) => {
    if (t.defaultPrevented || t.button !== 0 || t.ctrlKey || t.metaKey || t.shiftKey || t.altKey) return;
    const a = t.composedPath().find((node) => node instanceof HTMLAnchorElement);
    // Los enlaces dentro de una ficha (shadow root) los resuelve la propia ficha.
    if (!a || a.getRootNode() !== document || a.download || (a.target && a.target !== "_self")) return;
    const url = new URL(a.href, location.href);
    if (url.origin !== location.origin || /\.[a-z0-9]+$/i.test(url.pathname) || url.pathname.startsWith("/cms")) return;
    t.preventDefault();
    const same = url.pathname === location.pathname && url.search === location.search;
    if (same && url.hash === location.hash) {
      // Ya estamos aquí: al inicio de la página o al apartado.
      const target = url.hash ? document.getElementById(decodeURIComponent(url.hash.slice(1))) : null;
      if (target) target.scrollIntoView({ block: "start", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth" });
      else window.scrollTo({ top: 0, behavior: "instant" });
      return;
    }
    go(url.pathname + url.search + url.hash);
  },
  false,
);

// Prefetch only on intent; do not download all case layouts at startup.
const prefetchCase=event=>{
 const link=event.target?.closest?.("a[href]");
 if(!link||link.download||link.target&&link.target!=="_self")return;
 const url=new URL(link.href,location.href);
 if(url.origin===location.origin&&needsFichas(parseRoute(url).path))loadFichas().catch(()=>{});
};
window.addEventListener("pointerover",prefetchCase,{passive:true});
window.addEventListener("pointerdown",prefetchCase,{passive:true});
window.addEventListener("focusin",prefetchCase);
createRoot(appRoot).render(<App />);
}
if(needsFichas(parseRoute().path)){
 loadFichas().then(mountApp).catch(()=>document.documentElement.classList.remove("js"));
}else mountApp();
