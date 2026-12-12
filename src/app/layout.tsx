import type { Metadata } from "next";
import { IBM_Plex_Mono, Inter, Manrope } from "next/font/google";
import { profile } from "@/data/profile";
import { cn } from "@/lib/utils";
import "./globals.css";

const manrope = Manrope({
  subsets: ["latin"],
  weight: ["600", "700"],
  variable: "--font-manrope",
});

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
});

const plexMono = IBM_Plex_Mono({
  subsets: ["latin"],
  weight: "600",
  variable: "--font-plex-mono",
});

const title = [profile.name, profile.organization].filter(Boolean).join(" | ");
const description = `Save ${profile.name}'s contact details and find their links.`;

export const metadata: Metadata = {
  metadataBase: new URL(profile.url),
  title,
  description,
  alternates: { canonical: profile.url },
  openGraph: {
    title,
    description,
    url: profile.url,
    siteName: profile.organization || profile.name,
    type: "profile",
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={cn(manrope.variable, inter.variable, plexMono.variable, "h-full antialiased")}
      style={
        {
          "--font-headline": "var(--font-manrope), sans-serif",
          "--font-body": "var(--font-inter)",
          "--font-label": "var(--font-plex-mono), monospace",
        } as React.CSSProperties
      }
    >
      <body className="min-h-full">
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-md focus:bg-[color:var(--c-bg)] focus:px-4 focus:py-3 focus:text-sm focus:text-[color:var(--c-text)]"
        >
          Skip to main content
        </a>
        {children}
      </body>
    </html>
  );
}
