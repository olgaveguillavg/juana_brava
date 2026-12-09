import manifest from "./imageVariants.generated.json" with { type: "json" };
// Keep src unchanged for the existing portfolio flight and old browsers.
export function responsiveImage(src,sizes,variants=manifest) {
 const record=variants[src];
 if(!record||!record.variants?.length)return {};
 return {srcSet:record.variants.map(item=>item.src+" "+item.width+"w").join(", "),sizes};
}
export const HERO_SRC="/brand/hero.jpg";
// object-fit:cover on a tall screen needs more horizontal source pixels than the viewport.
export const HERO_SIZES="(max-aspect-ratio: 16/9) 178svh, 100vw";
export const WORK_SIZES="(max-width: 760px) 140vw, 65vw";
export const IDEA_SIZES="(max-width: 760px) 100vw, 65vw";
export const LOGO_SIZES="(max-width: 760px) 180px, 235px";
