import { Arrow } from "../components/Arrow.jsx";
import { SiteFooter } from "../components/SiteFooter.jsx";
import { SlideText } from "../components/SlideText.jsx";
import { projects, projectTypeLabel } from "../data/projects.js";
import { responsiveImage } from "../data/responsiveImages.js";
import { servicePages } from "../data/servicePages.js";
import "./service-page.css";

export function ServicePage({service}) {
 const examples=service.projects.map(slug=>projects.find(p=>p.slug===slug)).filter(Boolean);
 return <>
  <main id="contenido" className="jb-service-page">
   <header className="wrap jb-service-hero">
    <a className="jb-service-back" href="/estudio#capacidades"><Arrow dir="w"/> Volver al estudio</a>
    <p className="jb-service-kicker">Servicios / {service.name}</p>
    <h1><SlideText>{service.name}</SlideText></h1>
    <p className="jb-service-intro">{service.headline}</p>
    <p className="jb-service-summary">{service.intro}</p>
   </header>
   <section className="jb-service-method wrap" aria-labelledby="como-trabajamos">
    <h2 id="como-trabajamos" className="reveal">Cómo trabajamos.</h2>
    <p className="jb-service-summary reveal">{service.detail}</p>
    <div className="jb-service-steps">
     {service.sections.map(([title,description])=><article key={title} className="reveal"><h3>{title}</h3><p>{description}</p></article>)}
    </div>
   </section>
   <section className="wrap jb-service-work" aria-labelledby="trabajos">
    <h2 id="trabajos" className="reveal">Ideas que toman forma.</h2>
    <div className="jb-service-cases">
     {examples.map(p=><a key={p.slug} href={"/proyectos/"+p.slug} className="jb-service-case">
      <figure><img src={p.image} {...responsiveImage(p.image,"(max-width: 760px) 100vw, 45vw")} alt={p.alt} loading="lazy" decoding="async"/></figure>
      <span className="jb-service-kicker">{projectTypeLabel(p)}</span>
      <h3>{p.name} <Arrow/></h3>
      <p>{p.discipline}</p>
     </a>)}
    </div>
   </section>
   <section className="wrap jb-service-faq" aria-labelledby="preguntas">
    <h2 id="preguntas">Preguntas que suelen surgir.</h2>
    {service.faq.map(([q,a])=><details key={q}><summary>{q}</summary><p>{a}</p></details>)}
   </section>
   <section className="wrap jb-service-next">
    <h2>{service.cta}</h2>
    <a className="all-work-link" href="/contacto">Cuéntanos tu proyecto <Arrow/></a>
    <nav aria-label="Otros servicios" className="jb-service-related">{servicePages.filter(x=>x.path!==service.path).map(x=><a key={x.path} href={x.path}>{x.name} <Arrow/></a>)}</nav>
   </section>
  </main>
  <SiteFooter/>
 </>;
}
