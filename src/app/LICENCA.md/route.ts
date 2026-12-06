import { fileRoute } from "@sharadox/metadata-web-library/route";

export const dynamic = "force-static";

/** The binding Portuguese license text, as published in the repository (source/license/portuguese.md). */
export const { GET } = fileRoute("source/license/portuguese.md");
