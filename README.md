# CHITRAKATHA (*Chitra-Kathaa*)

> *"Every art has a story. Every story has a soul."*

**CHITRAKATHA** is an immersive digital cultural exhibition showcasing Indian artistic traditions, studio fine art, and spatial craft practices. Built with a warm Indian-manuscript aesthetic (Cream, Deep Indigo Blue, Madder Crimson, and Ochre Yellow), it pairs documentary storytelling with interactive exhibition spaces.

## Tech Stack

- **Framework:** React 19 + TypeScript
- **Build Tool:** Vite 6
- **Styling:** Tailwind CSS v4 (`@tailwindcss/vite`)
- **Animation & Physics:** Motion (`motion`) + custom spring/pendulum physics (`PictureRailGallery`)
- **Routing:** React Router DOM v7
- **Icons:** Lucide React

## Exhibition Structure (Vedikas)

1. **Vedika 01 — Hero (`#home`):** Hand-drawn Kalamkari ink linework backdrop with editorial introduction and direct section navigation.
2. **Vedika 02 — Our Story (`#our-story`):** Documentary artisan narrative, living lineage notes, and the *Chitrasutra* Sanskrit verse.
3. **Vedika 03 — Explore the Art Forms (`#art-forms`):** Seven artistic expressions organized into three curatorial collections with interactive spotlights and dedicated essay routes (`/art-forms/:slug`).
4. **Vedika 04 — Stories on Canvas (`#gallery`):** Physics-based hanging **Picture Rail** gallery (`src/components/ui/picture-rail-gallery.tsx`) featuring swaying frames, neighbour contact physics, drag-along-rail, 3D lift-and-flip back labels, availability/art-form/artist filters, and dedicated artwork (`/artworks/:slug`) and artist (`/artists/:slug`) pages.
5. **Vedika 05 — Behind the Creation (`#creation`):** Six documentary craft stages with a spotlight plate and horizontal stage selector.
6. **Vedika 06 — Create Your Own Story (`#commissions`):** Three-step custom commission guide with expression quick-launchers into the unified inquiry desk.
7. **Vedika 07 — Contact (`#contact`):** Studio channels, exhibition dispatch signup, and a single consolidated `InquiryForm` supporting both general inquiries and custom commissions with prefilled WhatsApp Business links.

## Project Layout

```text
chitrakatha/
├── public/                 # Static assets (logo, favicon, robots.txt, sitemap.xml)
├── src/
│   ├── assets/images/      # Bundled artwork plates, craft imagery, and brand logo
│   ├── components/         # Reusable exhibition components (Navbar, Footer, InquiryForm, etc.)
│   │   └── ui/             # shadcn-compatible UI primitives (picture-rail-gallery.tsx)
│   ├── data/               # Art forms, artworks, artists, creation stages, and site config
│   ├── hooks/              # Active-section IntersectionObserver, document head, reduced motion
│   ├── lib/                # Motion presets, WhatsApp URL builder, integration stubs
│   ├── pages/              # HomePage, ArtFormPage, ArtworkPage, ArtistPage, NotFoundPage
│   ├── sections/           # Homepage Vedika sections
│   └── styles/             # Tailwind v4 theme tokens, typography, and micro-interactions
├── .env.example            # Configurable studio & integration environment variables
├── index.html              # Document shell and Google Fonts
├── package.json
└── vite.config.ts
```

## Getting Started

### Prerequisites

- Node.js (v18 or newer recommended) and `npm`

### Installation & Local Development

1. Install dependencies:
   ```bash
   npm install
   ```

2. Configure environment variables (optional for local preview):
   Copy `.env.example` to `.env.local` and fill in your studio details:
   ```env
   VITE_CONTACT_EMAIL=studio@chitrakatha.example
   VITE_WHATSAPP_NUMBER=
   VITE_INSTAGRAM_URL=
   ```

3. Start the development server:
   ```bash
   npm run dev
   ```
   The app will be available at `http://localhost:5173/`.

### Available Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start the Vite development server |
| `npm run typecheck` | Run TypeScript typechecking (`tsconfig.app.json` & `tsconfig.node.json`) |
| `npm run build` | Run TypeScript checks and build production bundle into `dist/` |
| `npm run lint` | Run ESLint (TypeScript, React Hooks, and jsx-a11y rules) |
| `npm run test:e2e` | Run Playwright end-to-end tests against `vite preview` |
| `npm run verify` | Run `typecheck`, `lint`, `build`, and `test:e2e` |
| `npm run preview` | Preview the production build locally |

## Setup, build, deploy, environment variables

1. **Setup:** Run `npm ci` and copy `.env.example` to `.env.local` for local overrides.
2. **Environment variables (Vercel & local):**
   - `VITE_WHATSAPP_NUMBER` — Studio WhatsApp digits with country code (e.g. `91XXXXXXXXXX`). Hidden on the site when empty.
   - `VITE_CONTACT_EMAIL` — Studio enquiry email address. Hidden on the site when empty.
   - `VITE_INSTAGRAM_URL` — Public Instagram profile URL (defaults to `https://www.instagram.com/chitrakathaa__/`).
   - `VITE_INSTAGRAM_DM_URL` — Direct Instagram DM thread URL (defaults to `https://ig.me/m/chitrakathaa__`).
   - `SITE_URL` — Production canonical URL used when generating `sitemap.xml` / canonical links (e.g. `https://chitrakatha.vercel.app`).
3. **Build & Verify:** Run `npm run verify` before pushing.
4. **Deploy to Vercel:** Push to GitHub and import into Vercel (`vercel.json` configures SPA rewrites, immutable asset caching, and security headers). See [DEPLOY.md](DEPLOY.md) for the full release checklist and how to switch from Google Drive images to self-hosted assets via `DRIVE_ALT_BASE`.
