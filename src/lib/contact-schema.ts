import { z } from "zod";

export type ContactInput = {
  name: string;
  email: string;
  phone?: string;
  company?: string;
  role?: string;
  note?: string;
  leaveBlank?: string;
};

function emptyToUndefined(value: string | undefined): string | undefined {
  return value === "" ? undefined : value;
}

export const contactSchema: z.ZodType<ContactInput, ContactInput> = z.object({
  name: z.string({ error: "Enter your name." }).trim()
    .min(1, "Enter your name.")
    .max(120, "Enter a name with 120 characters or fewer."),
  email: z.string({ error: "Enter a valid email address." }).trim()
    .pipe(z.email({ error: "Enter a valid email address." })
      .max(254, "Enter an email address with 254 characters or fewer.")),
  phone: z.string({ error: "Enter a phone number." })
    .max(40, "Enter a phone number with 40 characters or fewer.")
    .optional().transform(emptyToUndefined),
  company: z.string({ error: "Enter a company name." })
    .max(120, "Enter a company name with 120 characters or fewer.")
    .optional().transform(emptyToUndefined),
  role: z.string({ error: "Enter your role." })
    .max(120, "Enter a role with 120 characters or fewer.")
    .optional().transform(emptyToUndefined),
  note: z.string({ error: "Enter a note." })
    .max(500, "Shorten your note to 500 characters or fewer.")
    .optional().transform(emptyToUndefined),
  leaveBlank: z.string({ error: "Leave this field empty." }).optional().transform(emptyToUndefined),
});
