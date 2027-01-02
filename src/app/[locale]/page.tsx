import { sendContact } from "@sharadox/sharadox-web-application/action/contact-send";
import { About } from "@sharadox/sharadox-web-library/component/about";
import { Capability } from "@sharadox/sharadox-web-library/component/capability";
import { Contact } from "@sharadox/sharadox-web-library/component/contact";
import { Faq } from "@sharadox/sharadox-web-library/component/faq";
import { Hero } from "@sharadox/sharadox-web-library/component/hero";
import { Marquee } from "@sharadox/sharadox-web-library/component/marquee";
import { Portfolio } from "@sharadox/sharadox-web-library/component/portfolio";
import { Process } from "@sharadox/sharadox-web-library/component/process";
import { ServiceIndex } from "@sharadox/sharadox-web-library/component/service-index";
import { ServiceUnlisted } from "@sharadox/sharadox-web-library/component/service-unlisted";
import { Services } from "@sharadox/sharadox-web-library/component/services";
import type { Locale } from "@sharadox/sharadox-web-library/content/locale/type";
import { ApplicationBody } from "@sharadox/sharadox-design-web-library/application-body";
import { SiteOutline } from "@sharadox/sharadox-web-library/component/site-outline";
import { homeOutline } from "@sharadox/sharadox-web-library/content/home-outline";

// Only the languages (and pages) built: the locale layout leaves it to each segment.
export const dynamicParams = false;

// The home page's metadata is the site's own (see the layout).
export { generateMetadata } from "@sharadox/sharadox-web-application/app/[locale]/layout";

export default async function Page({ params }: PageProps<"/[locale]">) {
  const locale = (await params).locale as Locale;
  return (
    <ApplicationBody end={<SiteOutline locale={locale} items={homeOutline(locale)} />}>
      <Hero locale={locale} />
      <ServiceIndex locale={locale} />
      <About locale={locale} />
      <Services locale={locale} />
      <Capability locale={locale} />
      <ServiceUnlisted locale={locale} />
      <Marquee />
      <Portfolio locale={locale} />
      <Process locale={locale} />
      <Faq locale={locale} />
      <Contact locale={locale} action={sendContact} />
    </ApplicationBody>
  );
}
