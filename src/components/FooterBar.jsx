import { Arrow } from "./Arrow.jsx";
import { ANALYTICS_RELEASE_APPROVED, SETTINGS_EVENT } from "../lib/analytics.js";

const LINKS = [
  ["Inicio", "/"],
  ["Proyectos", "/proyectos"],
  ["Estudio", "/estudio"],
  ["Ideas", "/ideas"],
  ["Contacto", "/contacto"],
];

function currentPath() {
  if (typeof window === "undefined") return "/";
  return window.location.pathname.replace(/\/+$/, "") || "/";
}

/*
 * Barra inferior común a todas las páginas: copyright, navegación y «Volver arriba».
 * Toma el color del bloque en el que está (blanco sobre rojo u oscuro, tinta sobre blanco).
 */
export function FooterBar() {
  const path = currentPath();
  const isCurrent = (href) => (href === "/" ? path === "/" : path === href || path.startsWith(href + "/"));
  return (
    <div className="footer-bar">
      <span className="footer-bar__copy">© 2026 Juana Brava</span>
      <nav className="footer-bar__nav" aria-label="Navegación de pie de página">
        {LINKS.map(([label, href]) => (
          <a key={href} href={href} aria-current={isCurrent(href) ? "page" : undefined}>
            {label}
          </a>
        ))}
      </nav>
      {(ANALYTICS_RELEASE_APPROVED || (typeof window !== "undefined" && window.location.origin !== "https://www.juanabrava.com")) && <button type="button" className="jb-cookie-settings" onClick={() => window.dispatchEvent(new Event(SETTINGS_EVENT))}>Cookies</button>}
      <a className="footer-bar__top" href="#inicio">
        {"Volver arriba "}
        <Arrow dir="n" />
      </a>
    </div>
  );
}
