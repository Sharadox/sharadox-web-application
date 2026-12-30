import { pageShareCard } from "@sharadox/sharadox-web-application/utility/page-share-card";

/** The sign-in page's own share card, with its title in each language. */
const card = pageShareCard("/sign-in");
export const { size, contentType, alt, generateStaticParams } = card;
export default card.image;
