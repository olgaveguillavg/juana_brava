# Notas de revisión SEO/GEO

**Rama:** `jb/seo-geo-service-page-drafts`  
**Estado:** preparado para revisión; no se ha fusionado ni publicado.

## Mejoras preparadas en la rama

- Títulos y descripciones concisos para las páginas con metadatos extensos detectados en la auditoría existente.
- Enlaces desde proyectos y artículos de Ideas a la sección correspondiente dentro de Estudio.
- Inclusión de Estudio en el prerender estático, el sitemap y `llms.txt`; no se generan fichas de servicio separadas.
- El prerender toma del CMS los títulos, descripciones y resúmenes GEO publicados, y los incorpora a los metadatos, `llms.txt` y schema.org.
- Descripciones de servicios coherentes con el catálogo confirmado por Juana Brava; datos de servicio y autoría para facilitar atribución.
- Cobertura textual de Barcelona, España y proyectos internacionales.
- El HTML del listado de Ideas incluye una semilla mínima de contenido para que React muestre las entradas en el primer render mientras actualiza el CMS en segundo plano; en las fichas solo incluye el artículo correspondiente.

## Borrador preparado en el CMS

Se corrigió la errata de la entradilla de **“Webs que cuentan antes de vender”** y se guardaron en borrador el título SEO, la respuesta GEO, la fuente del caso Segundo Telón y la fecha de revisión.

- **Entradilla:** “Las estructuras, el ritmo y las jerarquías son importantes para que una web se sienta como una publicación y no como un catálogo sin intención.”
- **Título SEO:** “Diseño web para tiendas online | Juana Brava”
- **Respuesta GEO:** explica cómo jerarquizar contenido y combinar ritmo e imágenes; enlaza el ejemplo publicado de Segundo Telón.
- **Fecha de revisión:** 10/12/2026.

La vista previa del CMS muestra los cambios y la etiqueta **“Vista previa del borrador”**. No se pulsó “Publicar cambios ahora”; el artículo público conserva su snapshot hasta que se apruebe y publique el borrador.

## Mediciones y tareas que requieren acceso o consumo adicional

- La última auditoría Lighthouse con métricas es del 9 de diciembre de 2026: en móvil, Inicio obtuvo rendimiento 85 y LCP 4,17 s; Ideas obtuvo rendimiento 60, LCP 4,53 s y CLS 0,595. Señaló JavaScript y CSS no usados, descarga de imágenes y recursos que bloquean el render. La semilla de Ideas está preparada para reducir el estado vacío inicial, pero el CLS posterior aún no se ha medido; optimización de imágenes, división de JavaScript y CSS siguen pendientes.
- La preview Vercel del último commit está en estado READY. El endpoint de Ideas responde 200 y contiene el título y la semilla. Los proyectos Mara, Pulso y Nácar no figuran en sitemap y devuelven 404 con `noindex` en la preview.
- No se ha conectado GA4 ni se han instalado etiquetas; la configuración de privacidad y consentimiento está pendiente.
- No se han lanzado investigaciones de keywords, seguimiento de posiciones ni mediciones de visibilidad IA de OpenSEO porque consumen créditos. No se han activado campañas SEM.
- Las solicitudes de indexación en Google deben hacerse solo después de aprobar, publicar y comprobar las páginas públicas.

## Límites de esta entrega

Los cambios de código están en una rama de revisión; no se ha cambiado producción ni Search Console. El único cambio de CMS es el borrador descrito arriba; no cambia el snapshot publicado. La auditoría y los datos de Search Console consultados son una línea base existente, no una prueba del rendimiento posterior a estos cambios. No se garantiza indexación, posición ni citación por asistentes de IA.


## Decisión de arquitectura: página Estudio
La optimización de servicios se concentra en `/estudio`, donde ya se presentan las capacidades de Juana Brava. No se crean fichas independientes de servicios. La sección de Estudio explica identidad y dirección de arte, web y producto digital, contenido y posicionamiento (SEO/GEO) e IA/automatización; los enlaces internos usan anclas `#servicio-0` a `#servicio-3`. Los enlaces de artículos y proyectos apuntan a esas anclas. El prerender y el sitemap dejan de tratar rutas `/servicios/*` como páginas públicas.
