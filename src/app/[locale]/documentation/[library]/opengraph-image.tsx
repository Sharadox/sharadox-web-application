import { documentationLibraries, documentationLibraryPath } from "@sharadox/sharadox-web-library/content/documentation";
import { pageShareCard } from "@sharadox/sharadox-web-application/utility/page-share-card";

// Only the languages (and pages) built: the locale layout leaves it to each segment.
export const dynamicParams = false;

/** Each library's own share card, with its name, in each language. */
const card = pageShareCard("/documentation/[library]", "Sharadox Documentation", (page) =>
  documentationLibraries().some((library) => page.path === documentationLibraryPath(library)),
);
export const { size, contentType, alt, generateStaticParams } = card;
export default card.image;
