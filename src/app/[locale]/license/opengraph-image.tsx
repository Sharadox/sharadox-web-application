import { pageShareCard } from "@sharadox/sharadox-web-application/utility/page-share-card";

/** The license's own share card, with its title in each language. */
const card = pageShareCard("/license");
export const { size, contentType, alt, generateStaticParams } = card;
export default card.image;
