import type { ContactInput } from "@/lib/contact-schema";
import { isE2eFake } from "@/lib/server/e2e-fake";

function escapeHtml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

/** True when the three Resend settings are present. */
export function isEmailConfigured(): boolean {
  return Boolean(process.env.RESEND_API_KEY && process.env.NOTIFY_FROM && process.env.NOTIFY_TO);
}

/**
 * Emails you the visitor's details through Resend. Replying to the email
 * replies to the visitor.
 */
export async function notifyOwner(input: ContactInput, notionUrl: string | null): Promise<void> {
  if (isE2eFake()) return;
  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.NOTIFY_FROM;
  const to = process.env.NOTIFY_TO;
  if (!apiKey || !from || !to) throw new Error("Resend configuration is missing.");

  const fields: [label: string, value: string | undefined][] = [
    ["Name", input.name],
    ["Email", input.email],
    ["Phone", input.phone],
    ["Company", input.company],
    ["Role", input.role],
    ["Note", input.note],
  ];
  const details = fields
    .flatMap(([label, value]) => (value ? [`<dt>${label}</dt><dd>${escapeHtml(value)}</dd>`] : []))
    .join("");
  const notionLink = notionUrl ? `<p><a href="${escapeHtml(notionUrl)}">Open in Notion</a></p>` : "";

  const signal = AbortSignal.timeout(8000);
  let response: Response;
  try {
    response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from,
        to: [to],
        reply_to: input.email,
        subject: `New contact: ${input.name}`.replace(/[\r\n]/g, ""),
        html: `<dl>${details}</dl>${notionLink}`,
      }),
      signal,
    });
  } catch {
    throw new Error(signal.aborted ? "Request timed out." : "Request failed.");
  }

  if (!response.ok) throw new Error(String(response.status));
}
