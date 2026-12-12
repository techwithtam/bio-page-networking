import { readFileSync } from "node:fs";
import { extname, join } from "node:path";
import { profile } from "@/data/profile";
import { buildVCard, type VCardPhoto } from "@/lib/vcard";

function loadPhoto(): VCardPhoto | undefined {
  if (!profile.photoPath) return undefined;
  const base64 = readFileSync(join(process.cwd(), "public", profile.photoPath), "base64");
  const type = extname(profile.photoPath).toLowerCase() === ".png" ? "PNG" : "JPEG";
  return { base64, type };
}

const photo = loadPhoto();

/** The file name a phone shows for the download, such as "Jordan Lee.vcf". */
function downloadName(): string {
  const readable = `${profile.name}.vcf`;
  const ascii = readable.replace(/[^\x20-\x7e]/g, "").replace(/["\\]/g, "") || "contact.vcf";
  return `inline; filename="${ascii}"; filename*=UTF-8''${encodeURIComponent(readable)}`;
}

export function GET(): Response {
  return new Response(buildVCard(profile, photo), {
    headers: {
      "Content-Type": "text/vcard; charset=utf-8",
      "Content-Disposition": downloadName(),
    },
  });
}
