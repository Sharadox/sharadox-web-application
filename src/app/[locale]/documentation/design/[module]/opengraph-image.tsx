import { documentationModuleParameters } from "@sharadox/sharadox-web-application/utility/documentation-parameter";
import { pageShareCard } from "@sharadox/sharadox-web-application/utility/page-share-card";

/** Drawn on request: each design system module's own share card, with its name, in each language. */
const MODULES = new Set(
  documentationModuleParameters("/documentation/design/[module]").map(
    ({ module }) => `/documentation/design/${module as string}`,
  ),
);
const card = pageShareCard("/documentation/design/[module]", "Sharadox Design", (page) => MODULES.has(page.path));
export const { size, contentType, alt } = card;
// None at build (a deployment holds at most 15,000 files): each is drawn on its first request, then kept until the next
// deployment; an address that is no page is not found.
export const generateStaticParams = (): Record<string, string>[] => [];
export default card.image;
