import { pageShareCard } from "@sharadox/sharadox-web-application/utility/page-share-card";

/** Sharadox's brand.: its own share card, with its title in each language. */
const card = pageShareCard("/documentation/design/brand");
export const { size, contentType, alt, generateStaticParams } = card;
export default card.image;
