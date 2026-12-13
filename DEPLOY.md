# Deploying CHITRAKATHA on Vercel

## 1. Pre-Deploy Verification

Run the complete local verification gate before pushing:

```bash
npm ci
npm run verify
```

`npm run verify` runs TypeScript (`typecheck`), ESLint (`lint`), the production build (`build` + `postbuild-seo.mjs`), and the Playwright E2E + Axe accessibility suite (`test:e2e`).

## 2. Git Push to Vercel Live URL

1. Push your repository to GitHub (or GitLab / Bitbucket):
   ```bash
   git add .
   git commit -m "Prepare Chitrakatha for production launch"
   git push origin main
   ```
2. Log in to [Vercel](https://vercel.com/) and select **Add New → Project**.
3. Import the `chitrakatha` repository. Vercel auto-detects **Vite** and [`vercel.json`](vercel.json):
   - **Build Command:** `npm run build`
   - **Output Directory:** `dist`
4. Configure environment variables (see Section 3 below) **before clicking Deploy** (Vite embeds `VITE_*` variables at build time).
5. Click **Deploy**. Your site goes live at `<project>.vercel.app`.

## 3. Environment Variables (Vercel Dashboard)

Set these under **Project Settings → Environment Variables** (for **Production** and **Preview**), then trigger a redeploy if changed later:

| Variable | Example | Behaviour When Unset |
| --- | --- | --- |
| `VITE_WHATSAPP_NUMBER` | `919876543210` | **Hidden** from visitors in Contact, Footer, Mobile Bar, and Gallery sheet |
| `VITE_CONTACT_EMAIL` | `studio@yourdomain.com` | **Hidden** from visitors in Contact Desk, Footer, and Enquiry form email link |
| `VITE_INSTAGRAM_URL` | `https://www.instagram.com/chitrakathaa__/` | Defaults to `https://www.instagram.com/chitrakathaa__/` |
| `VITE_INSTAGRAM_DM_URL` | `https://ig.me/m/chitrakathaa__` | Defaults to `https://ig.me/m/chitrakathaa__` |
| `SITE_URL` | `https://chitrakatha.vercel.app` | Uses runtime origin fallback; setting `SITE_URL` writes full canonical URLs into `dist/sitemap.xml`, `dist/robots.txt`, and `dist/index.html` |

> **Important:** **WhatsApp** and **Email** stay completely hidden until `VITE_WHATSAPP_NUMBER` and `VITE_CONTACT_EMAIL` are configured in Vercel and redeployed. Instagram (`@chitrakathaa__`) works out of the box with zero configuration.

## 4. Switching From Google Drive to Self-Hosted WebP Images (`DRIVE_ALT_BASE`)

By default, all images load directly from Google Drive (`DRIVE_ALT_BASE = ''` in `src/data/driveImages.ts`). Because Google Drive (`lh3.googleusercontent.com`) can enforce **HTTP 429** rate limits under traffic spikes or parallel requests and has higher latency than edge CDNs, you can self-host WebP assets in two steps:

1. Generate `480px`, `800px`, `1200px`, and `1600px` WebP files into `public/images/`:
   ```bash
   node scripts/download-drive-images.mjs
   ```
   *(Requires `cwebp` or `ffmpeg` on `PATH`.)*
2. Open [`src/data/driveImages.ts`](src/data/driveImages.ts) and change:
   ```ts
   export const DRIVE_ALT_BASE = '/images';
   ```
3. Run `npm run build` and push to redeploy (`vercel.json` serves `/images/*` with 7-day edge + stale-while-revalidate caching).

## 5. Post-Deploy Smoke Checklist

- [ ] **Homepage `/`:** Circular navbar logo is crisp and links to top; Hanuman hero plate loads cleanly; no horizontal overflow on mobile/desktop.
- [ ] **Anchor links & refresh:** Direct load of `/#gallery` and `/#contact` lands cleanly with headings below the sticky navbar.
- [ ] **Deep links & refresh:** Refreshing `/art-forms/kalamkari`, `/artworks/lord-ganesha-folk-border`, and `/artists/sindhu` renders the right page (no 404).
- [ ] **404 route:** Visiting `/unknown-room` renders `"This story is not in our archive."` with a working **Return to exhibition** button.
- [ ] **Gallery & Privacy Locks:** Zero prices anywhere; `"Sindhu"` and `"Bhavya"` appear only in Artists cards/profiles; all gallery frames, captions, and `/artworks/:slug` routes have no artist attribution.
- [ ] **Contact & Mobile Bar:** `"Reach us directly"` and `"Tell us what you have in mind"` send accurately via configured WhatsApp / Instagram (`@chitrakathaa__`, copies message + opens `ig.me/m/chitrakathaa__`) / Email fallback.
- [ ] **SEO & Security:** `/sitemap.xml` and `/robots.txt` return `200 OK`; security headers (`X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, `Permissions-Policy`) present in browser Network response headers.
