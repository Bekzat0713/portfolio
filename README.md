# Beyond the Code

Bekzat Muftakhiden’s personal portfolio. Built with Next.js App Router, React, TypeScript, Tailwind CSS, Motion, Canvas 2D and locally bundled fonts. All public pages are generated at build time. No API key or database required.

[Russian maintenance guide](PORTFOLIO_GUIDE_RU.md) · [Desktop](screenshots/hero-1440.jpg) · [Mobile](screenshots/mobile.jpg) · [Lab](screenshots/lab.jpg)

## Run

Tested with Node.js 24 and npm 11. From the directory containing this package.json, run the following commands.

```sh
npm ci
npm run dev
```

Visit http://localhost:3000 or the URL printed in the terminal. Use `/?capture=1` for a settled hero. A fresh browser session plays the intro. Esc, Tab or the skip button dismisses it. Direct hash links and reduced motion bypass it.

## Verify

```sh
npm run typecheck
npm run build
npm test
npm start
```

Tests use local Chrome and launch the production server on 127.0.0.1:3027. Set `CHANNEL=msedge` for installed Edge or `CHANNEL=chromium` with Playwright Chromium installed. Set `BASE_URL` to test an already running local instance. The suite targets the shipped content, including the four original slugs and absent contact and video assets. Update these expectations when adding content.

Run `npm run capture` with a local server running and `BASE_URL` pointing to it (default http://127.0.0.1:3016). This refreshes the JPEGs in screenshots and public/preview.png. The social preview is a browser screenshot and is never used to render the hero. Run `npm run format` for Prettier.

## Structure

- `src/app` contains the home page, work and journal routes, lab, metadata, icon, robots, sitemap and CSS.
- `src/components/hero` layers live typography, an SVG-clipped original JPEG, a pointer-responsive light ribbon and manual carousel. CSS handles entrance timing, Motion handles springs and slide changes. Native scroll and IntersectionObserver handle reveal and visibility.
- `src/components/lab` contains Type Echo, a kinetic poster editor. Words are rendered locally and exported as a 1200 × 1500 PNG. No upload or account required.
- `src/content` holds the public data and unpublished project templates. Shared types live in `src/types/portfolio.ts`.
- `src/lib/assets.ts` checks local file paths during rendering. Rebuild after changing assets. Place files under public only when safe to share.
- `src/config` controls navigation, motion and feature flags. Ask Bekzat has a disabled server-side extension point with no provider or public endpoint.
- `scripts/art.mjs` generates noise and original abstract project artwork. `npm run art` overwrites the four default cover.webp files. Keep custom covers under other names.
- `tests` holds Chrome interaction, layout, accessibility and resource checks.

## Meeting people

Open **Let’s connect** from any page for a QR code and a vCard download. The QR points to the configured HTTPS origin or the current public HTTPS site. On the local server it carries the vCard directly. Until contact details are added in `src/content/socials.ts`, the local vCard contains a name, role and location only.

**Make a meeting poster** works from the card or the footer. The optional guest name and conversation topic shape the artwork in the browser. The editor exports a 1200 × 1500 PNG with a QR code. Browsers supporting file sharing also show a native Share button. Closing the dialog clears both text fields. The site does not store or send those fields to a server.

[Card](screenshots/card.jpg) · [Editor](screenshots/meeting.jpg) · [Example poster with sample text](screenshots/meeting-example.png)

## Content and deployment

Create a folder under public/images/projects, add a typed entry to src/content/projects.ts, and mark it published. Featured items are included in the hero count. Only published projects are used by route generation, the sitemap and navigation. See the Russian guide for field examples and missing assets.

Use the project root with the Next.js preset on Vercel. Set `NEXT_PUBLIC_SITE_URL` to the final HTTPS origin before building for production. With no configured origin, the site uses VERCEL_URL when supplied and localhost for local metadata. Verify social preview, canonical URLs, contact links and the sitemap on the chosen domain. No deployment is performed by these build or test commands.

## Sources

The original portrait is supplied by Bekzat. The visible silhouette is an inline clip path. No generated person or reconstructed product screenshots are used. Anton, Inter and IBM Plex Mono are bundled via Fontsource.
