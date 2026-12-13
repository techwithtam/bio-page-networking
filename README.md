# Networking bio page with a Save contact button

A one-page site for in-person networking. Someone scans your QR code or taps your phone, the page opens in their browser, and one tap on **Save contact** adds you to their phone's contacts with your name, title, company, phone, email, website and photo. Neither of you needs an app. Below the card, the page lists your links and has an optional form where people can send you their own details, which arrive by email, in a Notion database, or both.

It is a free alternative to paid digital business card apps. You own the page and the address, and every detail lives in one file you can edit.

## What's included

- A mobile-first page built with Next.js: a contact card, link sections, social icons and a contact form
- A **Save contact** button that downloads a standard contact file (vCard 3.0), which iPhone and Android open as a new contact
- A contact form that emails you through Resend, adds a row to a Notion database, or both, with a hidden spam trap
- One file, `src/data/profile.ts`, that holds every detail on the page and in the saved contact
- A safety check that stops a live deploy while the sample details (Jordan Lee, a fictional bookkeeper) are still in place
- Setup instructions an AI assistant can follow with you, in `AGENTS.md`

## Set it up with Claude

In the Claude desktop app, choose **Code**, open an empty folder where you want the project to live, and paste:

```text
Clone https://github.com/techwithtam/bio-page-networking into this folder
and help me set up the networking bio page for myself. Read AGENTS.md first.
Ask me for my details one group at a time, update the profile, and show me
the page running on my computer before we put it online. Ask before you sign
in to anything, create an account, or publish.
```

Claude will ask for your details, add your photo, run the page on your computer for you to check, and then walk you through putting it online and making your QR code.

## Set it up yourself

Follow [SETUP.md](SETUP.md). You'll need Node.js 20 or later and about 30 minutes.

## What it costs

The page itself is free to run for most people:

| Piece | Cost |
|---|---|
| Hosting on Vercel | Free on the Hobby plan, which Vercel limits to personal, non-commercial use. A page that promotes a business may need the Pro plan; check Vercel's terms before you decide. |
| Your own address, such as `jordan.yourbusiness.com` | Free if you already own a domain. A new domain is usually $10 to $20 a year. |
| Email notifications through Resend | Free for up to 3,000 emails a month. |
| Notion database | Free on Notion's free plan. |
| NFC sticker for your phone case | A few dollars for a pack. Optional; the QR code works on its own. |

## Commands

```bash
npm install       # once, after downloading
npm run dev       # run the page at http://localhost:3000
npm test          # run the checks
npm run build     # build it the way the host will
```
