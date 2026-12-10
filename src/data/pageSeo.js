// Shared public metadata for prerender and browser; no private fields.
import {servicePages} from "./servicePages.js";
export const PAGES = [
  {
    "path": "/",
    "name": "Inicio",
    "title": "Juana Brava · Agencia creativa en Barcelona",
    "description": "Agencia creativa en Barcelona. Branding, dirección de arte, diseño web, campañas e IA generativa para marcas que quieren diferenciarse."
  },
  {
    "path": "/proyectos",
    "name": "Proyectos",
    "kind": "CollectionPage",
    "title": "Proyectos de branding, diseño web y campañas — Juana Brava",
    "description": "Explora trabajos de cliente, proyectos propios y conceptos creativos de Juana Brava: identidad visual, experiencias digitales, campañas y dirección de arte."
  },
  {
    "path": "/estudio",
    "name": "Estudio",
    "kind": "AboutPage",
    "title": "Estudio creativo: branding, diseño web e IA — Juana Brava",
    "description": "Estudio creativo en Barcelona. Unimos identidad visual, dirección de arte, contenido y tecnología para construir marcas y experiencias digitales con carácter."
  },
  {
    "path": "/ideas",
    "name": "Ideas",
    "kind": "CollectionPage",
    "title": "Ideas sobre branding, diseño e IA — Juana Brava",
    "description": "Reflexiones y procesos sobre estrategia de marca, identidad visual, diseño web, dirección de arte e inteligencia artificial creativa."
  },
  {
    "path": "/contacto",
    "name": "Contacto",
    "kind": "ContactPage",
    "title": "Contacto · Cuéntanos tu proyecto — Juana Brava",
    "description": "Habla con Juana Brava sobre tu próximo proyecto de branding, diseño web, dirección de arte, contenido o inteligencia artificial. Trabajamos desde Barcelona."
  }
  ,...servicePages.map(({path,name,title,description})=>({path,name,title,description,kind:"WebPage"}))
];
export function articleMetadata(note){
 const text=v=>typeof v==="string"?v.trim():"";
 const customTitle=text(note.seoTitle),headline=text(note.title).replace(/\.$/,"");
 return {title:customTitle||headline+" — Juana Brava",description:text(note.seoDesc)||text(note.excerpt)};
}
export function projectMetadata(project,typeLabel){
 return {title:project.name+" — Juana Brava",description:(project.lead+" "+project.sector+": "+project.discipline.replace(/ \/ /g,", ")+". "+typeLabel+" de Juana Brava, agencia creativa en Barcelona.").replace(/\s+/g," ")};
}
