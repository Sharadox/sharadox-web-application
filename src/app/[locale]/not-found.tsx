import type { Metadata } from "next";
import { NotFoundPage } from "@sharadox/sharadox-web-application/component/not-found-page";
import { branchAddress } from "@sharadox/metadata-web-library/branch-address";
import { SITE } from "@sharadox/sharadox-web-library/content/site";

export const metadata: Metadata = { title: "404" };

export default function NotFound() {
  return <NotFoundPage accountAddress={branchAddress(SITE.accountUrl)} />;
}
