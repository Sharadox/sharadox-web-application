import { pageShareCard } from "@sharadox/sharadox-web-application/utility/page-share-card";

/** The Portfolio's own share card, with its title in each language. */
const card = pageShareCard("/portfolio");
export const { size, contentType, alt, generateStaticParams } = card;
export default card.image;
