import type { Metadata } from "next";
import { ApplicationBody } from "@sharadox/sharadox-design-web-library/application-body";
import { DocumentationOverview } from "@sharadox/sharadox-web-library/component/documentation-overview";
import { SiteOutline } from "@sharadox/sharadox-web-library/component/site-outline";
import { DOCUMENTATION } from "@sharadox/sharadox-web-library/content/documentation";
import type { Locale } from "@sharadox/sharadox-web-library/content/locale/type";
import { sitePage } from "@sharadox/sharadox-web-library/content/page";
import { siteMetadata } from "@sharadox/sharadox-web-library/utility/site-metadata";

// Only the languages (and pages) built: the locale layout leaves it to each segment.
export const dynamicParams = false;

const PATH = DOCUMENTATION.path;

export async function generateMetadata({ params }: PageProps<"/[locale]/documentation">): Promise<Metadata> {
  const locale = (await params).locale as Locale;
  const { title, description } = sitePage(locale, PATH)!;
  return siteMetadata({ locale, path: PATH, title: title!, description: description! });
}

/** The documentation's overview: the design system first, then every public library. */
export default async function Page({ params }: PageProps<"/[locale]/documentation">) {
  const locale = (await params).locale as Locale;
  return (
    <ApplicationBody end={<SiteOutline locale={locale} />}>
      <DocumentationOverview locale={locale} />
    </ApplicationBody>
  );
}
