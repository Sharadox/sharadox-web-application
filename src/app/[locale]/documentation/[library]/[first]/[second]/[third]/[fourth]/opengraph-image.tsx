import { documentationLibraries, documentationLibraryPath } from "@sharadox/sharadox-web-library/content/documentation";
import { pageShareCard } from "@sharadox/sharadox-web-application/utility/page-share-card";

/** Each library module's own share card, with its name, in each language. */
const card = pageShareCard(
  "/documentation/[library]/[first]/[second]/[third]/[fourth]",
  "Sharadox Documentation",
  (page) => documentationLibraries().some((library) => page.path.startsWith(`${documentationLibraryPath(library)}/`)),
);
export const { size, contentType, alt, generateStaticParams } = card;
export default card.image;
