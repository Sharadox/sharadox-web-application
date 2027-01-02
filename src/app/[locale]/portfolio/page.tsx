import type { Metadata } from "next";
import { ApplicationBody } from "@sharadox/sharadox-design-web-library/application-body";
import { Portfolio } from "@sharadox/sharadox-web-library/component/portfolio";
import type { Locale } from "@sharadox/sharadox-web-library/content/locale/type";
import { sitePage } from "@sharadox/sharadox-web-library/content/page";
import { PORTFOLIO } from "@sharadox/sharadox-web-library/content/portfolio";
import { siteMetadata } from "@sharadox/sharadox-web-library/utility/site-metadata";

// Only the languages (and pages) built: the locale layout leaves it to each segment.
export const dynamicParams = false;

export async function generateMetadata({ params }: PageProps<"/[locale]/portfolio">): Promise<Metadata> {
  const locale = (await params).locale as Locale;
  const { title, description } = sitePage(locale, PORTFOLIO.path)!;
  return siteMetadata({ locale, path: PORTFOLIO.path, title: title!, description: description! });
}

/** Every project, the Portfolio's first page. */
export default async function PortfolioPage({ params }: PageProps<"/[locale]/portfolio">) {
  const locale = (await params).locale as Locale;
  return (
    <ApplicationBody>
      <Portfolio locale={locale} level={1} />
    </ApplicationBody>
  );
}
