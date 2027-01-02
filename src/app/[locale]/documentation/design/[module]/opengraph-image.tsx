import { documentationModuleParameters } from "@sharadox/sharadox-web-application/utility/documentation-parameter";
import { pageShareCard } from "@sharadox/sharadox-web-application/utility/page-share-card";

/** Each design system module's own share card, with its name, in each language. */
const MODULES = new Set(
  documentationModuleParameters("/documentation/design/[module]").map(
    ({ module }) => `/documentation/design/${module as string}`,
  ),
);
const card = pageShareCard("/documentation/design/[module]", "Sharadox Design", (page) => MODULES.has(page.path));
export const { size, contentType, alt, generateStaticParams } = card;
export default card.image;
