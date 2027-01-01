import { pageShareCard } from "@sharadox/sharadox-web-application/utility/page-share-card";

/** The Account page's own share card, with its title in each language. */
const card = pageShareCard("/account");
export const { size, contentType, alt, generateStaticParams } = card;
export default card.image;
