import { documentationMarkdownResponse } from "@sharadox/sharadox-web-application/utility/documentation-markdown-response";

export const dynamic = "force-static";

/** The documentation's overview in Markdown, for AI assistants (listed in llms.txt). */
export const GET = () => documentationMarkdownResponse("/documentation");
