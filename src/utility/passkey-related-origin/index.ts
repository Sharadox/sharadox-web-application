import { branchAddress } from "@sharadox/metadata-web-library/branch-address";
import type { BranchEnvironment } from "@sharadox/metadata-web-library/branch-address/type";

/** The micaelpires.com sites that sign in with passkeys made for sharadox.com, in production. */
const MICAEL_PIRES_ORIGINS = [
  "https://application.micaelpires.com",
  "https://account.micaelpires.com",
  "https://micaelpires.com",
] as const;

/**
 * The origins allowed to use passkeys whose relying party is sharadox.com (WebAuthn Level 3 Related Origin
 * Requests): the micaelpires.com sites on this deployment's own branch, taken from Vercel's build variables, never
 * from a request's Host, so production never trusts a preview.
 *
 * @example
 * passkeyRelatedOrigins({ VERCEL_ENV: "preview", VERCEL_GIT_COMMIT_REF: "development" })[0];
 * // "https://development.application.micaelpires.com"
 */
export function passkeyRelatedOrigins(environment: BranchEnvironment = process.env): string[] {
  return MICAEL_PIRES_ORIGINS.map((origin) => branchAddress(origin, environment));
}

/**
 * The answer of `GET /.well-known/webauthn`: `{ "origins": [...] }` as JSON, cacheable for five minutes, no cookie.
 *
 * @example
 * // src/app/.well-known/webauthn/route.ts
 * export const dynamic = "force-static";
 * export function GET() { return passkeyRelatedOriginsGet(); }
 */
export function passkeyRelatedOriginsGet(environment: BranchEnvironment = process.env): Response {
  return new Response(JSON.stringify({ origins: passkeyRelatedOrigins(environment) }), {
    headers: { "content-type": "application/json", "cache-control": "public, max-age=300" },
  });
}
