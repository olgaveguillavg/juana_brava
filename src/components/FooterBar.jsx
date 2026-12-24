import { Arrow } from "./Arrow.jsx";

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
        <span className="footer-bar__social" style={{ display: "inline-flex", alignItems: "center", gap: 2 }}>
          <a href="https://www.instagram.com/agenciajuanabrava/" target="_blank" rel="noopener noreferrer" aria-label="Instagram de Juana Brava (abre en otra pestaña)" title="Instagram" style={{ minWidth: 44, justifyContent: "center" }}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
              <rect x="3" y="3" width="18" height="18" rx="5" />
              <circle cx="12" cy="12" r="4" />
              <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
            </svg>
          </a>
          <a href="https://www.linkedin.com/company/juana-brava/" target="_blank" rel="noopener noreferrer" aria-label="LinkedIn de Juana Brava (abre en otra pestaña)" title="LinkedIn" style={{ minWidth: 44, justifyContent: "center" }}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" focusable="false">
              <path d="M20.5 2h-17A1.5 1.5 0 0 0 2 3.5v17A1.5 1.5 0 0 0 3.5 22h17a1.5 1.5 0 0 0 1.5-1.5v-17A1.5 1.5 0 0 0 20.5 2ZM8 19H5V9h3ZM6.5 7.7a1.7 1.7 0 1 1 0-3.4 1.7 1.7 0 0 1 0 3.4ZM19 19h-3v-5.3c0-1.5-.6-2.1-1.6-2.1-1.1 0-1.9.8-1.9 2.2V19h-3V9h2.9v1.4A3.5 3.5 0 0 1 15.5 9c2.4 0 3.5 1.6 3.5 4Z" />
            </svg>
          </a>
        </span>
      </nav>
      <nav className="footer-bar__nav" aria-label="Información legal">
        <a href="/legal/aviso-legal.html">Aviso legal</a>
        <a href="/legal/privacidad.html">Privacidad</a>
        <a href="/legal/cookies.html">Cookies</a>
      </nav>
      <a className="footer-bar__top" href="#inicio">
        {"Volver arriba "}
        <Arrow dir="n" />
      </a>
    </div>
  );
}
