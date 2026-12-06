import { expect, test, vi } from "vitest";

const protectFormSubmissions = vi.fn();
vi.mock("@sharadox/form-web-library/form-protection", () => ({ protectFormSubmissions }));

test("protects the contact form's submissions with BotID: the home page in each language, where its action posts", async () => {
  await import("@sharadox/sharadox-web-application/instrumentation-client");
  expect(protectFormSubmissions).toHaveBeenCalledExactlyOnceWith(["/en", "/pt"]);
});
