export interface NotFoundPageProperties {
  /** The address that wasn't found; the current one by default. */
  path?: string;
  /** The account site on this deployment's branch (`branchAddress(SITE.accountUrl)`), for the bar's account. */
  accountAddress: string;
}
