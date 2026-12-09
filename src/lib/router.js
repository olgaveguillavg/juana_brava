/*
 * Navegación de la web con direcciones normales (/estudio, /proyectos/mara…), sin #! en medio.
 * Cualquier cambio de página pasa por `go`, que actualiza la dirección y avisa a la web con el evento
 * ROUTE_EVENT (el historial del navegador, con atrás y adelante, avisa con «popstate»).
 */
import { needsFichas,fichasReady,loadFichas } from "../casos/registry.js";
import {createNavigationGate} from "./navigationGate.js";
export const ROUTE_EVENT = "jb:route";
const assetGate=createNavigationGate({requires:needsFichas,ready:fichasReady,load:loadFichas});
if(typeof window!=="undefined")window.addEventListener("popstate",assetGate.cancel);

const hashRouter = {
  push(href) {
    go(href);
  },
  prefetch(href) { if(needsFichas(parseRoute(new URL(href,location.href)).path))return loadFichas().catch(()=>{}); },
};

export function useRouter() {
  return hashRouter;
}

export function notFound() {
  throw new Error("404");
}

// Direcciones de proyectos anteriores: llevan a los que ocupan su lugar.
const MOVED = {
  "/proyectos/sobremesa": "/proyectos/vyrk-r01",
  "/proyectos/umbral": "/proyectos/soy-de-moto",
  "/proyectos/bruma": "/proyectos/marcen-gt",
  "/proyectos/fuga": "/proyectos/segundo-telon",
};

// Ruta de la página actual, sin barra final: "/", "/estudio", "/proyectos/mara"…
export function currentPath() {
  return location.pathname.replace(/\/+$/, "") || "/";
}

// Ruta y sección (id del apartado al que se desplaza) de una dirección. Acepta un objeto con la forma de
// `window.location` o una cadena (ruta, o ruta con #apartado).
export function parseRoute(loc = window.location) {
  const url = typeof loc === "string" ? new URL(loc, "https://juanabrava.com") : loc;
  const path = url.pathname.replace(/\/+$/, "") || "/";
  const legacy = new URLSearchParams(url.search).get("section") || "";
  const section = url.hash ? decodeURIComponent(url.hash.slice(1)) : legacy;
  return {
    path: path === "/thinking" ? "/ideas" : (MOVED[path] ?? path),
    section,
  };
}

/*
 * Posición de cada página del historial. Al volver (atrás del navegador, o un enlace a la página de la que
 * venías) la web se queda exactamente donde estabas, en lugar de subir arriba del todo. Cada entrada del
 * historial lleva una clave (`jbKey`) y la página de la que se vino (`from`); las posiciones se guardan en
 * la sesión del navegador.
 */
const SCROLL_STORE = "jb-scroll";
let seq = Date.now();
let activeKey = null;
const scrollMemory = (() => {
  try {
    return JSON.parse(sessionStorage.getItem(SCROLL_STORE)) || {};
  } catch {
    return {};
  }
})();

function entryKey() {
  const state = history.state;
  if (state?.jbKey) return state.jbKey;
  const jbKey = String(++seq);
  history.replaceState({ ...(state || {}), jbKey }, "", location.href);
  return jbKey;
}

// Guarda la posición de la página que está en pantalla.
export function rememberScroll() {
  if (!activeKey) return;
  scrollMemory[activeKey] = Math.round(window.scrollY);
  try {
    sessionStorage.setItem(SCROLL_STORE, JSON.stringify(scrollMemory));
  } catch {}
}

// La entrada del historial que se muestra ahora pasa a ser la activa.
export function activateEntry() {
  activeKey = entryKey();
}

// Posición guardada de la entrada actual del historial (null si no se ha visitado antes).
export function rememberedScroll() {
  const key = history.state?.jbKey;
  return key && Object.prototype.hasOwnProperty.call(scrollMemory, key) ? scrollMemory[key] : null;
}

// Cambia de página (o de apartado) sin recargar. `href`: "/estudio", "/estudio#equipo" o "#equipo".
// Si el destino es la página de la que se vino, se vuelve atrás en el historial: así recupera su posición.
export function go(href, { replace = false } = {}) {
  const url = new URL(href, location.href);
  return assetGate.run(parseRoute(url).path,()=>commitNavigation(url,replace),()=>{
    // Native navigation keeps the prerendered fallback accessible if a chunk fails.
    if(replace)location.replace(url.href);else location.assign(url.href);
  });
}
function commitNavigation(url,replace) {
  const here = location.pathname + location.search;
  const target = url.pathname + url.search;
  if (!replace && !url.hash && target !== here && history.state?.from === target) {
    rememberScroll();
    history.back();
    return;
  }
  if (replace) {
    history.replaceState({ jbKey: history.state?.jbKey ?? String(++seq), from: history.state?.from }, "", url);
  } else {
    rememberScroll();
    history.pushState({ jbKey: String(++seq), from: here }, "", url);
  }
  activeKey = history.state.jbKey;
  window.dispatchEvent(new Event(ROUTE_EVENT));
}

// Avisa cuando cambia la página: con `go`, con atrás o adelante del navegador. Devuelve cómo dejar de escuchar.
export function onRouteChange(handler) {
  window.addEventListener("popstate", handler);
  window.addEventListener(ROUTE_EVENT, handler);
  return () => {
    window.removeEventListener("popstate", handler);
    window.removeEventListener(ROUTE_EVENT, handler);
  };
}
