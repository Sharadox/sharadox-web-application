import { documentationMarkdownPaths } from "@sharadox/sharadox-web-library/utility/documentation-markdown";
import { documentationMarkdownResponse } from "@sharadox/sharadox-web-application/utility/documentation-markdown-response";

export const dynamic = "force-static";
export const dynamicParams = false;

/** Every documentation page's Markdown address but the overview's: `/documentation/<page>.md`. */
export const generateStaticParams = () =>
  documentationMarkdownPaths()
    .filter((path) => path !== "/documentation")
    .map((path) => ({ path: `${path.slice("/documentation/".length)}.md`.split("/") }));

/** A documentation page in Markdown, for AI assistants (listed in llms.txt), at its address with `.md`. */
export async function GET(_request: Request, { params }: RouteContext<"/documentation/[...path]">) {
  const { path } = await params;
  return documentationMarkdownResponse(`/documentation/${path.join("/").replace(/\.md$/, "")}`);
}
