import { pageShareCard } from "@sharadox/sharadox-web-application/utility/page-share-card";

/** The design system's colors.: its own share card, with its title in each language. */
const card = pageShareCard("/documentation/design/color");
export const { size, contentType, alt, generateStaticParams } = card;
export default card.image;
