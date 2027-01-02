import { expect, test } from "vitest";
import { documentationMarkdownResponse } from "@sharadox/sharadox-web-application/utility/documentation-markdown-response";

test("a documentation page's Markdown, as Markdown in UTF-8", async () => {
  const response = documentationMarkdownResponse("/documentation/icon-web-library");
  expect(response.status).toBe(200);
  expect(response.headers.get("content-type")).toBe("text/markdown; charset=utf-8");
  expect(await response.text()).toMatch(/^# @sharadox\/icon-web-library\n\n> /);
});

test("not found for an address with no documentation page", async () => {
  const response = documentationMarkdownResponse("/documentation/missing");
  expect(response.status).toBe(404);
});
