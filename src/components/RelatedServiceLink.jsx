import { Arrow } from "./Arrow.jsx";

const RELATED_SERVICES = {
  "/estudio#servicio-0": "Identidad y dirección de arte",
  "/estudio#servicio-1": "Web, aplicaciones y producto digital",
  "/estudio#servicio-2": "Contenido y posicionamiento",
  "/estudio#servicio-3": "IA y automatización",
};

export function RelatedServiceLink({ path }) {
  const name = RELATED_SERVICES[path];
  if (!name) return null;
  return (
    <aside className="jb-related-service wrap">
      <p className="eyebrow">Servicio relacionado</p>
      <a href={path}>{name} <Arrow /></a>
    </aside>
  );
}
