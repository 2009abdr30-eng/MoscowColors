# Moscow Colors Beauty Lounge & Spa: website

Bilingual (English and Arabic, right-to-left) marketing site for the Sheikh Zayed and Zamalek branches in Cairo. Visitors book by calling or messaging the official line. There is no booking backend, no forms and no payments.

Next.js 16 (App Router, static pages), React 19, TypeScript (strict), Tailwind CSS 4 with hand-written CSS, next-intl, Zod, Lenis.

## Run it

You need Node 22 or newer. pnpm comes through Corepack.

```bash
corepack enable
corepack pnpm install
cp .env.example .env.local      # then set NEXT_PUBLIC_SITE_URL
corepack pnpm dev               # http://localhost:3000/en and /ar
```

Production build: `corepack pnpm build`, then `corepack pnpm start`. The build first runs two checks and stops if either fails:

- `scripts/check-contrast.mjs` regenerates `app/tokens.css` from `design/tokens.json` and checks every text/background pair against WCAG AA.
- `scripts/check-content.mjs` checks that both message files have the same keys, that the phone number, `tel:` link and WhatsApp link agree, that every image has a line in `assets/SOURCES.md`, that every content file holding `TODO_OWNER` is named in `OWNER_CHECKLIST.md`, and that review names are first name plus initial.

## Change the content

All facts live in `content/*.json`. Interface wording lives in `messages/en.json` and `messages/ar.json`.

| File | Holds |
|---|---|
| `content/business.json` | Name, booking line (`booking`), socials, founder, promises with a `verified` flag |
| `content/services.json` | Categories and treatments: names, summaries, details, price, duration, image |
| `content/branches.json` | Addresses, hours, map and Google links, ratings |
| `content/reviews.json` | Google reviews, word for word, and the filter chips |
| `content/team.json` | Specialists named in reviews (`showOnSite` hides the whole team) |
| `content/faq.json` | Questions and answers; an answer stays hidden until it has text |
| `content/huffs.json` | The HUFFS product: claim, sizes, prices, routines, before/after photos |

A value of `TODO_OWNER` is never shown. The page leaves that line out or shows a neutral phrase ("Price confirmed when you book"). `OWNER_CHECKLIST.md` lists everything still waiting on the owner.

Promises such as "We will only contact you from this number" and "We reply in English & Arabic" appear only once their `verified` flag in `content/business.json` is `true`.

**Booking.** "Book Now" is `tel:` to the official line and the only booking button in the pages. WhatsApp (`wa.me/<number>`) is a round bubble in the bottom corner of every page (`components/ui/WhatsAppBubble.tsx`); on a treatment page and on HUFFS its message is prefilled with the treatment name. To change the number, edit `booking` in `content/business.json`; the build checks that the three forms of the number match.

## Images

1. Put the original in `assets/raw/` (owner photos in `assets/raw/user-provided/`).
2. Add an entry to `scripts/images.config.mjs`: `id`, `src`, `group`, alt text in both languages, and optionally `crop`, `trim` or `grade`.
3. Add a line to `assets/SOURCES.md` saying where it came from and under what permission. The build fails without it.
4. Run `corepack pnpm images`. It writes AVIF and WebP sizes to `public/img/`, page share cards to `public/og/`, and the image list to `content/images.generated.json`.
5. Point a service at it: `"image": "<id>"` in `content/services.json`. If the subject sits off-centre, `"imageFocus": "50% 20%"` sets the crop point.

Placeholder artwork is marked `data-placeholder` in the HTML, so you can search the page for what still needs a real photograph. That includes the 16 AI-generated treatment images (`data-placeholder="generated-photo"`, `generated: true` in `scripts/images.config.mjs`). To replace one, keep its `svc-<slug>` id, point `src` at the owner's photo and drop `generated: true`. `assets/_MISSING.md` lists what could not be collected and why.

Logo and icons: the nav and footer badge is `assets/raw/user-provided/logo-moscow-colors-round.png` (a transparent square cut to sit in a circle); replace it and run `corepack pnpm images`. The tab icon, Apple icon and `public/logo.png` come from `corepack pnpm icons`; its mark is cut from `logo-moscow-colors.webp`, so a differently laid-out file there needs new crop numbers in `scripts/make-icons.mjs`.

## Quality checks

Build, start the production server on port 3100, then run the checks against it:

```bash
corepack pnpm build && corepack pnpm start -p 3100
corepack pnpm qa:shots        # 63 screenshots → qa/screens/
corepack pnpm qa:axe          # axe-core, WCAG 2.2 AA → qa/axe-summary.txt, qa/axe-report.json
corepack pnpm qa:lighthouse   # median of 3 runs per page → qa/lighthouse/
corepack pnpm qa:links        # add -- --external to also check outside links → qa/links.txt
corepack pnpm qa:overflow     # clipped or sideways-scrolling content → qa/overflow.txt
corepack pnpm qa:budget       # JS per page, gzip → qa/js-budget.txt
```

Each script exits with an error when its check fails. They drive the installed Microsoft Edge through Playwright; set `QA_BROWSER=chromium` (and run `npx playwright install chromium`) to use Playwright's own browser instead. Lighthouse runs each page in a browser set to the page's language, the way a visitor's browser would be. See `DECISIONS.md` for why that matters.

Results on 6 December 2026, after the treatment images were added:

| Check | Result |
|---|---|
| Lighthouse, mobile (home EN and AR, Moroccan bath, HUFFS, Book AR) and desktop home, median of 3 | Performance 99 (home AR), 100 on the rest; accessibility, best practices and SEO 100 everywhere; LCP 1.05–1.23 s, 1.66 s on the Moroccan bath page, where the hero photo is now the LCP (see `DECISIONS.md` for what it measures); CLS 0. Run in Google Chrome 150 (`CHROME_PATH`), because Edge 158 updated mid-session and its headless launch stopped answering |
| axe-core, 16 routes × EN/AR × light/dark × desktop/mobile | 0 violations in 128 checks |
| Home page JavaScript | 164.5 KB gzip (budget 180 KB) |
| Links | 3,208 links on 64 pages, 0 broken; every `tel:` and WhatsApp link is the official line |
| Overflow | none at 375, 768 and 1280 px in either language |

These are lab numbers from a local build. Real-visitor numbers (INP above all) need field data: Vercel Speed Insights or the Chrome UX Report once the site has traffic.

## Deploy

Vercel works with no extra config: import the repository, keep the default Next.js settings, and set:

| Variable | Value |
|---|---|
| `NEXT_PUBLIC_SITE_URL` | The live origin, no trailing slash (used for canonical links, hreflang, the sitemap and JSON-LD) |
| `NEXT_PUBLIC_PLAUSIBLE_DOMAIN` | Optional. Counts Book Now and WhatsApp taps as `book_click`, with no cookies |

## Where things are

```
app/[locale]/        pages (home, services, category pages, HUFFS, team, branches, reviews, book, policy, styleguide)
app/globals.css      tokens in use, base styles, buttons, Liquid Glass surfaces
app/components.css   section and component styles, all motion, reduced-motion overrides
components/          layout (nav, tab bar, footer), sections, HUFFS, UI, visual (shader, artwork, pictures)
content/             facts (JSON, validated with Zod in lib/content.ts)
messages/            interface wording, English and Arabic
lib/                 content loading, booking links, metadata, JSON-LD
scripts/             build checks, image pipeline, QA
design/tokens.json   palette and theme tokens (source of app/tokens.css)
qa/                  latest QA reports and screenshots
```

`/styleguide` (not indexed) shows the palette, type, buttons and glass surfaces in one place.
