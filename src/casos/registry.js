// The six project-specific layouts, their inline CSS and scripts are deferred.
import {projects} from "../data/projects.js";
export const needsFichas=path=>projects.some(p=>p.ficha&&path==="/proyectos/"+p.slug);
export function createFichaRegistry(loader){
 const fichas={};let pending=null,ready=false;
 return {
  fichas,
  isReady:()=>ready,
  load:()=>{
   if(ready)return Promise.resolve(fichas);
   if(!pending){
    pending=Promise.resolve().then(loader).then(module=>{
     if(!module?.fichas||projects.some(p=>p.ficha&&!module.fichas[p.slug]))throw Error("Missing project layouts");
     Object.assign(fichas,module.fichas);ready=true;return fichas;
    }).catch(error=>{pending=null;throw error;});
   }
   return pending;
  }
 };
}
const registry=createFichaRegistry(()=>import("./index.js"));
export const fichas=registry.fichas;
export const fichasReady=registry.isReady;
export const loadFichas=registry.load;
