"use server";
import { sendContact as sendMessage } from "@sharadox/sharadox-web-library/action/contact-send";
import type { ContactState } from "@sharadox/sharadox-web-library/action/contact-send/type";
import { headers } from "next/headers";
import { clientAddress } from "@sharadox/web-library/request/client-address";

/** The contact form's server action: adds the visitor's ip address (for rate limiting) and sends the message. */
export async function sendContact(_: ContactState, form: FormData): Promise<ContactState> {
  const ip = clientAddress(await headers());
  return sendMessage(form, ip);
}
