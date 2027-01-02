import { localizedSitemap } from "@sharadox/metadata-web-library/sitemap";
import { PRIVACY_PAGE } from "@sharadox/sharadox-web-library/content/privacy";
import { LICENSE } from "@sharadox/sharadox-web-library/content/license";
import { LOCALES } from "@sharadox/sharadox-web-library/content/locale";
import { PORTFOLIO } from "@sharadox/sharadox-web-library/content/portfolio";
import { sitePages } from "@sharadox/sharadox-web-library/content/page";
import { SITE } from "@sharadox/sharadox-web-library/content/site";

export default function sitemap() {
  return [
    ...localizedSitemap({ url: SITE.url, locales: LOCALES, otherPriority: 0.9 }),
    ...localizedSitemap({
      url: SITE.url,
      locales: LOCALES,
      paths: PORTFOLIO.projects.map((project) => `${PORTFOLIO.path}/${project.key}`),
      priority: 0.8,
      otherPriority: 0.8,
      changeFrequency: "monthly",
    }),
    ...localizedSitemap({
      url: SITE.url,
      locales: LOCALES,
      paths: [LICENSE.path, PRIVACY_PAGE.path],
      priority: 0.2,
      otherPriority: 0.2,
      changeFrequency: "yearly",
    }),
    // The documentation: its overview, the design system and every public library, each page in both languages.
    ...localizedSitemap({
      url: SITE.url,
      locales: LOCALES,
      paths: sitePages("en")
        .map((page) => page.path)
        .filter((path) => path.startsWith("/documentation")),
      priority: 0.5,
      otherPriority: 0.5,
      changeFrequency: "monthly",
    }),
  ];
}
