import { documentationMarkdown } from "@sharadox/sharadox-web-library/utility/documentation-markdown";

/**
 * A documentation page's Markdown as a response (`text/markdown`), by its address after the locale; 404 for an
 * address with no documentation page.
 *
 * @example
 * export const GET = () => documentationMarkdownResponse("/documentation");
 */
export function documentationMarkdownResponse(path: string): Response {
  const markdown = documentationMarkdown(path);
  if (markdown === undefined) return new Response("Not found.\n", { status: 404 });
  return new Response(markdown, { headers: { "content-type": "text/markdown; charset=utf-8" } });
}
