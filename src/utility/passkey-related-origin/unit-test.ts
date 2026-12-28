import { expect, test } from "vitest";
import {
  passkeyRelatedOrigins,
  passkeyRelatedOriginsGet,
} from "@sharadox/sharadox-web-application/utility/passkey-related-origin";

test("production lists only production's micaelpires.com origins", () => {
  expect(passkeyRelatedOrigins({ VERCEL_ENV: "production", VERCEL_GIT_COMMIT_REF: "index" })).toEqual([
    "https://application.micaelpires.com",
    "https://account.micaelpires.com",
    "https://micaelpires.com",
  ]);
});

test("development lists development's micaelpires.com origins", () => {
  expect(passkeyRelatedOrigins({ VERCEL_ENV: "preview", VERCEL_GIT_COMMIT_REF: "development" })).toEqual([
    "https://development.application.micaelpires.com",
    "https://development.account.micaelpires.com",
    "https://development.micaelpires.com",
  ]);
});

test("a feature branch lists that branch's micaelpires.com origins", () => {
  expect(
    passkeyRelatedOrigins({ VERCEL_ENV: "preview", VERCEL_GIT_COMMIT_REF: "passkey-related-origins.development" }),
  ).toEqual([
    "https://passkey-related-origins.development.application.micaelpires.com",
    "https://passkey-related-origins.development.account.micaelpires.com",
    "https://passkey-related-origins.development.micaelpires.com",
  ]);
});

test("outside Vercel, and on a branch without a subdomain, the list is production's", () => {
  const production = passkeyRelatedOrigins({ VERCEL_ENV: "production", VERCEL_GIT_COMMIT_REF: "index" });
  expect(passkeyRelatedOrigins({})).toEqual(production);
  expect(passkeyRelatedOrigins({ VERCEL_ENV: "preview", VERCEL_GIT_COMMIT_REF: "something-else" })).toEqual(production);
});

test("the file answers the list as JSON, briefly cacheable, without cookies", async () => {
  const response = passkeyRelatedOriginsGet({ VERCEL_ENV: "preview", VERCEL_GIT_COMMIT_REF: "development" });
  expect(response.status).toBe(200);
  expect(response.headers.get("content-type")).toBe("application/json");
  expect(response.headers.get("cache-control")).toBe("public, max-age=300");
  expect(response.headers.get("set-cookie")).toBeNull();
  expect(await response.json()).toEqual({
    origins: passkeyRelatedOrigins({ VERCEL_ENV: "preview", VERCEL_GIT_COMMIT_REF: "development" }),
  });
});
