import type { Metadata } from "next";
import { PrivacyPage } from "@sharadox/sharadox-web-library/component/privacy-page";
import type { Locale } from "@sharadox/sharadox-web-library/content/locale/type";
import { PRIVACY_PAGE } from "@sharadox/sharadox-web-library/content/privacy";
import { sitePage } from "@sharadox/sharadox-web-library/content/page";
import { ApplicationBody } from "@sharadox/sharadox-design-web-library/application-body";
import { LAYOUT_STORAGE } from "@sharadox/sharadox-web-library/content/layout";
import { SiteOutline } from "@sharadox/sharadox-web-library/component/site-outline";
import { siteMetadata } from "@sharadox/sharadox-web-library/utility/site-metadata";

// Only the languages (and pages) built: the locale layout leaves it to each segment.
export const dynamicParams = false;

export async function generateMetadata({ params }: PageProps<"/[locale]/privacy">): Promise<Metadata> {
  const locale = (await params).locale as Locale;
  const { title, description } = sitePage(locale, PRIVACY_PAGE.path)!;
  return siteMetadata({ locale, path: PRIVACY_PAGE.path, title: title!, description: description! });
}

export default async function Privacy({ params }: PageProps<"/[locale]/privacy">) {
  const locale = (await params).locale as Locale;
  return (
    <ApplicationBody end={<SiteOutline locale={locale} />}>
      <PrivacyPage locale={locale} remembered={LAYOUT_STORAGE.map((entry) => entry.text)} />
    </ApplicationBody>
  );
}
