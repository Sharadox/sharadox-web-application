import { documentationModulePage } from "@sharadox/sharadox-web-application/utility/documentation-module-page";

/** A library module's reference, written from its JSDoc: the modules 2 part(s) deep (`component/about/feed` is 3). */
// Drawn on request: the locale layout's `dynamicParams = false` is lifted here.
export const dynamicParams = true;
const route = documentationModulePage();
export const { generateStaticParams, generateMetadata } = route;
export default route.Page;
