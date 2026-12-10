import { Arrow } from "./components/Arrow.jsx";
import { fichas } from "./casos/index.js";
import { Ficha } from "./components/Ficha.jsx";
import { CaseDecisions, CaseReturn, CaseStory, NextCase } from "./components/CaseSections.jsx";
import { Fragment, useEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { PortfolioTransitions } from "./components/PortfolioTransitions.jsx";
import { RevealMotion } from "./components/RevealMotion.jsx";
import { SiteFooter } from "./components/SiteFooter.jsx";
import { SiteHeader } from "./components/SiteHeader.jsx";
import { findIdea, ideas } from "./data/ideas.js";
import { projects, projectTypeLabel } from "./data/projects.js";
import { PAGES, articleMetadata, projectMetadata } from "./data/pageSeo.js";
import { activateEntry, onRouteChange, parseRoute, rememberScroll, rememberedScroll } from "./lib/router.js";
import { startSmoothScroll } from "./lib/smoothScroll.js";
import { CasePage } from "./pages/CasePage.jsx";
import { JBContactPage } from "./pages/ContactPage.jsx";
import { HomePage } from "./pages/HomePage.jsx";
import { ProjectsPage } from "./pages/ProjectsPage.jsx";
import { JBStudioPage } from "./pages/StudioPage.jsx";
import { ServicePage } from "./pages/ServicePage.jsx";
import { findService } from "./data/servicePages.js";
import { NotePage } from "./pages/NotePage.jsx";
import { JBThinkingPage } from "./pages/ThinkingPage.jsx";

const PAGE_METADATA = new Map(PAGES.map(page => [page.path, page]));

// La cabecera es única y permanente: cambia de color y de enlace activo, pero nunca se vuelve a montar
// ni se anima al cambiar de página (como en basicagency.com).
function headerFor(path) {
  if (path === "/") return { tone: "light", active: "home" };
  if (path === "/estudio" || path.startsWith("/servicios/")) return { tone: "dark", active: "studio" };
  if (path === "/ideas") return { tone: "light", active: "thinking" };
  if (path.startsWith("/ideas/")) return { tone: "light", active: "thinking" };
  if (path === "/contacto") return { tone: "dark", active: "contact" };
  if (path === "/proyectos" || path.startsWith("/proyectos/")) return { tone: "dark", active: "projects" };
  return { tone: "dark", active: "" };
}

// Vuelve a una posición guardada. Se repite un instante después por si la página aún estaba creciendo.
function restoreScroll(y) {
  const apply = () => {
    const lenis = window.__jbLenis;
    lenis?.resize();
    lenis?.scrollTo(y, { immediate: true, force: true });
    window.scrollTo({ top: y, behavior: "instant" });
  };
  apply();
  requestAnimationFrame(() => Math.abs(window.scrollY - y) > 2 && apply());
  setTimeout(() => window.scrollY < y - 2 && apply(), 350);
}

function scrollToRoute(route, animated) {
  const target = route.section ? document.getElementById(route.section) : null;
  const lenis = window.__jbLenis;
  if (target) {
    // Con Lenis activo, el scroll nativo se lo dejaba a su destino anterior: se le pide a él directamente.
    if (lenis) lenis.scrollTo(target, { immediate: !animated, force: true, offset: 0 });
    else target.scrollIntoView({ block: "start", behavior: animated ? "smooth" : "instant" });
  } else {
    // El scroll suave (Lenis) guarda su propio destino: si la página anterior aún se estaba moviendo, lo
    // volvía a aplicar y la nueva página se abría abajo del todo. Se reinicia también arriba, al instante.
    lenis?.resize();
    lenis?.scrollTo(0, { immediate: true, force: true });
    window.scrollTo({ top: 0, behavior: "instant" });
  }
}

export function App({ initialRoute }) {
  // Scroll suave con inercia (como en basicagency.com), activo mientras la página está montada.
  useEffect(() => startSmoothScroll(), []);

  const [route, setRoute] = useState(() => initialRoute ?? parseRoute(window.location));
  const current = useRef(route);
  current.current = route;
  const shown = useRef(null); // ruta cuya posición de scroll ya está aplicada

  // Notas publicadas desde el CMS: cuando llegan, se vuelve a pintar Ideas.
  const [ideasVersion, setIdeasVersion] = useState(0);
  const cloudStarted = useRef(false);
  useEffect(() => {
    let timer;
    const start = () => {
      if (cloudStarted.current) return;
      cloudStarted.current = true;
      import("./data/cloudIdeas.js")
        .then(({loadCloudIdeas}) => loadCloudIdeas(() => setIdeasVersion(v => v + 1)))
        .catch(() => { cloudStarted.current = false; setIdeasVersion(v => v + 1); });
    };
    // Ideas needs current CMS data immediately. Elsewhere wait until after
    // load to avoid competing with the first viewport; navigation cancels the wait.
    const isIdeas = route.path === "/ideas" || route.path.startsWith("/ideas/");
    // A public build snapshot already supplies the initial view. If it is
    // absent, fetch immediately; otherwise let the critical image load first.
    if (isIdeas && (!ideas.length || (route.path !== "/ideas" && !findIdea(route.path.slice(7))))) {
      start(); return;
    }
    const afterLoad = () => { clearTimeout(timer); timer = setTimeout(start, isIdeas ? 0 : 1200); };
    if (document.readyState === "complete") afterLoad();
    else {
      window.addEventListener("load", afterLoad, {once:true});
      if (isIdeas) timer = setTimeout(start, 1500);
    }
    return () => { clearTimeout(timer); window.removeEventListener("load", afterLoad); };
  }, [route.path]);

  useEffect(() => {
    let lastHref = location.href;
    activateEntry();
    // La posición de la página se va guardando mientras se baja o se sube.
    let saveTimer = 0;
    const onScroll = () => {
      clearTimeout(saveTimer);
      saveTimer = setTimeout(rememberScroll, 150);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("pagehide", rememberScroll);
    const onHashChange = (event) => {
      // Un cambio de historial que no cambia la dirección (la ficha del proyecto) no mueve la página.
      if (location.href === lastHref) return;
      lastHref = location.href;
      // Atrás o adelante del navegador: se guarda dónde estaba la página que se deja y se recupera la de destino.
      const fromHistory = event?.type === "popstate";
      if (fromHistory) {
        clearTimeout(saveTimer);
        rememberScroll();
      }
      activateEntry();
      const saved = fromHistory ? rememberedScroll() : null;
      const next = parseRoute(window.location);
      const previous = current.current;
      const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
      const samePage = next.path === previous.path;

      /* Do not interfere with the unique photo-flight and project-opening animations. */
      const special = !!(
        document.documentElement.dataset.projectTransition || document.documentElement.dataset.caseOpening
      );
      if (!special && !reduced && !samePage) {
        if (next.path === "/proyectos" && previous.path.startsWith("/proyectos/")) {
          window.JBHistoryZoomOut?.(previous.path);
        } else if (previous.path === "/proyectos" && next.path.startsWith("/proyectos/")) {
          window.JBHistoryZoomIn?.(next.path);
        }
      }

      // El contenido cambia al instante, debajo de la cortinilla; la entrada la resuelve el CSS.
      flushSync(() => setRoute(next));
      if (saved !== null && !next.section) restoreScroll(saved);
      else scrollToRoute(next, samePage && !reduced);
      shown.current = next;
    };
    const stop = onRouteChange(onHashChange);
    return () => {
      stop();
      clearTimeout(saveTimer);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("pagehide", rememberScroll);
    };
  }, []);

  useEffect(() => {
    const project = projects.find((item) => route.path === "/proyectos/" + item.slug);
    const idea = route.path.startsWith("/ideas/") ? findIdea(route.path.slice(7)) : null;
    const metadata = project ? projectMetadata(project, projectTypeLabel(project))
      : idea ? articleMetadata(idea)
      : PAGE_METADATA.get(route.path);
    // Keep the prerendered article's metadata while its public CMS data loads.
    if (metadata) {
      document.title = metadata.title;
      document.querySelector('meta[name="description"]')?.setAttribute("content", metadata.description);
    } else if (!route.path.startsWith("/ideas/") || ideasVersion > 0) {
      document.title = "Página no disponible — Juana Brava";
      document.querySelector('meta[name="description"]')?.setAttribute("content", "");
    }

    // Carga inicial con /pagina#apartado: coloca la página en su sección.
    if (shown.current === null) {
      const frame = requestAnimationFrame(() => scrollToRoute(route, false));
      shown.current = route;
      return () => cancelAnimationFrame(frame);
    }
  }, [route.path, route.section, ideasVersion]);

  const project = projects.find((item) => route.path === "/proyectos/" + item.slug);
  const note = route.path.startsWith("/ideas/") ? findIdea(route.path.slice(7)) : null;
  // Los proyectos con ficha propia comparten la estructura de los casos (misma cabecera, «Proyectos»,
  // punto de partida, decisiones y siguiente proyecto) alrededor de su diseño. El color de la cabecera lo
  // marca la portada de cada ficha.
  const ficha = project?.ficha ? fichas[project.slug] : null;
  const page =
    route.path === "/" ? (
      <HomePage />
    ) : route.path === "/proyectos" ? (
      <ProjectsPage />
    ) : route.path === "/ideas" ? (
      <JBThinkingPage />
    ) : route.path === "/estudio" ? (
      <JBStudioPage />
    ) : route.path === "/contacto" ? (
      <JBContactPage />
    ) : findService(route.path) ? (
      <ServicePage service={findService(route.path)} />
    ) : ficha ? (
      <>
        <main id="contenido" className="case-page case-ficha" data-tone={ficha.header} style={{ "--case-accent": project.accent }}>
          <CaseReturn />
          <Ficha slug={project.slug} {...ficha}>
            {project.challenge ? (
              <div slot="dossier" className="ficha-dossier">
                <CaseStory project={project} />
                <CaseDecisions project={project} />
              </div>
            ) : null}
          </Ficha>
          <NextCase project={project} />
        </main>
        <SiteFooter />
      </>
    ) : project ? (
      <CasePage params={{ slug: project.slug }} />
    ) : note ? (
      <NotePage note={note} />
    ) : route.path.startsWith("/ideas/") && ideasVersion === 0 ? (
      // Las notas se están cargando: no se muestra «no existe» antes de tiempo.
      <main id="contenido" style={{ minHeight: "100vh" }} />
    ) : (
      <>
        <main className="archive-page wrap" id="contenido">
          <h1>Esta página no existe.</h1>
          <a className="all-work-link" href="/proyectos">
            Explorar los proyectos{" "}<Arrow />
          </a>
        </main>
        <SiteFooter />
      </>
    );

  return (
    <>
      <SiteHeader {...(ficha ? { tone: ficha.header, active: "projects" } : headerFor(route.path))} />
      <Fragment key={route.path}>{page}</Fragment>
      <RevealMotion key={route.path + "-motion"} />
      <PortfolioTransitions />
    </>
  );
}
