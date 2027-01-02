import type { Metadata } from "next";
import { ApplicationBody } from "@sharadox/sharadox-design-web-library/application-body";
import { DesignColor } from "@sharadox/sharadox-web-library/component/design-color";
import { SiteOutline } from "@sharadox/sharadox-web-library/component/site-outline";
import { DESIGN } from "@sharadox/sharadox-web-library/content/design";
import type { Locale } from "@sharadox/sharadox-web-library/content/locale/type";
import { sitePage } from "@sharadox/sharadox-web-library/content/page";
import { siteMetadata } from "@sharadox/sharadox-web-library/utility/site-metadata";

// Only the languages (and pages) built: the locale layout leaves it to each segment.
export const dynamicParams = false;

const PATH = DESIGN.foundation.color.path;

export async function generateMetadata({
  params,
}: PageProps<"/[locale]/documentation/design/color">): Promise<Metadata> {
  const locale = (await params).locale as Locale;
  const { title, description } = sitePage(locale, PATH)!;
  return siteMetadata({ locale, path: PATH, title: title!, description: description! });
}

/** The design system's colors. */
export default async function Page({ params }: PageProps<"/[locale]/documentation/design/color">) {
  const locale = (await params).locale as Locale;
  return (
    <ApplicationBody end={<SiteOutline locale={locale} />}>
      <DesignColor locale={locale} />
    </ApplicationBody>
  );
}
