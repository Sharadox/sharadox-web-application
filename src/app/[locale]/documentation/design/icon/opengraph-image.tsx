import { pageShareCard } from "@sharadox/sharadox-web-application/utility/page-share-card";

/** The design system's icons.: its own share card, with its title in each language. */
const card = pageShareCard("/documentation/design/icon");
export const { size, contentType, alt, generateStaticParams } = card;
export default card.image;
