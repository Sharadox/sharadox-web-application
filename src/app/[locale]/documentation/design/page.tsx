import type { Metadata } from "next";
import { ApplicationBody } from "@sharadox/sharadox-design-web-library/application-body";
import { DesignOverview } from "@sharadox/sharadox-web-library/component/design-overview";
import { SiteOutline } from "@sharadox/sharadox-web-library/component/site-outline";
import { DESIGN } from "@sharadox/sharadox-web-library/content/design";
import type { Locale } from "@sharadox/sharadox-web-library/content/locale/type";
import { sitePage } from "@sharadox/sharadox-web-library/content/page";
import { siteMetadata } from "@sharadox/sharadox-web-library/utility/site-metadata";

// Only the languages (and pages) built: the locale layout leaves it to each segment.
export const dynamicParams = false;

const PATH = DESIGN.path;

export async function generateMetadata({ params }: PageProps<"/[locale]/documentation/design">): Promise<Metadata> {
  const locale = (await params).locale as Locale;
  const { title, description } = sitePage(locale, PATH)!;
  return siteMetadata({ locale, path: PATH, title: title!, description: description! });
}

/** The design system's overview: its foundations and every piece sharadox.com uses. */
export default async function Page({ params }: PageProps<"/[locale]/documentation/design">) {
  const locale = (await params).locale as Locale;
  return (
    <ApplicationBody end={<SiteOutline locale={locale} />}>
      <DesignOverview locale={locale} />
    </ApplicationBody>
  );
}
