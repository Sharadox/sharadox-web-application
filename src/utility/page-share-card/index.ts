import { pageShareImage } from "@sharadox/metadata-web-library/route";
import { renderShareImage } from "@sharadox/sharadox-web-library/component/share-image";
import { LOCALES } from "@sharadox/sharadox-web-library/content/locale";
import { sitePages } from "@sharadox/sharadox-web-library/content/page";

/**
 * Everything a page segment's `opengraph-image.tsx` exports for the page's own share card (metadata-web-library's
 * `pageShareImage`), from sharadox.com's list of pages and the Sharadox card: Next.js names it in the page's
 * `og:image` and `twitter:image`. `alt` for a page without a title (the home page) and a dynamic segment.
 *
 * @example
 * const card = pageShareCard("/privacy");
 * export const { size, contentType, alt, generateStaticParams } = card;
 * export default card.image;
 */
export function pageShareCard(path: string, alt?: string) {
  return pageShareImage({ locales: LOCALES, pages: sitePages, render: renderShareImage, path, alt });
}
