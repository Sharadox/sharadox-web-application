import type { Metadata } from "next";
import { ApplicationBody } from "@sharadox/sharadox-design-web-library/application-body";
import { AccountNotice } from "@sharadox/sharadox-web-library/component/account-notice";
import { ACCOUNT_PAGE } from "@sharadox/sharadox-web-library/content/account-page";
import type { Locale } from "@sharadox/sharadox-web-library/content/locale/type";
import { sitePage } from "@sharadox/sharadox-web-library/content/page";
import { siteMetadata } from "@sharadox/sharadox-web-library/utility/site-metadata";

// Only the languages (and pages) built: the locale layout leaves it to each segment.
export const dynamicParams = false;

export async function generateMetadata({ params }: PageProps<"/[locale]/account">): Promise<Metadata> {
  const locale = (await params).locale as Locale;
  const { title, description } = sitePage(locale, ACCOUNT_PAGE.path)!;
  return siteMetadata({ locale, path: ACCOUNT_PAGE.path, title: title!, description: description! });
}

/** Where the header's Account button leads: the Sharadox Account is coming (no account on sharadox.com yet). */
export default async function Account({ params }: PageProps<"/[locale]/account">) {
  const locale = (await params).locale as Locale;
  return (
    <ApplicationBody>
      <AccountNotice locale={locale} />
    </ApplicationBody>
  );
}
