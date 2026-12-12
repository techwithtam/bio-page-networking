import {
  ArrowUpRight,
  BookOpen,
  Briefcase,
  CalendarDays,
  Globe,
  Mail,
  Newspaper,
  ShoppingBag,
  type LucideIcon,
} from "lucide-react";
import type { LinkGroup, ProfileLinkIcon } from "@/data/profile";

const ICONS: Record<ProfileLinkIcon, LucideIcon> = {
  website: Globe,
  calendar: CalendarDays,
  email: Mail,
  newsletter: Newspaper,
  library: BookOpen,
  shop: ShoppingBag,
  portfolio: Briefcase,
};

export function LinkSection({ group }: { group: LinkGroup }) {
  const headingId = `${group.id}-heading`;
  return (
    <section id={group.id} aria-labelledby={headingId} className="flex flex-col gap-3">
      <h2 id={headingId} className="label-mono px-1 text-[color:var(--c-text-muted)]">
        {group.heading}
      </h2>
      <ul className="glass overflow-hidden rounded-2xl">
        {group.links.map((link, index) => {
          const Icon = link.icon ? ICONS[link.icon] : null;
          return (
            <li
              key={link.href + link.label}
              className={index > 0 ? "border-t border-[color:var(--c-border-soft)]" : undefined}
            >
              <a
                href={link.href}
                className="group flex min-h-16 items-center gap-4 px-4 py-3 transition-colors hover:bg-[color:var(--c-surface-hover)]"
              >
                {Icon ? (
                  <span
                    aria-hidden="true"
                    style={{ "--chip-delay": `${index * -2.3}s` } as React.CSSProperties}
                    className="icon-chip grid size-10 shrink-0 place-items-center rounded-xl bg-[color:var(--c-field)] text-[color:var(--c-primary)] shadow-[var(--c-chip-shadow)]"
                  >
                    <Icon className="size-5" strokeWidth={1.8} />
                  </span>
                ) : null}
                <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                  <span className="text-base font-semibold text-[color:var(--c-text)]">{link.label}</span>
                  {link.description ? (
                    <span className="text-sm leading-6 text-[color:var(--c-text-secondary)]">
                      {link.description}
                    </span>
                  ) : null}
                </span>
                <ArrowUpRight
                  aria-hidden="true"
                  className="size-5 shrink-0 text-[color:var(--c-text-muted)] transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-[color:var(--c-primary)]"
                />
              </a>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
