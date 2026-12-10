# Notas de revisión SEO/GEO

**Rama:** `jb/seo-geo-service-page-drafts`  
**Estado:** preparado para revisión; no se ha fusionado ni publicado.

## Mejoras preparadas en la rama

- Cuatro páginas de servicio: branding e identidad visual, diseño web y e-commerce, contenido/SEO/GEO, e IA y automatización.
- Títulos y descripciones concisos para las páginas con metadatos extensos detectados en la auditoría existente.
- Enlaces contextuales entre Estudio, las páginas de servicio, proyectos y artículos de Ideas.
- Inclusión de las nuevas páginas en el prerender estático, el sitemap y `llms.txt`.
- Descripciones de servicios coherentes con el catálogo confirmado por Juana Brava; datos de servicio y autoría para facilitar atribución.
- Cobertura textual de Barcelona, España y proyectos internacionales.

## Revisión pendiente en el CMS

La auditoría encontró una errata en la entradilla de **“Webs que cuentan antes de vender”**. El texto se obtiene del CMS conectado y no se cambia desde esta rama. Propuesta de corrección:

- **Actual:** “Las estructuras, el ritmo y las jerarquías sin importantes para que una web se sienta como una publicación y no como un catálogo sin intención.”
- **Sugerido:** “Las estructuras, el ritmo y las jerarquías son importantes para que una web se sienta como una publicación y no como un catálogo sin intención.”

La descripción SEO de esa URL en el código queda corregida, pero para que el texto visible también cambie hay que actualizar la entradilla del artículo en el CMS.

## Mediciones y tareas que requieren acceso o consumo adicional

- La auditoría Lighthouse disponible es del 9 de diciembre de 2026. Marcó estabilidad visual (CLS 0,595) y recursos JavaScript, CSS e imágenes en “Ideas”. No se han dado por corregidos esos problemas ni se ha vuelto a medir en una preview.
- No se ha conectado GA4 ni se han instalado etiquetas; la configuración de privacidad y consentimiento está pendiente.
- No se han lanzado investigaciones de keywords, seguimiento de posiciones ni mediciones de visibilidad IA de OpenSEO porque consumen créditos. No se han activado campañas SEM.
- Las solicitudes de indexación en Google deben hacerse solo después de aprobar, publicar y comprobar las páginas públicas.

## Límites de esta entrega

No se ha cambiado producción, CMS, Search Console ni configuración de analítica. La auditoría y los datos de Search Console consultados son una línea base existente, no una prueba del rendimiento posterior a estos cambios. No se garantiza indexación, posición ni citación por asistentes de IA.
