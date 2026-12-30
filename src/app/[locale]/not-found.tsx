import type { Metadata } from "next";
import { NotFoundPage } from "@sharadox/sharadox-web-application/component/not-found-page";

export const metadata: Metadata = { title: "404" };

/** The localized 404, inside the site's layout (the `[locale]` layout's). */
export default function NotFound() {
  return <NotFoundPage />;
}
