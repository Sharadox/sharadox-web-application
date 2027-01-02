import { pageShareCard } from "@sharadox/sharadox-web-application/utility/page-share-card";

/** The design system's guide: its own share card, with its title in each language. */
const card = pageShareCard("/documentation/design/guide");
export const { size, contentType, alt, generateStaticParams } = card;
export default card.image;
