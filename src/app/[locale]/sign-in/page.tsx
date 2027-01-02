import type { Metadata } from "next";
import { ApplicationBody } from "@sharadox/sharadox-design-web-library/application-body";
import { SignInNotice } from "@sharadox/sharadox-web-library/component/sign-in-notice";
import type { Locale } from "@sharadox/sharadox-web-library/content/locale/type";
import { sitePage } from "@sharadox/sharadox-web-library/content/page";
import { SIGN_IN_PATH } from "@sharadox/sharadox-web-library/content/sign-in";
import { siteMetadata } from "@sharadox/sharadox-web-library/utility/site-metadata";

export async function generateMetadata({ params }: PageProps<"/[locale]/sign-in">): Promise<Metadata> {
  const locale = (await params).locale as Locale;
  const { title, description } = sitePage(locale, SIGN_IN_PATH)!;
  return siteMetadata({ locale, path: SIGN_IN_PATH, title: title!, description: description! });
}

/** Where the header's Account button leads, signed out: the Sharadox Account is coming (no account on sharadox.com yet). */
export default async function SignIn({ params }: PageProps<"/[locale]/sign-in">) {
  const locale = (await params).locale as Locale;
  return (
    <ApplicationBody>
      <SignInNotice locale={locale} />
    </ApplicationBody>
  );
}
