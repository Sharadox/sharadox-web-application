import type { Metadata } from "next";
import { ApplicationBody } from "@sharadox/sharadox-design-web-library/application-body";
import { DesignIcon } from "@sharadox/sharadox-web-library/component/design-icon";
import { SiteOutline } from "@sharadox/sharadox-web-library/component/site-outline";
import { DESIGN } from "@sharadox/sharadox-web-library/content/design";
import type { Locale } from "@sharadox/sharadox-web-library/content/locale/type";
import { sitePage } from "@sharadox/sharadox-web-library/content/page";
import { siteMetadata } from "@sharadox/sharadox-web-library/utility/site-metadata";

// Only the languages (and pages) built: the locale layout leaves it to each segment.
export const dynamicParams = false;

const PATH = DESIGN.foundation.icon.path;

export async function generateMetadata({
  params,
}: PageProps<"/[locale]/documentation/design/icon">): Promise<Metadata> {
  const locale = (await params).locale as Locale;
  const { title, description } = sitePage(locale, PATH)!;
  return siteMetadata({ locale, path: PATH, title: title!, description: description! });
}

/** The design system's icons. */
export default async function Page({ params }: PageProps<"/[locale]/documentation/design/icon">) {
  const locale = (await params).locale as Locale;
  return (
    <ApplicationBody end={<SiteOutline locale={locale} />}>
      <DesignIcon locale={locale} />
    </ApplicationBody>
  );
}
