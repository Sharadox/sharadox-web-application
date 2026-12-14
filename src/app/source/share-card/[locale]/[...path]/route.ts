import { shareCardRoute } from "@sharadox/metadata-web-library/route";
import { renderShareImage } from "@sharadox/sharadox-web-library/component/share-image";
import { LOCALES } from "@sharadox/sharadox-web-library/content/locale";
import { sitePages } from "@sharadox/sharadox-web-library/content/page";

/** Every card drawn once at build time, for each page in each language (a route has no layout to take them from). */
export const dynamic = "force-static";
export const dynamicParams = false;

/**
 * Every page's own share card, `/source/share-card/<locale><path>/index.png`, which its metadata names: the slogan
 * on the home page, the page's title and description on the others.
 */
export const { GET, generateStaticParams } = shareCardRoute({
  locales: LOCALES,
  pages: sitePages,
  render: renderShareImage,
});
