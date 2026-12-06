# Owner checklist

Everything the site needs from Moscow Colors before launch. Nothing on this list is shown on the site until you supply it: every value is stored as `TODO_OWNER` and hidden. `pnpm build` runs `scripts/check-content.mjs`, which fails if a content file holds `TODO_OWNER` values and isn't named here.

Send answers in any form (voice note, photo of a price list, WhatsApp text). Each item says which file changes.

## Top 5 (do these first)

1. **Prices and durations for all 18 treatments.** Every price and duration is `TODO_OWNER`, so cards say "Price confirmed when you book". A photo of your price list is enough. → `content/services.json` (`price`, `duration`)
2. **Booking & deposit policy wording**: deposit amount and when it's paid, changes and cancellations, arriving late. The policy page shows these three topics as "being finalised" until then. → `messages/en.json` + `messages/ar.json` (`policy`), and the hidden FAQ answers in `content/faq.json` (`deposit`, `cancel`)
3. **One official number.** The site uses **+20 112 207 5533** everywhere (Call and WhatsApp). These other numbers are still public:
   - +20 101 432 4760: Google Maps (Zamalek listing) and TikTok bio
   - +20 103 184 7090: TikTok bio

   Please retire them or point them to the official line, update the Zamalek Google listing, and then confirm the promise *"We will only contact you from this number."* → `content/business.json` (`contactOnlyFromThisNumber.verified: true`)
4. **Staff approval.** The team list is built only from names guests wrote in Google reviews. For each person, confirm that they still work with you, the spelling of their name (EN + AR), their role, their branch and their consent to appear. A portrait each would replace the initials. If you'd rather not show staff yet, set `showOnSite: false`. → `content/team.json`
5. **Real photographs.** Interiors of both branches, plus one photo for each treatment: the Moroccan bath, the Aqua rituals, massage, PMU work, lashes and brows, facials, waxing, haircuts, extensions and nails. Until they arrive, 16 treatment cards show **AI-generated stand-in images** made in Google Flow (listed in `assets/SOURCES.md`). They show tools, hands and relaxed guests, never a result, but they are not your salon or your guests. Please look at them on `/en/services` and say if any should go sooner. To swap one, drop your photo in `assets/raw/user-provided/` and point its `svc-<treatment>` entry in `scripts/images.config.mjs` at it (remove `generated: true`), then run `pnpm images`. The homepage hero keeps its water-light animation, and the HUFFS and blow-dry cards use your own photos. → `assets/raw/user-provided/` + `scripts/images.config.mjs`, then `pnpm images`

## Facts to confirm

- [ ] **English replies on WhatsApp.** Show "We reply in English & Arabic" only if true. → `content/business.json` (`repliesIn.verified`)
- [ ] **Treatment details** for: Diamond ASMR, Aqua hair spa, waxing (areas), haircut, blow-dry & styling, hair extensions (methods, hair types), deep facial, HydraFacial, back cleansing, lash extensions (styles, refill timing), lash & brow lift, manicure & pedicure. → `content/services.json` (`details`, `includes`)
- [ ] **FAQ answers** still hidden: deposits, cancellations, English replies, PMU healing time, whether men are welcome. → `content/faq.json`
- [ ] **Official-number FAQ.** Confirm the wording, then set `verified: true`. → `content/faq.json` (`official-number`)
- [ ] **Founder.** Confirm "Rania Refaat, Founder" (EN + AR). → `content/business.json` (`founder`)
- [ ] **Years in business** and **certifications.** Your Instagram bio says "internationally certified". Name the certificates to show them. → `content/business.json` (`yearsInBusiness`, `certifications`)
- [ ] **Masr El Gedida (Heliopolis).** One review mentions a branch there. It isn't on Google Maps or your profiles, so the site shows two branches. Is there a third? → `content/branches.json`
- [ ] **Domain.** Facebook lists moscowcolors.com, but it did not respond on 5 Dec 2026. Set `NEXT_PUBLIC_SITE_URL` once the domain is live. → `content/business.json` (`domain`), `.env`
- [ ] **HUFFS product-orders line.** The HUFFS page lists +20 155 789 6079 and info@huffs.net for product orders, as huffs.net shows them, labelled "Product orders only". Confirm they are current, or tell us to send product questions to the official booking line instead. → `content/huffs.json` (`contact`)
- [ ] **HUFFS Arabic claim.** The English claim is quoted exactly from huffs.net. Send your own Arabic wording. → `content/huffs.json` (`claim.ar`)

## Permissions

- [ ] **HUFFS before/after photos** (the four pairs you sent on 6 December): confirm each client agreed to web use. Client 1's photos show the edge of her cheek. → `content/huffs.json` (`beforeAfter[].consent`)
- [ ] **Instagram photos** used on the site (posts ig-01, 04, 08, 09, 10, 11, 12): confirm web use, and consent from anyone shown. → `assets/SOURCES.md`
- [ ] **Review quotes.** The site quotes 20 Google reviews word for word, with first name + last initial and a link back to Google. Confirm you're happy to show them, and remove any reviewer who asks. → `content/reviews.json`

## Brand files

- [x] **Logo.** Received 6 December 2026 as a transparent image; now in the nav, the footer and the browser tab.
- [ ] **Logo as a vector file** (optional: SVG, AI or PDF). It would keep the edges sharp at every size. → `assets/raw/user-provided/`, then `corepack pnpm icons` and `corepack pnpm images`
- [ ] **Hero video** (optional): a 6–10 s silent loop of the Moroccan bath or Aqua room, 1080p. It replaces the water shader on the homepage.

## Language

- [ ] **Arabic review by a native speaker.** The Arabic copy addresses guests in the feminine (احجزي، راسلينا), because your audience is mostly women. If men book too, we'll switch to neutral phrasing. → `messages/ar.json`

## Optional

- [ ] **Analytics.** Set `NEXT_PUBLIC_PLAUSIBLE_DOMAIN` to count Book Now / WhatsApp taps (event `book_click`). It needs no cookies or consent banner.
