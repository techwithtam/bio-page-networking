# Setup

These steps take you from the downloaded folder to a live page with a QR code. Steps 1 to 3 happen on your computer, and nothing goes online until step 5.

## 1. Get the code and run the sample page

Get your own copy of the code in one of three ways:

- On GitHub, choose **Use this template**, then **Create a new repository**, and make it private. This gives you your own repository, so you can skip step 5.
- Clone it: `git clone https://github.com/techwithtam/bio-page-networking`.
- Download it: on GitHub, choose **Code**, then **Download ZIP**, and unzip it.

Install Node.js 20 or later from [nodejs.org](https://nodejs.org) if you don't have it. Then, in the project folder:

```bash
npm install
npm run dev
```

Open http://localhost:3000. You'll see the sample page for Jordan Lee, a fictional bookkeeper.

## 2. Put in your details

Open `src/data/profile.ts`. Every value on the page and in the saved contact comes from this file, and the page reloads each time you save it.

| Field | What to put |
|---|---|
| `name`, `givenName`, `familyName` | Your full name, first name and last name. The saved contact uses the first and last name separately. |
| `title`, `organization` | Your job title and company. Leave either as `""` to hide it. |
| `tagline` | One or two sentences about what you do, written for the people you meet. |
| `phone` | Your mobile number in international format, such as `+15555550123`. Leave it as `""` to keep your number off the page's contact file. |
| `email` | The address you want new contacts to use. |
| `url` | The address the page will live at. Update it after step 6 if you add your own domain. |
| `photoPath` | See step 3. |
| `logo` | Optional. Delete the line to show no logo. |
| `linkGroups` | Your link sections. Each group has a heading and a list of links. Rename, add or remove groups freely. |
| `socials` | Your social profiles. The supported platforms are listed at the top of the file. |
| `contactForm` | Set `enabled: false` to remove the form. See step 4 to make it send. |
| `footer` | The line at the bottom of the page. |

Everything on this page is public, including the phone number and email in the saved contact. Choose the number and address you're comfortable sharing with anyone who has the link.

To change the colors, edit the values under `:root` in `src/app/globals.css`. `--c-primary` is the button and accent color.

## 3. Add your photo

Save a square photo as `public/photo.jpg` (a JPEG or PNG about 400 by 400 pixels is plenty), then set `photoPath: "/photo.jpg"`. The photo shows on the page and travels with the saved contact, so a large file makes the contact slow to save. Keep it under 200 KB. With no photo, the page shows your initials.

## 4. Set up the contact form (optional)

The form needs somewhere to send details. Set up email, Notion, or both. If you set up neither, visitors see a message asking them to email you instead.

The settings go in a file named `.env.local` in this folder for testing on your computer, and in your host's environment variables once the page is live. Copy `.env.example` to `.env.local` to start. Never commit `.env.local` or share its contents; the `.gitignore` file already keeps it out of git.

### Email through Resend

1. Create a free account at [resend.com](https://resend.com).
2. Verify a domain you own under **Domains**, so emails can come from an address on it. Resend shows the DNS records to add at your domain provider.
3. Create an API key under **API Keys**.
4. Set these three values:

```
RESEND_API_KEY=your key
NOTIFY_FROM=Bio page <hello@yourdomain.com>
NOTIFY_TO=you@yourdomain.com
```

`NOTIFY_FROM` must be on the domain you verified. `NOTIFY_TO` is where the details arrive. Replying to the email replies to the person who filled in the form.

### A row in Notion

1. In Notion, create a database with these properties, spelled exactly like this:

   | Property | Type |
   |---|---|
   | Name | Title |
   | Email | Email |
   | Phone | Phone |
   | Company | Text |
   | Role | Text |
   | Note | Text |

2. Create an internal integration at [notion.so/profile/integrations](https://www.notion.so/profile/integrations) and copy its secret.
3. Open the database, choose **...**, then **Connections**, and add your integration so it can write to the database.
4. Copy the database's data source ID: open the database's **...** menu, choose **Manage data sources**, then **Copy data source ID**.
5. Set these two values:

```
NOTION_TOKEN=your integration secret
NOTION_DATA_SOURCE_ID=the data source ID
```

When both email and Notion are set up, the email includes a link to the new Notion row.

Restart `npm run dev` after changing `.env.local`, then send yourself a test from the form.

## 5. Put the code on GitHub

Skip this step if you used **Use this template** in step 1. Otherwise, create a free account at [github.com](https://github.com) and a new, empty **private** repository. Then, in the project folder:

If you cloned the code:

```bash
git add .
git commit -m "My bio page"
git remote set-url origin https://github.com/YOUR-USERNAME/YOUR-REPO.git
git push -u origin main
```

If you downloaded the ZIP:

```bash
git init
git add .
git commit -m "My bio page"
git branch -M main
git remote add origin https://github.com/YOUR-USERNAME/YOUR-REPO.git
git push -u origin main
```

## 6. Put the page online with Vercel

1. Sign in to [vercel.com](https://vercel.com) with your GitHub account.
2. Choose **Add New**, then **Project**, and import the repository from step 5.
3. Under **Environment Variables**, add the values from step 4.
4. Choose **Deploy**.

The build runs the checks first. If it stops with "These values are still the sample", replace the remaining Jordan Lee details in `profile.ts`, commit, and push again. Every push to `main` updates the live page.

To use your own address, open the project's **Settings**, then **Domains**, and add something like `jordan.yourbusiness.com`. Vercel shows the DNS record to add at your domain provider. Then update `url` in `profile.ts` to match.

## 7. Make your QR code and NFC tap

**QR code.** Open your live page in Chrome on a computer, open the **⋮** menu, choose **Cast, save, and share**, then **Create QR code**, and download it. Save it to your phone's photos or lock screen so you can show it, and add it to printed cards or name badges.

**NFC tap.** Buy NTAG213 or NTAG215 NFC stickers and put one on the back of your phone or case. Install the free NFC Tools app, choose **Write**, add a **URL** record with your page's address, and hold the sticker to your phone to write it. Anyone can then tap their phone on the sticker to open your page. iPhone XS and later read NFC stickers without an app; on Android, NFC needs to be on in settings.

## 8. Check it on real phones

Before your next event, open the live page on an iPhone and an Android phone if you can borrow one, tap **Save contact**, and confirm the contact saves with your photo. Then send yourself a test through the form.

## Keeping out spam

The form has a hidden field that people never see and most bots fill in, and those submissions are dropped without an error. If spam still gets through, Vercel's firewall (project **Settings**, **Firewall**) can rate-limit requests to the page.
