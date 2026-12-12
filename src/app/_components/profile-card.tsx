import { Download } from "lucide-react";
import Image from "next/image";
import type { Profile } from "@/data/profile";

function initials(profile: Profile): string {
  return `${profile.givenName.charAt(0)}${profile.familyName.charAt(0)}`.toUpperCase();
}

/** The contact card: a raised glass panel with who you are and the Save contact button. */
export function ProfileCard({ profile }: { profile: Profile }) {
  const avatarClass =
    "size-20 shrink-0 rounded-full shadow-[0_0_0_3px_var(--c-border),var(--c-avatar-shadow)] sm:size-[5.5rem]";

  return (
    <section
      aria-labelledby="profile-name"
      className="glass glass-raised flex flex-col gap-6 rounded-3xl p-6 sm:p-8"
    >
      <div className="flex items-center gap-4 sm:gap-5">
        {profile.photoPath ? (
          <Image
            src={profile.photoPath}
            alt=""
            width={88}
            height={88}
            sizes="88px"
            priority
            className={`${avatarClass} object-cover`}
          />
        ) : (
          <span
            aria-hidden="true"
            className={`${avatarClass} grid place-items-center bg-[color:var(--c-primary)] font-heading text-2xl text-[color:var(--c-on-primary)]`}
          >
            {initials(profile)}
          </span>
        )}
        <div className="flex min-w-0 flex-col gap-1.5">
          <h1
            id="profile-name"
            className="font-heading text-3xl leading-none tracking-[-0.02em] text-[color:var(--c-text)] sm:text-4xl"
          >
            {profile.name}
          </h1>
          <p className="label-mono text-[color:var(--c-primary)]">
            {[profile.title, profile.organization].filter(Boolean).join(", ")}
          </p>
        </div>
      </div>
      <p className="text-lg leading-7 text-[color:var(--c-text-secondary)]">{profile.tagline}</p>
      <a
        href="/contact.vcf"
        className="inline-flex min-h-13 items-center justify-center gap-2 rounded-xl bg-[color:var(--c-primary)] px-6 text-base font-semibold text-[color:var(--c-on-primary)] shadow-[var(--c-button-shadow)] transition-colors hover:bg-[color:var(--c-primary-hover)]"
      >
        <Download aria-hidden="true" className="size-5" />
        Save contact
      </a>
    </section>
  );
}
