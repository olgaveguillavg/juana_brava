/*
 * Navegación de la web con direcciones normales (/estudio, /proyectos/mara…), sin #! en medio.
 * Cualquier cambio de página pasa por `go`, que actualiza la dirección y avisa a la web con el evento
 * ROUTE_EVENT (el historial del navegador, con atrás y adelante, avisa con «popstate»).
 */
export const ROUTE_EVENT = "jb:route";

const hashRouter = {
  push(href) {
    go(href);
  },
  prefetch() {},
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

// Cambia de página (o de apartado) sin recargar. `href`: "/estudio", "/estudio#equipo" o "#equipo".
export function go(href, { replace = false } = {}) {
  const url = new URL(href, location.href);
  if (replace) history.replaceState(null, "", url);
  else history.pushState(null, "", url);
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
