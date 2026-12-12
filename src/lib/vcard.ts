import { Buffer } from "node:buffer";
import type { Profile } from "../data/profile";

const CRLF = "\r\n";
const MAX_LINE_OCTETS = 75;

export function escapeVCardValue(value: string): string {
  return value
    .replaceAll("\\", "\\\\")
    .replaceAll(",", "\\,")
    .replaceAll(";", "\\;")
    .replace(/\r\n|\r|\n/g, "\\n");
}

function foldLine(line: string): string {
  let folded = "";
  let lineOctets = 0;

  for (const character of line) {
    const characterOctets = Buffer.byteLength(character, "utf8");
    if (lineOctets + characterOctets > MAX_LINE_OCTETS) {
      folded += `${CRLF} `;
      lineOctets = 1;
    }
    folded += character;
    lineOctets += characterOctets;
  }

  return folded;
}

export type VCardPhoto = { base64: string; type: "JPEG" | "PNG" };

export function buildVCard(p: Profile, photo?: VCardPhoto): string {
  const { name, givenName, familyName, organization, title, phone, email, url } = p;
  const lines = [
    "BEGIN:VCARD",
    "VERSION:3.0",
    `N:${escapeVCardValue(familyName)};${escapeVCardValue(givenName)};;;`,
    `FN:${escapeVCardValue(name)}`,
    `ORG:${escapeVCardValue(organization)}`,
  ];

  if (title) {
    lines.push(`TITLE:${escapeVCardValue(title)}`);
  }

  if (phone) {
    lines.push(`TEL;TYPE=CELL:${escapeVCardValue(phone)}`);
  }

  lines.push(
    `EMAIL;TYPE=INTERNET:${escapeVCardValue(email)}`,
    `URL:${escapeVCardValue(url)}`,
  );

  if (photo) {
    lines.push(`PHOTO;ENCODING=b;TYPE=${photo.type}:${photo.base64}`);
  }

  lines.push("END:VCARD");
  return lines.map(foldLine).join(CRLF) + CRLF;
}
