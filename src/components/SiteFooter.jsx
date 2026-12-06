import { Arrow } from "./Arrow.jsx";
import { FooterBar } from "./FooterBar.jsx";
import { useRef, useState } from "react";
import { services } from "../data/projects.js";

/*
 * Pie común. Con `signature` (solo en la portada), el logo horizontal de Juana Brava se pone a todo el
 * ancho al final del bloque rojo, como firma; el logo pequeño de la izquierda se quita para no repetirlo.
 * En el resto de páginas el pie mantiene la altura de los demás bloques de cierre.
 */
export function SiteFooter({ signature = false }) {
  let t = useRef(null),
    [e, a] = useState(false);
  function l(n) {
    n.preventDefault();
    let i = new FormData(n.currentTarget),
      u = String(i.get("name") ?? "").trim(),
      c = String(i.get("message") ?? "").trim();
    if (!u || !c) return;
    let o = ["JUANA BRAVA / BRIEFING", "Nombre o marca", u, "Tipo de proyecto", String(i.get("service")), "La idea", c]
        .join(`

`),
      f = URL.createObjectURL(
        new Blob([o], {
          type: "text/plain;charset=utf-8",
        }),
      ),
      p = document.createElement("a");
    (p.href = f),
      (p.download = "Juana-Brava-briefing.txt"),
      p.click(),
      setTimeout(() => URL.revokeObjectURL(f), 1e3),
      a(true);
  }
  return (
    <>
      <footer className={"footer" + (signature ? " footer--signature" : "")} id="contacto">
        <div className="wrap">
          <div className="footer-main">
            {!signature && (
              <a className="footer-brand" href="/" aria-label="Juana Brava, inicio">
                <img src="/brand/logo-integrado.png" alt="Juana Brava" width="560" height="711" loading="lazy" />
              </a>
            )}
            <div className="footer-contact">
              <h2>
                ¿Una idea que nadie se atreve a hacer?
                <br />
                Hagámosla.
              </h2>
              <a className="footer-mail" href="mailto:hola@juanabrava.com">hola@juanabrava.com</a>
              <a className="outline-link" href="/contacto">
                {"Cuéntanos tu proyecto "}
                <Arrow />
              </a>
            </div>
          </div>
          {signature && (
            <a className="footer-signature reveal" href="/" aria-label="Juana Brava, inicio">
              <img src="/brand/logo-horizontal.png" alt="Juana Brava, agencia creativa" width="820" height="379" loading="lazy" />
            </a>
          )}
          <FooterBar />
        </div>
      </footer>
      <dialog
        ref={t}
        className="brief-dialog"
        aria-labelledby="brief-title"
        onClick={(n) => {
          n.target === n.currentTarget && t.current?.close();
        }}
      >
        <div className="dialog-bar">
          <span>JUANA BRAVA / BRIEFING</span>
          <button
            className="close-dialog"
            type="button"
            aria-label="Cerrar briefing"
            onClick={() => t.current?.close()}
          >
            ×
          </button>
        </div>
        <div className="brief-inner">
          <h2 id="brief-title">Empecemos por tu idea.</h2>
          <p>
            Prepara un resumen para descargar y compartir con nosotras. Este formulario no lo envía automáticamente.
          </p>
          <form onSubmit={l}>
            <label htmlFor="brief-name">Tu nombre o marca</label>
            <input id="brief-name" name="name" required maxLength={100} autoComplete="organization" />
            <label htmlFor="brief-service">¿Qué tienes en mente?</label>
            <select id="brief-service" name="service" required defaultValue="">
              <option value="" disabled>
                Selecciona una opción
              </option>
              {services.map((n) => (
                <option key={n.name}>{n.name}</option>
              ))}
              <option>Un proyecto que combina varias cosas</option>
            </select>
            <label htmlFor="brief-message">Cuéntanos un poco más</label>
            <textarea
              id="brief-message"
              name="message"
              rows={5}
              required
              maxLength={3e3}
              placeholder="Qué quieres hacer y qué te gustaría conseguir…"
            />
            <p style={{fontSize:"0.85rem",lineHeight:1.5}}>El archivo se crea en tu dispositivo. Si decides compartirlo con nosotras, trataremos tus datos para atender tu proyecto. Consulta la <a href="/legal/privacidad.html" style={{textDecoration:"underline"}}>política de privacidad</a>.</p>
            <button className="solid-link" type="submit">
              {"Descargar briefing "}
              <Arrow dir="s" />
            </button>
            <p className="brief-status" role="status">
              {e ? "Briefing preparado. Puedes compartir el archivo con nosotras." : ""}
            </p>
          </form>
        </div>
      </dialog>
    </>
  );
}
