import { documentationModulePage } from "@sharadox/sharadox-web-application/utility/documentation-module-page";

/** A library module's reference, written from its JSDoc: the modules 2 part(s) deep (`component/about/feed` is 3). */
const route = documentationModulePage("/documentation/[library]/[first]/[second]");
export const dynamicParams = false;
export const { generateStaticParams, generateMetadata } = route;
export default route.Page;
