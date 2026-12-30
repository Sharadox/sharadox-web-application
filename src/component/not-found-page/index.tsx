"use client";
import { usePathname } from "next/navigation";
import { ApplicationBody } from "@sharadox/sharadox-design-web-library/application-body";
import { NotFound } from "@sharadox/sharadox-web-library/component/not-found";
import { ServiceIndex } from "@sharadox/sharadox-web-library/component/service-index";
import { LOCALES } from "@sharadox/sharadox-web-library/content/locale";
import type { NotFoundPageProperties } from "@sharadox/sharadox-web-application/component/not-found-page/type";

/**
 * The 404 page's content, in the site's layout (`SiteLayout`, around it in the `[locale]` layout and the global 404).
 * Not-found pages get no route parameters, so the language comes from the address: its first segment when it is a
 * published locale, otherwise the default.
 */
export function NotFoundPage({ path }: NotFoundPageProperties) {
  const current = usePathname();
  const address = path ?? current ?? "/";
  const { locale } = LOCALES.splitPath(address);
  return (
    <ApplicationBody>
      <NotFound locale={locale} path={address} />
      <ServiceIndex locale={locale} base={`/${locale}`} />
    </ApplicationBody>
  );
}
