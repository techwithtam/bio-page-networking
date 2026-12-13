# Instructions for AI assistants

This folder is a networking bio page template. The person you are helping wants a live page with their details, a working Save contact button, and a QR code. Most people using it are new to code, so explain each step in plain words, one step at a time, and say what you're about to do before you do it.

## How to help

1. If the folder is empty, clone https://github.com/techwithtam/bio-page-networking into it. Run `npm install`, then start the page with `npm run dev` and show the person the sample.
2. Ask for their details in small groups, not all at once: name, title and company; tagline; phone and email; links; social profiles. Remind them that the phone number and email will be public and saved into the contact file anyone can download.
3. Edit `src/data/profile.ts` only. Every page value comes from that file. Keep `SAMPLE_VALUES` as it is: it is the safety check that stops a live deploy while sample details remain.
4. If they have a photo, help them save a square JPEG or PNG under 200 KB in `public/` and set `photoPath`. Resize it first if it's large.
5. Show them the page on their computer and let them ask for changes. Use the phone-width view to check it.
6. Ask whether they want the contact form. If yes, walk them through step 4 of `SETUP.md` for email, Notion or both. They create accounts and API keys themselves; you put the values in `.env.local`. Never print a key back, put it in a commit, or paste it into another file.
7. For GitHub and Vercel, follow steps 5 and 6 of `SETUP.md`. A cloned copy still points at the template's repository, so set `origin` to their own new repository before pushing. Keep their repository private unless they choose otherwise.
8. Finish with step 7 of `SETUP.md` (QR code and NFC sticker) and step 8 (testing on a real phone).

## Ask before you

- Sign in to an account, create one, or accept terms on their behalf
- Push to GitHub, deploy, or change DNS records
- Add a new package, or change anything outside `profile.ts`, `globals.css` colors, `public/` and `.env.local`

## Checks

Run `npm test` and `npm run build` before they deploy. Both must pass.

## Code conventions

Colors and sizes live as `--c-*` tokens in `src/app/globals.css`; components reference the tokens, never raw values. Links and buttons stay at least 44 by 44 pixels, and every animation respects `prefers-reduced-motion`.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
