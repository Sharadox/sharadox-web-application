import { translate } from "@sharadox/internationalization-web-library/translate";
import { LOCALES } from "@sharadox/sharadox-web-library/content/locale";
import { PORTFOLIO } from "@sharadox/sharadox-web-library/content/portfolio";
import { pageShareCard } from "@sharadox/sharadox-web-application/utility/page-share-card";

// Only the languages (and pages) built: the locale layout leaves it to each segment.
export const dynamicParams = false;

/** Each project's own share card, with its name, in each language (Next.js takes one alt text for them all). */
const card = pageShareCard("/portfolio/[project]", translate(PORTFOLIO.pageTitle, LOCALES.defaultLocale));
export const { size, contentType, alt, generateStaticParams } = card;
export default card.image;
