import type { Metadata } from "next";
import { PrivacyPage } from "@sharadox/sharadox-web-library/component/privacy-page";
import type { Locale } from "@sharadox/sharadox-web-library/content/locale/type";
import { PRIVACY_PAGE } from "@sharadox/sharadox-web-library/content/privacy";
import { sitePage } from "@sharadox/sharadox-web-library/content/page";
import { siteAccount } from "@sharadox/sharadox-web-application/content/site-account";
import { branchAddress } from "@sharadox/metadata-web-library/branch-address";
import { SITE } from "@sharadox/sharadox-web-library/content/site";
import { PageFrame } from "@sharadox/sharadox-web-library/component/page-frame";
import { siteMetadata } from "@sharadox/sharadox-web-library/utility/site-metadata";

export async function generateMetadata({ params }: PageProps<"/[locale]/privacy">): Promise<Metadata> {
  const locale = (await params).locale as Locale;
  const { title, description } = sitePage(locale, PRIVACY_PAGE.path)!;
  return siteMetadata({ locale, path: PRIVACY_PAGE.path, title: title!, description: description! });
}

export default async function Privacy({ params }: PageProps<"/[locale]/privacy">) {
  const locale = (await params).locale as Locale;
  return (
    <PageFrame locale={locale} {...siteAccount(locale, branchAddress(SITE.accountUrl))} path={PRIVACY_PAGE.path}>
      <PrivacyPage locale={locale} />
    </PageFrame>
  );
}
