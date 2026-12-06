import { fileRoute } from "@sharadox/metadata-web-library/route";

export const dynamic = "force-static";

/** The license's English translation, as published in the repository (source/license/english.md). */
export const { GET } = fileRoute("source/license/english.md");
