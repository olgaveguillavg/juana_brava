import { Arrow } from "../components/Arrow.jsx";
import { FooterBar } from "../components/FooterBar.jsx";
import { useState } from "react";
import { SlideText } from "../components/SlideText.jsx";

/*
 * Envío directo con Web3Forms (gratis, 250 mensajes al mes): cada mensaje llega a hola@juanabrava.com.
 * Pega aquí la clave de acceso que envía web3forms.com al crearla con ese correo. Es pública por diseño
 * (solo sirve para enviar a ese correo). Mientras esté vacía, el formulario abre la aplicación de correo.
 */
const WEB3FORMS_KEY = "026126fa-1e8e-465c-a824-1128bd6de782";

const JB_CONTACT_DETAILS = {
  email: "hola@juanabrava.com",
  // El formulario abre el correo del usuario con el mensaje ya escrito, dirigido aquí.
  newBusinessEmail: "hola@juanabrava.com",
  phones: ["635 706 837", "696 859 131"],
  socials: [
    {
      label: "Instagram",
      url: "https://www.instagram.com/agenciajuanabrava/",
    },
    {
      label: "LinkedIn",
      url: "https://www.linkedin.com/company/juana-brava/home/?viewAsMember=true",
    },
  ],
};

export function JBContactPage() {
  const [message, setMessage] = useState("");
  const [sending, setSending] = useState(false);
  async function submit(ev) {
    ev.preventDefault();
    const form = ev.currentTarget;
    const data = new FormData(form),
      name = String(data.get("name") || "").trim(),
      email = String(data.get("email") || "").trim(),
      topic = String(data.get("subject") || "").trim(),
      description = String(data.get("description") || "").trim();
    if (!name || !email || !description) {
      setMessage("Completa tu nombre, correo y mensaje.");
      return;
    }
    const subject = "Nuevo proyecto para Juana Brava — " + (topic || name);
    const body = [
      "JUANA BRAVA / NUEVA CONSULTA",
      "",
      "Nombre: " + name,
      "Email: " + email,
      "Asunto: " + (topic || "Proyecto sin especificar"),
      "",
      "Mensaje:",
      description,
    ].join("\n");
    // Trampa para bots: un campo invisible que las personas no rellenan.
    if (data.get("botcheck")) return;
    if (WEB3FORMS_KEY) {
      setSending(true);
      setMessage("");
      try {
        const res = await fetch("https://api.web3forms.com/submit", {
          method: "POST",
          headers: { Accept: "application/json", "Content-Type": "application/json" },
          body: JSON.stringify({
            access_key: WEB3FORMS_KEY,
            subject,
            from_name: "Web de Juana Brava",
            replyto: email,
            Nombre: name,
            Email: email,
            Asunto: topic || "Proyecto sin especificar",
            Mensaje: description,
            botcheck: false,
          }),
        });
        const result = await res.json().catch(() => ({}));
        if (!res.ok || !result.success) throw new Error(String(res.status));
        form.reset();
        setMessage("¡Gracias! Hemos recibido tu mensaje y te responderemos pronto.");
      } catch {
        setMessage("No se ha podido enviar. Escríbenos a " + JB_CONTACT_DETAILS.email + " y te respondemos enseguida.");
      } finally {
        setSending(false);
      }
      return;
    }
    if (JB_CONTACT_DETAILS.newBusinessEmail) {
      window.location.href =
        "mailto:" +
        JB_CONTACT_DETAILS.newBusinessEmail +
        "?subject=" +
        encodeURIComponent(subject) +
        "&body=" +
        encodeURIComponent(body);
      setMessage("Se ha preparado tu mensaje en la aplicación de correo. Revísalo y envíalo desde allí.");
    } else {
      const blob = new Blob([subject + "\n\n" + body], {
          type: "text/plain;charset=utf-8",
        }),
        url = URL.createObjectURL(blob),
        link = document.createElement("a");
      link.href = url;
      link.download = "Juana-Brava-Consulta.txt";
      document.body.appendChild(link);
      link.click();
      link.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      setMessage(
        "Hemos preparado tu mensaje en un archivo de texto. El envío directo estará disponible cuando se configure el correo receptor.",
      );
    }
  }
  function detail(label, values, type) {
    const list = [].concat(values).filter(Boolean);
    return (
      <div className="jbce-detail">
        <span className="jbce-detail-label">{label}</span>
        {list.length ? (
          list.map((value) => (
            <a key={value} className={type === "email" ? "jbce-email" : undefined} href={type === "email" ? "mailto:" + value : "tel:" + value.replace(/[^+\d]/g, "")}>
              {type === "email" ? value.replace(/([@.])/g, "$1​") : value}
            </a>
          ))
        ) : (
          <span className="jbce-detail-pending">
            {type === "email" ? "Correo pendiente de configurar" : "Teléfono pendiente de configurar"}
          </span>
        )}
      </div>
    );
  }
  return (
    <>
      <main id="contenido" className="jbce-page">
        <div className="jbce-sheet">
          <div className="jbce-intro">
            <div>
              <h1>
                <SlideText>Trabajemos juntos.</SlideText>
              </h1>
            </div>
            <p>
              ¿Tienes una idea, una marca que necesita evolucionar o un proyecto por empezar? Nos encantará escucharte.
            </p>
          </div>
          <section className="jbce-columns" aria-label="Formulario y vías de contacto">
            <div className="jbce-form-column">
              <form className="jbce-form" onSubmit={submit}>
                {/* Invisible para las personas: si un bot lo marca, el mensaje no se envía. */}
                <input type="checkbox" name="botcheck" tabIndex={-1} autoComplete="off" aria-hidden="true" style={{ display: "none" }} />
                <div className="jbce-form-row">
                  <label>
                    <span>Nombre *</span>
                    <input
                      name="name"
                      autoComplete="name"
                      type="text"
                      placeholder="Tu nombre"
                      maxLength={100}
                      required
                    />
                  </label>
                  <label>
                    <span>Email *</span>
                    <input
                      name="email"
                      autoComplete="email"
                      type="email"
                      placeholder="tu@email.com"
                      maxLength={254}
                      required
                    />
                  </label>
                </div>
                <label>
                  <span>Asunto</span>
                  <input name="subject" type="text" placeholder="¿Qué tienes en mente?" maxLength={150} />
                </label>
                <label>
                  <span>Mensaje *</span>
                  <textarea
                    name="description"
                    rows={4}
                    placeholder="Cuéntanos un poco sobre tu idea…"
                    maxLength={5000}
                    required
                  />
                </label>
                <div className="jbce-form-send">
                  <p>
                    {WEB3FORMS_KEY
                      ? "* Campos obligatorios."
                      : JB_CONTACT_DETAILS.newBusinessEmail
                      ? "* Campos obligatorios. Se abrirá tu correo con el mensaje listo para enviar."
                      : "* Campos obligatorios. El envío directo estará disponible al configurar nuestro correo de contacto."}
                  </p>
                  <p className="jbce-privacy">
                    <strong>Privacidad:</strong> Juana Brava usará los datos que nos envíes solo para responder a tu consulta. El formulario funciona a través de Web3Forms, que nos hace llegar tu mensaje por correo. Puedes pedirnos ver, corregir o borrar tus datos escribiendo a{" "}
                    <a href={"mailto:" + JB_CONTACT_DETAILS.email}>{JB_CONTACT_DETAILS.email}</a>. Más información en la <a href="/legal/privacidad.html">política de privacidad</a>.
                  </p>
                  <button type="submit" disabled={sending} aria-busy={sending}>
                    {sending ? "Enviando…" : "Enviar formulario"}
                  </button>
                </div>
                {message ? (
                  <p className="jbce-status" role="status">
                    {message}
                  </p>
                ) : null}
              </form>
            </div>
            <aside className="jbce-aside">
              <figure className="jbce-aside-photo">
                <img
                  src="/brand/contacto-telefono.jpg"
                  alt="Chica con gafas rojas hablando por un teléfono azul de los setenta"
                  loading="eager"
                />
              </figure>
              <div className="jbce-aside-details">
                {detail("Correo", JB_CONTACT_DETAILS.email, "email")}
                {detail("Teléfono", JB_CONTACT_DETAILS.phones, "tel")}
                <div className="jbce-detail jbce-social">
                  <span className="jbce-detail-label">Social</span>
                  <div className="jbce-social-links">
                    {JB_CONTACT_DETAILS.socials.map((s) =>
                      s.url ? (
                        <a key={s.label} href={s.url} target="_blank" rel="noopener noreferrer">
                          {s.label}
                        </a>
                      ) : (
                        <span key={s.label} className="jbce-social-pending">
                          {s.label}
                        </span>
                      ),
                    )}
                  </div>
                </div>
              </div>
            </aside>
          </section>
          <section className="jbce-visual-end" aria-label="Universo visual de Juana Brava">
            <div className="jbce-panorama">
              <img
                src="/brand/hero.jpg"
                alt="Imagen editorial de Juana Brava con estilismo rojo y cielo azul"
                loading="lazy"
              />
            </div>
          </section>
          <footer className="jbce-footer">
            <a href="/" className="jbce-footer-logo" aria-label="Juana Brava, volver al inicio">
              <img src="/brand/logo-horizontal.png" alt="Juana Brava" loading="lazy" />
            </a>
            <FooterBar />
          </footer>
        </div>
      </main>
    </>
  );
}
