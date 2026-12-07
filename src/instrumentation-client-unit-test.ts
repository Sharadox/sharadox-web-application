import { expect, test, vi } from "vitest";

const protectForms = vi.fn();
vi.mock("@sharadox/form-web-library/form-protect", () => ({ protectForms }));

test("protects the contact form's submissions with BotID: the home page in each language, where its action posts", async () => {
  await import("@sharadox/sharadox-web-application/instrumentation-client");
  expect(protectForms).toHaveBeenCalledExactlyOnceWith(["/en", "/pt"]);
});
