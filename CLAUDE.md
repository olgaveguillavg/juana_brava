# Juana Brava — web del estudio

Web de Juana Brava, estudio creativo y digital de Barcelona. Incluye la home, el estudio, proyectos (fichas de casos), pensamiento/notas, contacto y un CMS propio.

## Stack y despliegue
- Vite 8 + React 19 + Lenis (scroll suave). Build: `npm run build` (vite build + `scripts/prerender.mjs`, que genera las páginas para SEO).
- Repositorio: https://github.com/olgaveguillavg/juana_brava (rama principal, último commit 2026-12-07).
- Despliegue en Vercel. `vercel.json` tiene redirecciones 301 de los casos antiguos: sobremesa → vyrk-r01, umbral → soy-de-moto, bruma → marcen-gt, fuga → segundo-telon.
- Formulario de contacto con envío directo vía Web3Forms (último cambio importante).
- Base de datos y CMS con Supabase: `supabase/instalar.sql` y `supabase/actualizar-web.sql`. El CMS está en `juana-brava-cms (1).html` (raíz).

## Estructura relevante
- `src/App.jsx`, `src/main.jsx`: entrada y rutas.
- `src/pages/`: HomePage, StudioPage, ProjectsPage, CasePage, ThinkingPage, NotePage, ContactPage.
- `src/casos/`: una ficha por caso (Juana Brava, VYRK R01, Marcén GT, Soy de Moto, Segundo Telón, Yara) con su CSS y JS propios.
- `src/data/projects.js`, `ideas.js`, `cloudIdeas.js`: contenido de proyectos e ideas.
- `src/components/`: cabecera, pie, portada, galerías y transiciones.
- `src/styles/site.css`: estilos generales.
- `public/brand/`, `public/casos/`: imágenes de marca y de casos. `public/fonts/archivo.woff`.
- `scripts/seo-data.mjs`, `scripts/prerender.mjs`: SEO y prerender.

## Estado y cosas pendientes
- Hay carpetas y archivos sin commitear en la raíz: `HTML/`, `Logotipos/`, `Manual/`, `propuestas/`, `.claude/`, `juana-brava-cms (1).html` y un vídeo nuevo de VYRK (`public/casos/vyrk-r01/vyrk-montaje.mp4`). Decidir si se suben o se ignoran.
- Último commit: "Formulario de contacto con envío directo (Web3Forms)".

## Notas para trabajar aquí
- El contenido de los casos vive en `src/casos/*.js` y sus CSS. Para cambiar textos o imágenes, empezar ahí.
- No commitear claves de Supabase ni de Web3Forms en el código sin revisarlo antes.
- El caso «Soy de Moto» del portfolio corresponde al taller de motos cuya web está en `TALLER_MOTOS_LEO` (confirmar que es el mismo cliente).
