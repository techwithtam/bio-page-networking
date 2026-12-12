/**
 * Everything on your bio page comes from this one file: the page, the saved
 * contact (vCard) and the page title in search results. Change the values
 * below, save, and the page updates.
 *
 * The values shipped here describe a fictional person, Jordan Lee. A
 * production build stops with an error until the sample name, phone number
 * and example.com addresses are replaced, so the sample can never go live by
 * accident.
 */

export type ProfileLinkIcon =
  | "website"
  | "calendar"
  | "email"
  | "newsletter"
  | "library"
  | "shop"
  | "portfolio";

export type ProfileLink = {
  label: string;
  href: string;
  description?: string;
  icon?: ProfileLinkIcon;
};

export type LinkGroup = {
  /** A short id used for the page anchor, such as "work-with-me". */
  id: string;
  heading: string;
  links: ProfileLink[];
};

export type SocialPlatform =
  | "linkedin"
  | "instagram"
  | "tiktok"
  | "youtube"
  | "substack"
  | "x"
  | "facebook"
  | "github";

export type SocialLink = {
  platform: SocialPlatform;
  href: string;
};

export type Profile = {
  /** The name as it appears on the page and in the saved contact. */
  name: string;
  givenName: string;
  familyName: string;
  title: string;
  organization: string;
  /** One or two sentences under your name. */
  tagline: string;
  /** International format, such as +15555550123. Leave empty to keep it off the saved contact. */
  phone: string;
  email: string;
  /** The address the page will live at. Used in the saved contact and in search results. */
  url: string;
  /** A square JPEG or PNG in public/, such as "/photo.jpg". Leave empty to show your initials. */
  photoPath: string;
  /** An optional logo above the card. Put the file in public/. */
  logo?: { src: string; alt: string; href: string; width: number; height: number };
  linkGroups: LinkGroup[];
  socials: SocialLink[];
  contactForm: {
    /** Set to false to remove the form. The form needs email or Notion set up (see SETUP.md). */
    enabled: boolean;
    heading: string;
  };
  footer: string;
};

export const profile: Profile = {
  name: "Jordan Lee",
  givenName: "Jordan",
  familyName: "Lee",
  title: "Owner",
  organization: "Lee Bookkeeping",
  tagline:
    "I keep the books for small businesses in the Pacific Northwest, so owners always know where their money is going.",
  phone: "+15555550123",
  email: "jordan@example.com",
  url: "https://jordan.example.com",
  photoPath: "",
  linkGroups: [
    {
      id: "work-with-me",
      heading: "Work with me",
      links: [
        { label: "Bookkeeping services", href: "https://example.com", icon: "website" },
        { label: "Book a call", href: "https://example.com/book", icon: "calendar" },
      ],
    },
    {
      id: "resources",
      heading: "Resources",
      links: [
        { label: "Free month-end checklist", href: "https://example.com/checklist", icon: "library" },
        { label: "Newsletter", href: "https://example.com/newsletter", icon: "newsletter" },
      ],
    },
  ],
  socials: [
    { platform: "linkedin", href: "https://www.linkedin.com/in/example" },
    { platform: "instagram", href: "https://www.instagram.com/example" },
  ],
  contactForm: {
    enabled: true,
    heading: "Contact me",
  },
  footer: "© 2026 Lee Bookkeeping",
};

/** Sample values that must not reach a live page. */
export const SAMPLE_VALUES = ["Jordan Lee", "+15555550123", "example.com"];
