// @vitest-environment node
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { shareDetails } from "./share-details";

const notionEndpoint = "https://api.notion.com/v1/pages";
const resendEndpoint = "https://api.resend.com/emails";
const notionUrl = "https://www.notion.so/contact-123";
const contact = { name: "Alex Kim", email: "alex@example.com" };
const dataSourceId = "00000000-0000-0000-0000-000000000000";
const fetchMock = vi.fn<typeof fetch>();

function mockNotionSuccess() {
  fetchMock.mockResolvedValueOnce(Response.json({ object: "page", url: notionUrl }));
}

function mockResendSuccess() {
  fetchMock.mockResolvedValueOnce(Response.json({ id: "email-123" }));
}

function requestBody(index: number): unknown {
  const body = fetchMock.mock.calls[index]?.[1]?.body;
  if (typeof body !== "string") throw new Error("Expected a JSON request body.");
  return JSON.parse(body) as unknown;
}

function configureNotion() {
  vi.stubEnv("NOTION_TOKEN", "test-notion-token");
  vi.stubEnv("NOTION_DATA_SOURCE_ID", dataSourceId);
}

function configureEmail() {
  vi.stubEnv("RESEND_API_KEY", "test-resend-key");
  vi.stubEnv("NOTIFY_FROM", "contact@example.com");
  vi.stubEnv("NOTIFY_TO", "owner@example.com");
}

beforeEach(() => {
  fetchMock.mockReset();
  vi.stubGlobal("fetch", fetchMock);
  for (const name of [
    "NOTION_TOKEN",
    "NOTION_DATA_SOURCE_ID",
    "RESEND_API_KEY",
    "NOTIFY_FROM",
    "NOTIFY_TO",
    "E2E_FAKE_SERVICES",
  ]) {
    vi.stubEnv(name, "");
  }
  vi.spyOn(console, "error").mockImplementation(() => {});
});

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});

describe("shareDetails with Notion and email set up", () => {
  beforeEach(() => {
    configureNotion();
    configureEmail();
  });

  it("creates the Notion row, then emails the owner with a link to it", async () => {
    mockNotionSuccess();
    mockResendSuccess();

    await expect(shareDetails({
      ...contact,
      name: "  Alex Kim  ",
      phone: "+44 20 7946 0958",
      company: "Example Co",
      role: "Owner",
      note: "At the conference",
      leaveBlank: "",
    })).resolves.toEqual({ ok: true });

    expect(fetchMock).toHaveBeenNthCalledWith(1, notionEndpoint, expect.objectContaining({ method: "POST" }));
    expect(requestBody(0)).toEqual({
      parent: { type: "data_source_id", data_source_id: dataSourceId },
      properties: {
        Name: { title: [{ text: { content: "Alex Kim" } }] },
        Email: { email: "alex@example.com" },
        Phone: { phone_number: "+44 20 7946 0958" },
        Company: { rich_text: [{ text: { content: "Example Co" } }] },
        Role: { rich_text: [{ text: { content: "Owner" } }] },
        Note: { rich_text: [{ text: { content: "At the conference" } }] },
      },
    });
    expect(fetchMock).toHaveBeenNthCalledWith(2, resendEndpoint, expect.objectContaining({ method: "POST" }));
    expect(requestBody(1)).toEqual({
      from: "contact@example.com",
      to: ["owner@example.com"],
      reply_to: "alex@example.com",
      subject: "New contact: Alex Kim",
      html: expect.stringContaining(`<a href="${notionUrl}">Open in Notion</a>`),
    });
  });

  it("leaves blank optional fields out of the Notion row", async () => {
    mockNotionSuccess();
    mockResendSuccess();

    await shareDetails({ ...contact, phone: "", company: "", role: "", note: "" });

    expect(requestBody(0)).toEqual({
      parent: { type: "data_source_id", data_source_id: dataSourceId },
      properties: {
        Name: { title: [{ text: { content: "Alex Kim" } }] },
        Email: { email: "alex@example.com" },
      },
    });
  });

  it("escapes the submitted values in the email and removes line breaks from the subject", async () => {
    mockNotionSuccess();
    mockResendSuccess();

    await shareDetails({ name: "Alex & <Kim>\r\nTeam", email: "o'neil@example.com", note: "Met at <a>" });

    expect(requestBody(1)).toMatchObject({ subject: "New contact: Alex & <Kim>Team" });
    for (const escaped of ["Alex &amp; &lt;Kim&gt;", "o&#39;neil@example.com", "Met at &lt;a&gt;"]) {
      expect(requestBody(1)).toMatchObject({ html: expect.stringContaining(escaped) });
    }
  });

  it("still succeeds when Notion fails and the email is sent", async () => {
    fetchMock.mockResolvedValueOnce(new Response(null, { status: 500 }));
    mockResendSuccess();

    await expect(shareDetails(contact)).resolves.toEqual({ ok: true });
    expect(requestBody(1)).toMatchObject({ html: expect.not.stringContaining("Open in Notion") });
  });

  it("still succeeds when the email fails and the Notion row exists", async () => {
    mockNotionSuccess();
    fetchMock.mockResolvedValueOnce(new Response(null, { status: 500 }));

    await expect(shareDetails(contact)).resolves.toEqual({ ok: true });
  });

  it("reports the form as unavailable when both fail", async () => {
    fetchMock.mockResolvedValue(new Response(null, { status: 500 }));

    await expect(shareDetails(contact)).resolves.toEqual({ ok: false, reason: "unavailable" });
  });

  it.each(["https://example.com", " "])("silently drops a filled spam trap (%j)", async (leaveBlank) => {
    await expect(shareDetails({ ...contact, leaveBlank })).resolves.toEqual({ ok: true });
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("returns field errors for invalid input without calling either service", async () => {
    const result = await shareDetails({ name: "", email: "not-an-email" });

    expect(result).toMatchObject({ ok: false, reason: "invalid" });
    expect(fetchMock).not.toHaveBeenCalled();
  });
});

describe("shareDetails with one service set up", () => {
  it("only emails when Notion is not set up", async () => {
    configureEmail();
    mockResendSuccess();

    await expect(shareDetails(contact)).resolves.toEqual({ ok: true });
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(fetchMock).toHaveBeenCalledWith(resendEndpoint, expect.anything());
  });

  it("only writes to Notion when email is not set up", async () => {
    configureNotion();
    mockNotionSuccess();

    await expect(shareDetails(contact)).resolves.toEqual({ ok: true });
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(fetchMock).toHaveBeenCalledWith(notionEndpoint, expect.anything());
  });
});

describe("shareDetails with nothing set up", () => {
  it("reports the form as unavailable and explains why in the server log", async () => {
    await expect(shareDetails(contact)).resolves.toEqual({ ok: false, reason: "unavailable" });
    expect(fetchMock).not.toHaveBeenCalled();
    expect(console.error).toHaveBeenCalledWith(expect.stringContaining("SETUP.md"));
  });
});
