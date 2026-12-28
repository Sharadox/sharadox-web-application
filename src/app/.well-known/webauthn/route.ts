import { passkeyRelatedOriginsGet } from "@sharadox/sharadox-web-application/utility/passkey-related-origin";

export const dynamic = "force-static";

/** The origins that may use sharadox.com's passkeys (WebAuthn Related Origin Requests), on this branch. */
export function GET(): Response {
  return passkeyRelatedOriginsGet();
}
