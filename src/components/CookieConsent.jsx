import { useEffect, useState } from "react";
import { ANALYTICS_RELEASE_APPROVED, CONSENT_KEY, SETTINGS_EVENT, readConsent, saveConsent, stopAnalytics, trackPage } from "../lib/analytics.js";

export function CookieConsent({ path }) {
  const [open, setOpen] = useState(false);
  const [choice, setChoice] = useState(null);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    // Show the unapproved design only in preview; never solicit consent on the live site while locked.
    if (!ANALYTICS_RELEASE_APPROVED && window.location.origin === "https://www.juanabrava.com") return;
    const current = readConsent(window);
    setChoice(current);
    setOpen(current === null);
    const show = () => { setChoice(readConsent(window)); setOpen(true); };
    const sync = e => {
      if (e.key !== CONSENT_KEY && e.key !== null) return;
      if (readConsent(window) !== "accepted") {
        const reload = stopAnalytics();
        if (reload) { window.location.reload(); return; }
      }
      show();
    };
    const timer = window.setInterval(() => {
      if (readConsent(window) === null && stopAnalytics()) window.location.reload();
    }, 60000);
    window.addEventListener(SETTINGS_EVENT, show);
    window.addEventListener("storage", sync);
    return () => {
      window.clearInterval(timer);
      window.removeEventListener(SETTINGS_EVENT, show);
      window.removeEventListener("storage", sync);
    };
  }, []);
  function choose(next) {
    const saved = saveConsent(window, next);
    setFailed(!saved);
    if (next === "rejected" || !saved) {
      const reload = stopAnalytics();
      if (reload && saved) { window.location.reload(); return; }
    }
    if (!saved) return;
    setChoice(next);
    setOpen(false);
    if (next === "accepted") trackPage(path);
  }
  if (!open) return null;
  return (
    <section className="jb-cookie-notice" aria-label="Preferencias de cookies" role="region">
      {!ANALYTICS_RELEASE_APPROVED && <p className="jb-cookie-preview">Vista previa · La analítica está desactivada.</p>}
      <h2>Tenemos buen gusto. También en cookies.</h2>
      <p>Lo nuestro son las ideas, pero también nos gusta saber cómo funcionan. Utilizamos tecnologías necesarias para que la web funcione y, solo si nos das permiso, cookies analíticas de Google para mejorarla. No usamos esta medición para publicidad personalizada.</p>
      <details>
        <summary>Política de cookies (borrador) y configurar preferencias</summary>
        <p>Información provisional: titular o titulares legales pendientes de confirmar. Contacto: hola@juanabrava.com. La medición es opcional: Google Analytics 4, de Google, utiliza cookies _ga y _ga_* para distinguir visitas y sesiones. Esta integración limita su duración a 180 días y guarda tu elección durante ese periodo. Puedes cambiarla en «Cookies», al pie de página, en cualquier momento. Rechazar no limita la navegación ni el formulario. Los datos pueden ser tratados por Google fuera del EEE. Consulta <a href="https://policies.google.com/privacy?hl=es" target="_blank" rel="noopener noreferrer">la política de privacidad de Google</a>. Antes de publicar, completar y enlazar la política de cookies y de privacidad con los datos legales definitivos.</p>
        <p>Preferencia actual: {choice === "accepted" ? "analítica aceptada" : choice === "rejected" ? "analítica rechazada" : "sin decidir"}.</p>
      </details>
      <div className="jb-cookie-actions">
        <button type="button" onClick={() => choose("rejected")}>Rechazar cookies</button>
        <button type="button" onClick={() => choose("accepted")}>Aceptar cookies</button>
      </div>
      {failed && <p role="status">No hemos podido guardar tu elección. La medición permanece desactivada.</p>}
    </section>
  );
}
