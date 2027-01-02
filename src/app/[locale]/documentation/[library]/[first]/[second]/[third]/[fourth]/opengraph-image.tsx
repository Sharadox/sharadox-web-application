import { documentationLibraries, documentationLibraryPath } from "@sharadox/sharadox-web-library/content/documentation";
import { pageShareCard } from "@sharadox/sharadox-web-application/utility/page-share-card";

/** Drawn on request: each library module's own share card, with its name, in each language. */
const card = pageShareCard(
  "/documentation/[library]/[first]/[second]/[third]/[fourth]",
  "Sharadox Documentation",
  (page) => documentationLibraries().some((library) => page.path.startsWith(`${documentationLibraryPath(library)}/`)),
);
export const { size, contentType, alt } = card;
// None at build (a deployment holds at most 15,000 files): each is drawn on its first request, then kept until the next
// deployment; an address that is no page is not found.
export const generateStaticParams = (): Record<string, string>[] => [];
export default card.image;
