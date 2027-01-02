import { pageShareImage } from "@sharadox/metadata-web-library/route";
import type { ShareCardPage } from "@sharadox/metadata-web-library/share-card/type";
import type { Locale } from "@sharadox/sharadox-web-library/content/locale/type";
import { renderShareImage } from "@sharadox/sharadox-web-library/component/share-image";
import { LOCALES } from "@sharadox/sharadox-web-library/content/locale";
import { sitePages } from "@sharadox/sharadox-web-library/content/page";

/**
 * Everything a page segment's `opengraph-image.tsx` exports for the page's own share card (metadata-web-library's
 * `pageShareImage`), from sharadox.com's list of pages and the Sharadox card: Next.js names it in the page's
 * `og:image` and `twitter:image`. `alt` for a page without a title (the home page) and a dynamic segment; `only` keeps the pages
 * a dynamic segment draws, where a segment beside it draws the others.
 *
 * @example
 * const card = pageShareCard("/privacy");
 * export const { size, contentType, alt, generateStaticParams } = card;
 * export default card.image;
 */
export function pageShareCard(path: string, alt?: string, only: (page: ShareCardPage) => boolean = () => true) {
  const pages = (locale: Locale) => sitePages(locale).filter(only);
  return pageShareImage({ locales: LOCALES, pages, render: renderShareImage, path, alt });
}
