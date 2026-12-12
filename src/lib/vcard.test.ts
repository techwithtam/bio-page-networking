import { Buffer } from "node:buffer";
import { describe, expect, it } from "vitest";
import { profile } from "../data/profile";
import { buildVCard, escapeVCardValue } from "./vcard";

const sampleContact = {
  ...profile,
  name: "Sam Rivera",
  givenName: "Sam",
  familyName: "Rivera",
  organization: "Rivera Studio",
  title: "Founder",
  phone: "+1-360-555-0100",
  email: "sam@example.com",
  url: "https://sam.example.com",
};

describe("buildVCard", () => {
  it("writes a vCard 3.0 with CRLF line endings", () => {
    const card = buildVCard(sampleContact);

    expect(card.startsWith("BEGIN:VCARD\r\nVERSION:3.0\r\n")).toBe(true);
    expect(card.endsWith("END:VCARD\r\n")).toBe(true);
    expect(card.replaceAll("\r\n", "")).not.toMatch(/[\r\n]/);
  });

  it("includes the profile's contact fields", () => {
    expect(buildVCard(sampleContact).split("\r\n")).toEqual(
      expect.arrayContaining([
        "N:Rivera;Sam;;;",
        "FN:Sam Rivera",
        "ORG:Rivera Studio",
        "TITLE:Founder",
        "TEL;TYPE=CELL:+1-360-555-0100",
        "EMAIL;TYPE=INTERNET:sam@example.com",
        "URL:https://sam.example.com",
      ]),
    );
  });

  it("omits an empty title, an empty phone and an absent photo", () => {
    const card = buildVCard({ ...sampleContact, title: "", phone: "" });

    expect(card).not.toContain("\r\nTITLE:");
    expect(card).not.toContain("\r\nTEL;");
    expect(card).not.toContain("\r\nPHOTO;");
  });

  it("labels a PNG photo as PNG", () => {
    const card = buildVCard(sampleContact, { base64: "QUJD", type: "PNG" });

    expect(card).toContain("\r\nPHOTO;ENCODING=b;TYPE=PNG:QUJD\r\n");
  });

  it("keeps punctuation and line breaks inside the name fields", () => {
    const card = buildVCard({
      ...sampleContact,
      name: "Rivera, Sam; A\r\nNOTE:B\rC\nD\\",
      givenName: "Sam; A\nB",
      familyName: "Rivera, Jr.",
    });

    expect(card.split("\r\n")).toEqual(
      expect.arrayContaining([
        "N:Rivera\\, Jr.;Sam\\; A\\nB;;;",
        "FN:Rivera\\, Sam\\; A\\nNOTE:B\\nC\\nD\\\\",
      ]),
    );
    expect(card).not.toContain("\r\nNOTE:");
  });

  it("embeds the JPEG and folds the Base64 onto lines of at most 75 octets", () => {
    const photoBase64 = "QUJD".repeat(64);
    const card = buildVCard(sampleContact, { base64: photoBase64, type: "JPEG" });

    expect(card).toMatch(/\r\nPHOTO;ENCODING=b;TYPE=JPEG:[A-Z]+\r\n /);
    expect(card.replaceAll("\r\n ", "")).toContain(
      `\r\nPHOTO;ENCODING=b;TYPE=JPEG:${photoBase64}\r\n`,
    );
    for (const line of card.split("\r\n")) {
      expect(Buffer.byteLength(line, "utf8")).toBeLessThanOrEqual(75);
    }
  });

  it("counts UTF-8 octets without splitting a character across lines", () => {
    const prefix = "a".repeat(71);
    const middle = `é${"a".repeat(70)}`;
    const card = buildVCard({ ...sampleContact, name: `${prefix}${middle}😀` });

    expect(card).toContain(`\r\nFN:${prefix}\r\n ${middle}\r\n 😀\r\n`);
  });
});

describe("escapeVCardValue", () => {
  it("escapes commas, semicolons, newlines, and backslashes", () => {
    expect(escapeVCardValue("Rivera, Sam; A\nB\\")).toBe(
      "Rivera\\, Sam\\; A\\nB\\\\",
    );
  });
});
