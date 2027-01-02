import { pageShareCard } from "@sharadox/sharadox-web-application/utility/page-share-card";

/** The documentation's own share card, with its title in each language. */
const card = pageShareCard("/documentation");
export const { size, contentType, alt, generateStaticParams } = card;
export default card.image;
