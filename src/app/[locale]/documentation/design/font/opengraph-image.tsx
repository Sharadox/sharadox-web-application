import { pageShareCard } from "@sharadox/sharadox-web-application/utility/page-share-card";

/** The design system's fonts.: its own share card, with its title in each language. */
const card = pageShareCard("/documentation/design/font");
export const { size, contentType, alt, generateStaticParams } = card;
export default card.image;
