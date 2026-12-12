import { describe, expect, it } from "vitest";
import { z } from "zod";
import { contactSchema } from "./contact-schema";

const validContact = { name: "Alex Kim", email: "alex@example.com" };

describe("contactSchema", () => {
  it("parses a minimal submission and trims the name", () => {
    expect(contactSchema.parse({ ...validContact, name: "  Alex Kim  " })).toEqual(
      validContact,
    );
  });

  it.each([
    ["missing name", { email: validContact.email }, "name", "Enter your name."],
    ["whitespace-only name", { ...validContact, name: "  " }, "name", "Enter your name."],
    ["invalid email", { ...validContact, email: "alex@" }, "email", "Enter a valid email address."],
  ] as const)("returns a field error for a %s", (_, input, field, message) => {
    const result = contactSchema.safeParse(input);

    expect(result.success).toBe(false);
    if (!result.success) {
      expect(z.flattenError(result.error).fieldErrors[field]).toEqual([message]);
    }
  });

  it.each(["360-555-0100", "+1 (360) 555 0100", "+44 20 7946 0958"])(
    "preserves the phone number %s as entered",
    (phone) => {
      expect(contactSchema.parse({ ...validContact, phone }).phone).toBe(phone);
    },
  );

  it.each([
    ["name", "a".repeat(121), "Enter a name with 120 characters or fewer."],
    ["email", `${"a".repeat(64)}@${"b".repeat(63)}.${"c".repeat(63)}.${"d".repeat(60)}.com`, "Enter an email address with 254 characters or fewer."],
    ["phone", "1".repeat(41), "Enter a phone number with 40 characters or fewer."],
    ["company", "a".repeat(121), "Enter a company name with 120 characters or fewer."],
    ["role", "a".repeat(121), "Enter a role with 120 characters or fewer."],
    ["note", "a".repeat(501), "Shorten your note to 500 characters or fewer."],
  ] as const)("rejects %s beyond its length limit", (field, value, message) => {
    const result = contactSchema.safeParse({ ...validContact, [field]: value });

    expect(result.success).toBe(false);
    if (!result.success) {
      expect(z.flattenError(result.error).fieldErrors[field]).toContain(message);
    }
  });

  it("treats empty optional fields as absent", () => {
    const result = contactSchema.parse({
      ...validContact,
      phone: "",
      company: "",
      role: "",
      note: "",
      leaveBlank: "",
    });

    expect(result).toEqual(validContact);
  });

  it("accepts an email with surrounding spaces from phone autofill and trims it", () => {
    const result = contactSchema.safeParse({ name: "Ada", email: " ada@example.com " });
    expect(result.success).toBe(true);
    if (result.success) expect(result.data.email).toBe("ada@example.com");
  });
});
