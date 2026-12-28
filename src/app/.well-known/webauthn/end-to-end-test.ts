import { expect, test } from "@sharadox/test-web-library/end-to-end-test";

test("the passkey related origins file answers JSON at its standard address, without a locale redirect", async ({
  request,
}) => {
  const response = await request.get("/.well-known/webauthn", { maxRedirects: 0 });
  expect(response.status()).toBe(200);
  expect(response.headers()["content-type"]).toBe("application/json");
  expect(response.headers()["set-cookie"]).toBeUndefined();
  // Outside Vercel the list is production's.
  expect(await response.json()).toEqual({
    origins: ["https://application.micaelpires.com", "https://account.micaelpires.com", "https://micaelpires.com"],
  });
});
