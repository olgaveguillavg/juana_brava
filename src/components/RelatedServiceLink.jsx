import { Arrow } from "./Arrow.jsx";
import { findServicePage } from "../data/servicePages.js";

export function RelatedServiceLink({ path }) {
  const page = findServicePage(path);
  if (!page) return null;
  const name = page.title.split(" | ")[0];
  return (
    <aside className="jb-related-service wrap">
      <p className="eyebrow">Servicio relacionado</p>
      <a href={page.path}>{name} <Arrow /></a>
    </aside>
  );
}
