import { Arrow } from "../components/Arrow.jsx";
import { SiteFooter } from "../components/SiteFooter.jsx";

export function ServicePage({ page }) {
  return (
    <>
      <main id="contenido" className="jb-service-page">
        <header className="jb-service-hero wrap">
          <nav className="jb-service-breadcrumb" aria-label="Ruta de navegación">
            <a href="/">Inicio</a><span aria-hidden="true">/</span><a href="/estudio#capacidades">Servicios</a>
          </nav>
          <p className="eyebrow">Juana Brava · Estudio creativo independiente de Barcelona</p>
          <h1>{page.h1}</h1>
          <p className="jb-service-intro">{page.intro}</p>
        </header>
        <div className="jb-service-body wrap">
          <section className="jb-service-description" aria-label="Sobre el servicio">
            {page.paragraphs.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
          </section>
          <section className="jb-service-related" aria-labelledby="jb-service-related-title">
            <h2 id="jb-service-related-title">{page.relatedHeading}</h2>
            <ul>
              {page.related.map((item) => (
                <li key={item.href}>
                  <a href={item.href}>{item.title}<Arrow /></a>
                  <p>{item.text}</p>
                </li>
              ))}
            </ul>
          </section>
          <section className="jb-service-faq" aria-labelledby="jb-service-faq-title">
            <h2 id="jb-service-faq-title">Preguntas frecuentes</h2>
            {page.faqs.map((faq) => (
              <article key={faq.question}>
                <h3>{faq.question}</h3>
                <p>{faq.answer}</p>
              </article>
            ))}
          </section>
        </div>
        <section className="jb-service-cta wrap">
          <h2>{page.cta}</h2>
          <a className="all-work-link" href="/contacto">Hablemos de tu proyecto <Arrow /></a>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
