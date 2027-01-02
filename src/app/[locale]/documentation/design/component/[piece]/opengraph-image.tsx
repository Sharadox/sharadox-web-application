import { pageShareCard } from "@sharadox/sharadox-web-application/utility/page-share-card";

// Only the languages (and pages) built: the locale layout leaves it to each segment.
export const dynamicParams = false;

/** Each design system piece's own share card, with its name, in each language. */
const card = pageShareCard("/documentation/design/component/[piece]", "Sharadox Design");
export const { size, contentType, alt, generateStaticParams } = card;
export default card.image;
