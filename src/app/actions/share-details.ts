"use server";

import { z } from "zod";
import { contactSchema, type ContactInput } from "@/lib/contact-schema";
import { isE2eFake } from "@/lib/server/e2e-fake";
import { createContact, isNotionConfigured } from "@/lib/server/notion";
import { isEmailConfigured, notifyOwner } from "@/lib/server/notify";

export type ShareResult =
  | { ok: true }
  | { ok: false; reason: "invalid"; fieldErrors: Partial<Record<keyof ContactInput, string>> }
  | { ok: false; reason: "unavailable" };

/**
 * Saves a visitor's details. It writes to Notion and emails you through
 * Resend, using whichever of the two is set up. A submission counts as
 * received when at least one of them succeeds.
 */
export async function shareDetails(input: ContactInput): Promise<ShareResult> {
  const parsed = contactSchema.safeParse(input);
  if (!parsed.success) {
    const { fieldErrors } = z.flattenError(parsed.error);
    return {
      ok: false,
      reason: "invalid",
      fieldErrors: Object.fromEntries(
        Object.entries(fieldErrors).map(([field, messages]) => [field, messages[0]]),
      ),
    };
  }

  const { leaveBlank, ...details } = parsed.data;
  if (leaveBlank) return { ok: true };

  const fake = isE2eFake();
  const useNotion = fake || isNotionConfigured();
  const useEmail = fake || isEmailConfigured();
  if (!useNotion && !useEmail) {
    console.error(
      "The contact form has nowhere to send details. Set the Resend or Notion environment variables (see SETUP.md).",
    );
    return { ok: false, reason: "unavailable" };
  }

  let notionUrl: string | null = null;
  if (useNotion) {
    try {
      notionUrl = (await createContact(details)).url;
    } catch (error) {
      console.error("Could not create the Notion contact.", error instanceof Error ? error.message : "Unknown error.");
    }
  }

  if (useEmail) {
    try {
      await notifyOwner(details, notionUrl);
      return { ok: true };
    } catch (error) {
      console.error("Could not send the contact email.", error instanceof Error ? error.message : "Unknown error.");
    }
  }

  return notionUrl === null ? { ok: false, reason: "unavailable" } : { ok: true };
}
