import { pageShareCard } from "@sharadox/sharadox-web-application/utility/page-share-card";

// Only the languages (and pages) built: the locale layout leaves it to each segment.
export const dynamicParams = false;

/** The privacy policy's own share card, with its title in each language. */
const card = pageShareCard("/privacy");
export const { size, contentType, alt, generateStaticParams } = card;
export default card.image;
