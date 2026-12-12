import type { SocialLink } from "@/data/profile";

type Platform = SocialLink["platform"];

const PLATFORM_LABELS: Record<Platform, string> = {
  linkedin: "LinkedIn",
  instagram: "Instagram",
  tiktok: "TikTok",
  youtube: "YouTube",
  substack: "Substack",
  x: "X",
  facebook: "Facebook",
  github: "GitHub",
};

const SVG_PROPS = { viewBox: "0 0 24 24", "aria-hidden": true, className: "size-5" } as const;

/* Inline brand marks, so the page needs no icon font or extra requests. */
function PlatformIcon({ platform }: { platform: Platform }) {
  switch (platform) {
    case "linkedin":
      return (
        <svg {...SVG_PROPS} fill="currentColor">
          <path d="M4.98 3.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5ZM3 9h4v12H3V9Zm6 0h3.8v1.7h.05c.53-1 1.83-2.05 3.76-2.05C20.5 8.65 22 10.3 22 13.4V21h-4v-6.7c0-1.6-.03-3.65-2.22-3.65-2.22 0-2.56 1.74-2.56 3.53V21H9V9Z" />
        </svg>
      );
    case "tiktok":
      return (
        <svg {...SVG_PROPS} fill="currentColor">
          <path d="M16.5 3a5.6 5.6 0 0 0 4.5 4.4v2.8a8.4 8.4 0 0 1-4.5-1.3v6.3a6.2 6.2 0 1 1-6.2-6.2c.3 0 .6 0 .9.1v2.9a3.4 3.4 0 1 0 2.4 3.2V3h2.4Z" />
        </svg>
      );
    case "instagram":
      return (
        <svg {...SVG_PROPS} fill="none" stroke="currentColor" strokeWidth={1.8}>
          <rect x="3.5" y="3.5" width="17" height="17" rx="5" />
          <circle cx="12" cy="12" r="3.8" />
          <circle cx="17.2" cy="6.8" r="1" fill="currentColor" stroke="none" />
        </svg>
      );
    case "youtube":
      return (
        <svg {...SVG_PROPS} fill="currentColor">
          <path d="M21.6 7.2a2.5 2.5 0 0 0-1.76-1.77C18.27 5 12 5 12 5s-6.27 0-7.84.43A2.5 2.5 0 0 0 2.4 7.2 26 26 0 0 0 2 12a26 26 0 0 0 .4 4.8 2.5 2.5 0 0 0 1.76 1.77C5.73 19 12 19 12 19s6.27 0 7.84-.43a2.5 2.5 0 0 0 1.76-1.77A26 26 0 0 0 22 12a26 26 0 0 0-.4-4.8ZM10 15V9l5.2 3-5.2 3Z" />
        </svg>
      );
    case "substack":
      return (
        <svg {...SVG_PROPS} fill="currentColor">
          <path d="M4 4h16v2.4H4V4Zm0 4.8h16V11H4V8.8Zm0 4.6 8 3.6 8-3.6V20l-8-3.6L4 20v-6.6Z" />
        </svg>
      );
    case "x":
      return (
        <svg {...SVG_PROPS} fill="currentColor">
          <path d="M17.75 3h3.07l-6.7 7.66L22 21h-6.17l-4.83-6.32L5.47 21H2.4l7.17-8.2L2 3h6.33l4.37 5.78L17.75 3Zm-1.08 16.17h1.7L7.4 4.74H5.58l11.09 14.43Z" />
        </svg>
      );
    case "facebook":
      return (
        <svg {...SVG_PROPS} fill="currentColor">
          <path d="M13.5 21v-7.5h2.53l.38-2.94H13.5V8.69c0-.85.24-1.43 1.46-1.43h1.56V4.63A20.9 20.9 0 0 0 14.25 4.5c-2.25 0-3.79 1.37-3.79 3.9v2.16H7.92v2.94h2.54V21h3.04Z" />
        </svg>
      );
    case "github":
      return (
        <svg {...SVG_PROPS} fill="currentColor">
          <path d="M12 2.5a9.5 9.5 0 0 0-3 18.52c.48.09.65-.2.65-.46v-1.6c-2.64.57-3.2-1.27-3.2-1.27-.43-1.1-1.06-1.39-1.06-1.39-.86-.59.07-.58.07-.58.95.07 1.45.98 1.45.98.85 1.45 2.22 1.03 2.76.79.09-.61.33-1.03.6-1.27-2.11-.24-4.33-1.05-4.33-4.7 0-1.04.37-1.89.98-2.55-.1-.24-.42-1.21.09-2.52 0 0 .8-.26 2.62.97a9.1 9.1 0 0 1 4.77 0c1.82-1.23 2.62-.97 2.62-.97.52 1.31.19 2.28.1 2.52.61.66.98 1.51.98 2.55 0 3.66-2.23 4.46-4.35 4.7.34.29.65.87.65 1.76v2.61c0 .26.17.56.66.46A9.5 9.5 0 0 0 12 2.5Z" />
        </svg>
      );
  }
}

/**
 * A glass dock of social icons. The hover treatment (highlight, small indicator
 * and name label) is adapted from the "Social Icons" component by jatin-yadav05
 * on 21st.dev, done in CSS so this stays a server component.
 */
export function SocialLinks({ id, links }: { id: string; links: SocialLink[] }) {
  if (links.length === 0) return null;
  return (
    <section id={id} aria-label="Social profiles" className="flex flex-col gap-3">
      <ul className="glass flex items-center gap-1 self-start rounded-2xl p-1.5">
        {links.map((link) => (
          <li key={link.platform}>
            <a
              href={link.href}
              aria-label={PLATFORM_LABELS[link.platform]}
              className="group relative grid size-12 place-items-center rounded-xl text-[color:var(--c-text-secondary)] transition-colors duration-200 hover:text-[color:var(--c-primary)] focus-visible:text-[color:var(--c-primary)]"
            >
              <span
                aria-hidden="true"
                className="absolute inset-1 scale-90 rounded-lg bg-[color:var(--c-field)] opacity-0 transition-all duration-300 ease-out group-hover:scale-100 group-hover:opacity-100 group-focus-visible:scale-100 group-focus-visible:opacity-100"
              />
              <span className="relative transition-transform duration-300 ease-out group-hover:scale-110">
                <PlatformIcon platform={link.platform} />
              </span>
              <span
                aria-hidden="true"
                className="absolute bottom-1.5 left-1/2 h-0.5 w-0 -translate-x-1/2 rounded-full bg-[color:var(--c-accent)] opacity-0 transition-all duration-300 ease-out group-hover:w-3 group-hover:opacity-100"
              />
              <span
                aria-hidden="true"
                className="pointer-events-none absolute -top-9 left-1/2 -translate-x-1/2 translate-y-1 whitespace-nowrap rounded-lg bg-[color:var(--c-primary)] px-2.5 py-1 text-xs font-semibold text-[color:var(--c-on-primary)] opacity-0 transition-all duration-300 ease-out group-hover:translate-y-0 group-hover:opacity-100"
              >
                {PLATFORM_LABELS[link.platform]}
              </span>
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}
