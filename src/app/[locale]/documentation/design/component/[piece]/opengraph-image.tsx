import { pageShareCard } from "@sharadox/sharadox-web-application/utility/page-share-card";

/** Each design system piece's own share card, with its name, in each language. */
const card = pageShareCard("/documentation/design/component/[piece]", "Sharadox Design");
export const { size, contentType, alt, generateStaticParams } = card;
export default card.image;
