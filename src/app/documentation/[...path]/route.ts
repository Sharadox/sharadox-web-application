import { documentationMarkdownResponse } from "@sharadox/sharadox-web-application/utility/documentation-markdown-response";

export const dynamic = "force-static";

/**
 * None at build (a deployment holds at most 15,000 files): each page's Markdown is written on its first request, then
 * kept until the next deployment; an address that is no page is not found.
 */
export const generateStaticParams = (): { path: string[] }[] => [];

/** A documentation page in Markdown, for AI assistants (listed in llms.txt), at its address with `.md`. */
export async function GET(_request: Request, { params }: RouteContext<"/documentation/[...path]">) {
  const { path } = await params;
  return documentationMarkdownResponse(`/documentation/${path.join("/").replace(/\.md$/, "")}`);
}
