import type { ContactInput } from "@/lib/contact-schema";
import { isE2eFake } from "@/lib/server/e2e-fake";

/**
 * The Notion database needs these properties, spelled exactly like this:
 * Name (title), Email (email), Phone (phone number), Company (text),
 * Role (text) and Note (text). SETUP.md walks through making it.
 */

function text(content: string) {
  return { rich_text: [{ text: { content } }] };
}

/** True when the two Notion settings are present. */
export function isNotionConfigured(): boolean {
  return Boolean(process.env.NOTION_TOKEN && process.env.NOTION_DATA_SOURCE_ID);
}

/** Adds the visitor as a row in your Notion contacts database and returns the row's URL. */
export async function createContact(input: ContactInput): Promise<{ url: string }> {
  if (isE2eFake()) return { url: "https://example.com/e2e-fake-contact" };
  const token = process.env.NOTION_TOKEN;
  const dataSourceId = process.env.NOTION_DATA_SOURCE_ID;
  if (!token || !dataSourceId) throw new Error("Notion configuration is missing.");

  const properties = {
    Name: { title: [{ text: { content: input.name } }] },
    Email: { email: input.email },
    ...(input.phone && { Phone: { phone_number: input.phone } }),
    ...(input.company && { Company: text(input.company) }),
    ...(input.role && { Role: text(input.role) }),
    ...(input.note && { Note: text(input.note) }),
  };

  const signal = AbortSignal.timeout(8000);
  let response: Response;
  try {
    response = await fetch("https://api.notion.com/v1/pages", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Notion-Version": "2025-09-03",
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        parent: { type: "data_source_id", data_source_id: dataSourceId },
        properties,
      }),
      signal,
    });
  } catch {
    throw new Error(signal.aborted ? "Request timed out." : "Request failed.");
  }

  if (!response.ok) throw new Error(String(response.status));

  const page: unknown = await response.json().catch(() => {
    throw new Error("Invalid Notion response.");
  });
  if (!page || typeof page !== "object" || !("url" in page) || typeof page.url !== "string" || !page.url) {
    throw new Error("Invalid Notion response.");
  }

  return { url: page.url };
}
