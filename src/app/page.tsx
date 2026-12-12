import Image from "next/image";
import { profile } from "@/data/profile";
import { LinkSection } from "./_components/link-section";
import { ProfileCard } from "./_components/profile-card";
import { ShareDetailsForm } from "./_components/share-details-form";
import { SocialLinks } from "./_components/social-links";

export default function BioPage() {
  const { logo } = profile;
  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-[30rem] flex-col gap-6 px-4 pb-10 pt-6 sm:px-0 sm:pt-10">
      {logo ? (
        <header className="px-1">
          <a href={logo.href} aria-label={logo.alt} className="inline-flex min-h-11 items-center rounded-md">
            <Image src={logo.src} alt={logo.alt} width={logo.width} height={logo.height} className="h-7 w-auto" />
          </a>
        </header>
      ) : null}
      <main id="main" className="flex flex-col gap-6">
        <ProfileCard profile={profile} />
        {profile.linkGroups.map((group) => (
          <LinkSection key={group.id} group={group} />
        ))}
        {profile.contactForm.enabled ? (
          <section id="contact" aria-labelledby="contact-heading" className="flex flex-col gap-3">
            <h2 id="contact-heading" className="label-mono px-1 text-[color:var(--c-text-muted)]">
              {profile.contactForm.heading}
            </h2>
            <div className="glass rounded-2xl p-5 sm:p-6">
              <ShareDetailsForm contactEmail={profile.email} />
            </div>
          </section>
        ) : null}
        <SocialLinks id="social-profiles" links={profile.socials} />
      </main>
      <footer className="mt-auto px-1 pt-4 text-sm text-[color:var(--c-text-muted)]">{profile.footer}</footer>
    </div>
  );
}
