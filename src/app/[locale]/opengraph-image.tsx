import { SITE } from "@sharadox/sharadox-web-library/content/site";
import { pageShareCard } from "@sharadox/sharadox-web-application/utility/page-share-card";

// Only the languages (and pages) built: the locale layout leaves it to each segment.
export const dynamicParams = false;

/** The home page's share card in each language: the slogan, its alt text the company's name. */
const card = pageShareCard("", SITE.name);
export const { size, contentType, alt, generateStaticParams } = card;
export default card.image;
