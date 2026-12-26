import { beforeEach, expect, test, vi } from "vitest";

const sendMessage = vi.fn(async () => ({ status: "sent" as const }));
const forwarded = { value: null as string | null };
vi.mock("@sharadox/sharadox-web-library/action/contact-send", () => ({ sendContact: sendMessage }));
vi.mock("next/headers", () => ({ headers: async () => ({ get: () => forwarded.value }) }));
const { sendContact } = await import("@sharadox/sharadox-web-application/action/contact-send");

beforeEach(() => sendMessage.mockClear());

test("sends with the visitor's address, the first one of a proxied request", async () => {
  forwarded.value = " 1.2.3.4 , 10.0.0.1";
  const form = new FormData();
  expect(await sendContact({ status: "idle" }, form)).toEqual({ status: "sent" });
  expect(sendMessage).toHaveBeenCalledWith(form, "1.2.3.4");
});

test("uses 'unknown' when the address is missing", async () => {
  forwarded.value = null;
  await sendContact({ status: "idle" }, new FormData());
  expect(sendMessage).toHaveBeenLastCalledWith(expect.any(FormData), "unknown");
});
