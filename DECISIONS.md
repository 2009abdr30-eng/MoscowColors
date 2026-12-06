# Decisions

Choices that a later developer might otherwise undo, with the reason for each. Newest context first where it matters.

## Booking

**No booking backend.** At the owner's request the site has no forms, calendar or payments. "Book Now" is a `tel:` link to the official line, and since 6 December 2026 it is the only booking button inside the pages and the phone menu. WhatsApp, a `wa.me` link to the same number, is the secondary way: one round green bubble in the bottom corner of every page (`components/ui/WhatsAppBubble.tsx`), bottom left in English and mirrored to bottom right in Arabic, above the phone tab bar. On a treatment page and on HUFFS its message is prefilled with the treatment's name. The /book page still lists WhatsApp as the second way to book. Taps are counted as `book_click` when Plausible is configured; the bubble's carry `from: "bubble"`.

**Branch maps load without a click (6 December 2026).** The owner asked for the live Google map on every branch card, on phones and desktop, instead of a drawn placeholder with a "Show map" button. The iframe is `loading="lazy"`, so it starts loading only as the visitor scrolls near it and never slows the first view. The trade-off the button avoided: Google now loads (and may set its own cookies) for anyone who scrolls to a branch, without asking first.

**HUFFS before/after (6 December 2026).** The sliders show the salon's own four before/after pairs, sent by the owner, in place of crops from huffs.net's "Real results" graphics (370 px wide, with text around them). Each pair shares one 960×1280 frame, so the slider lines them up as photographed: no crop, no colour grade, and gentler compression (`hq` in `scripts/images.config.mjs`) so frizz and shine stay visible. The slider frame is 3:4 to match. The home page's HUFFS feature uses pair 3 (long hair seen from behind), where the change reads at a glance; the Hair treatments card uses the after photo of pair 2.

**Logo (6 December 2026).** The owner's logo sits on a white disc inside a gold ring, the same in both themes (`LogoBadge` in `components/brand/Wordmark.tsx`): 48 px in the nav beside the name in type, 152 px in the footer with the logo's alt text. The image is the owner's own round cut (`assets/raw/user-provided/logo-moscow-colors-round.png`, a 1340 px transparent square), used as supplied with no crop or re-centring: it fills the disc inside the ring. The ring's golds are sampled from the logo. At 48 px the lettering is too small to read; the monogram carries the badge there. The browser-tab icon is the M/C/leaf mark alone in the same ringed disc, because nothing smaller survives at 16–32 px; the Apple icon is the mark on white. `pnpm icons` (`scripts/make-icons.mjs`) builds both from the owner's first, wider logo file and writes `public/logo.png` for the Organization `logo` in the structured data.

**One number everywhere.** Several reviews describe confusion over which number is real, and two other numbers are still public (Google Maps, TikTok). The site shows only +20 112 207 5533, labels it "Official booking line", and the build fails if the number, its `tel:` link and its WhatsApp link disagree. The promise "We will only contact you from this number" stays hidden until the owner retires the other numbers and sets `verified: true`. The one exception is the HUFFS product-orders line on the HUFFS page, copied from huffs.net and labelled "Product orders only". The owner is asked to confirm it (`OWNER_CHECKLIST.md`).

**Problems from negative reviews are fixed in the design, not shown.** No negative review is quoted. Their causes became features: one official line, a booking and deposit policy page (wording pending from the owner, shown as "being finalised"), and a WhatsApp safety note ("if anyone asks you to transfer money in our name from another number, message us on this line first").

## Facts and reviews

**Nothing invented.** Unknown values are `TODO_OWNER` and never reach the page. Unverified promises carry a `verified` flag and stay hidden until it is `true`. Founder, certifications, years in business, prices and durations all wait on the owner.

**Reviews are verbatim.** Quotes are trimmed only at sentence boundaries, names are first name plus last initial, and every quote links back to Google. There are no star ratings on individual reviews and no `Review` or `AggregateRating` schema: Google does not allow businesses to mark up reviews of themselves, and per-review stars were not in the source text. Each branch's Google rating is shown as a link to Google.

**English reviews on Arabic pages stay English.** They are not translated (that would no longer be the guest's words). Each quote is marked `lang="en" dir="ltr"` and names sit in `<bdi>`, so punctuation and "3 months ago" read correctly inside right-to-left text.

**Staff appear only if named by guests.** The team list is built from names in Google reviews, every entry is marked `requiresOwnerApproval`, and `showOnSite: false` removes the whole section.

## Motion

**No GSAP and no Motion library.** The brief listed both; neither is installed. The home page has a 180 KB gzip JavaScript budget (it is at 163.9 KB). Scroll effects use CSS scroll-driven animations (`animation-timeline: view()` and a named `view-timeline` for the pinned HUFFS story), entrances use `@starting-style` and CSS keyframes, and tab changes and treatment-page transitions use React's `ViewTransition`. Browsers without scroll timelines get the finished state. Lenis smooth scrolling (from the brief) runs only on fine-pointer desktops, never on touch or with reduced motion.

**Reduced motion is honoured everywhere.** The hero shader draws one still frame, the marquee becomes a scrollable row, and scroll-driven effects rest in their final state.

**Focus without fading below contrast.** The HUFFS story highlights the step in view by colour (from `--ink-3` to full ink), not by opacity. The first version dimmed other steps to 28% opacity, which Lighthouse measured at 1.9:1. `--ink-3` measures 4.55:1, so every state passes AA.

**Animation audit (5 December 2026).** A read-only audit following the improve-animations skill ran on Opus 5.5 (Fable 5.2 needed usage credits) and wrote five plans to `plans/`. All five are applied and checked in a browser:

- The first-visit intro flag (`html[data-intro]`) is cleared on the first client-side route change (`components/layout/Intro.tsx`). Before, every later page also waited the intro's 560 ms.
- The magnetic Book Now writes the `translate` property, not `transform`, so `.btn:active` still presses it to 0.97. The pull is capped at 6 px, half the 12 px gap to the WhatsApp button that sat beside it until 6 December.
- The segmented control's thumb slides in 250 ms (was 420 ms) with the same springy curve, does not slide on first paint (on Arabic pages it used to sweep across the whole control after hydration), and jumps with reduced motion.
- Nav and tab bar read two booleans from `useScrollState`, so they re-render when one flips, not on every scroll frame.
- Smaller timing fixes: 0.97 press scale on the menu button and phone tabs, 160 ms card press, 250 ms tab-bar shrink, 150/250 ms treatment-tab view transition on the easing tokens, the skip link appears without a slide, the intro fades out on `--ease-out`.

**Hero entrance fill.** The entrance holds its last frame (`both`), which left `filter: blur(0)` on every hero child. Any filter makes an element a backdrop root, so the glass WhatsApp button inside its row could not blur the page behind it. Only the children that hold glass (`[data-enter] > :has(.glass)`) now use `backwards` and drop the filter when the entrance ends. The audit's own fix, removing the `to` keyframe, still left `blur(0px)` in Chromium. Since 6 December the WhatsApp button is a corner bubble outside the hero; the rule stays for any glass a hero row holds.

Switching every child to `backwards` was tried first and dropped. Releasing the filter repaints the heading, Chrome then logs it as the LCP at the end of the entrance, and Lighthouse's mobile LCP went from about 1.1 s to 4.5 s on every page. Nothing on screen changed; only when Chrome records the paint did.

**Added on the owner's go-ahead (6 December 2026).** The audit's three optional additions:

- **Theme crossfade.** Choosing Auto, Light or Dark crossfades the whole page in 260 ms through a same-document view transition (`components/layout/GlassControls.tsx`). The old 400 ms fade on `body` is gone: it faded the page background while the nav, cards and buttons snapped. During the switch (`html[data-theme-switch]`) the theme control sits outside the crossfade, so its thumb slides once instead of leaving a fading copy on the old option. Every other CSS transition is off for those 260 ms, so links and labels don't replay their colour fade and arrive late. Browsers without view transitions, and visitors with reduced motion, switch at once.
- **FAQ answers** open and close in 260 ms on `--ease-out` (`::details-content` with `interpolate-size`, `app/components.css`). Opening one answer closes the open one, and both move together. Browsers without `interpolate-size` open answers at once, as before.
- **Reviews filter.** A new filter fades its list in over 200 ms (`@starting-style`). The first chip press arms it, so nothing fades on page load.

## Hero

**A small WebGL shader stands in for a video.** There is no hero video yet, so the hero shows a water-caustics shader in the brand colours. It is drawn with about 100 lines of plain WebGL rather than a library. The first version used OGL, which checks the shader's compile result immediately and so blocks the main thread while the GPU compiles. The current version uses `KHR_parallel_shader_compile` and polls once per frame. It starts only when the hero is near the viewport and the browser is idle, pauses off-screen and in background tabs, caps pixel density at 1.5, and fades back to the CSS gradient if the GPU context is lost. Devices with software-rendered WebGL (no GPU) keep the CSS gradient, because drawing a full-screen shader on the CPU stalls the page.

**The shader stays although the design skill reserves effects for tech brands.** The brief asked for a liquid, Apple-like hero. Everything else on the page is photographs (some of them generated stand-ins, see Look), brand artwork and type.

## Look

**Palette.** Colours were sampled from the brand's own material (logo, Instagram) with `scripts/extract-palette.mjs` and tuned in `design/tokens.json`: porcelain, linen, blush, champagne gold, hammam jade, bordeaux and plum. `scripts/check-contrast.mjs` regenerates `app/tokens.css` from that file and fails the build if a text pair drops below AA.

**Liquid Glass.** Glass surfaces take their tint from the theme they sit in (`var(--glass-surface, var(--surface))`). That lets the HUFFS panel, which is dark in both themes through a scoped `data-theme="dark"`, carry dark glass controls inside a light page.

**Dark theme is a deep burgundy, not brown (6 December 2026).** The owner found the first dark ground (`#17110F`, a warm brown-black) read brown on phones, where the hero fades straight into it. The dark grounds keep the same lightness steps but move to the wine hue of the brand's bordeaux: ground `#1F0E11`, surface `#2A161A`, raised panels `#351F24` and `#3D262B`, hairlines `#452E33` (all in `design/tokens.json`; every dark text pair still passes AA). The browser bar colour and the hero shader's dark ground use the same `#1F0E11`.

**Glass is Clear by default, in both themes (6 December 2026).** The owner's choice. `--glass-tint` starts at 0 and the footer's Clear ↔ Tinted slider still lets a visitor tint it (kept in `mc-glass`; anyone who already moved it keeps their setting). Fully clear bars lost their labels over bright photos, so the floating bars (nav, phone tab bar, menu) do what iOS clear glass does: their text and icons carry a soft halo in the page colour, what shows through is dimmed a little in dark mode and lifted a little in light mode, and inactive tab labels use full ink. All three fade out as the glass is tinted.

**Generated treatment images, not stock (6 December 2026).** The owner asked for a picture on every treatment card that shows the treatment. The business's own Instagram covers carry burned-in captions or collages, and a search of openly licensed photos found one usable frame, so 16 cards now show stand-ins generated in Google Flow (Nano Banana) to one brief and one palette. The HUFFS and blow-dry cards keep the business's own photos.

- They show tools, products, hands, or guests with their eyes closed or seen from behind. None shows a result, a before/after or a brand, so no image makes a claim about the salon's work.
- The audience is conservative: the massage image is cropped to its top 80% so no bare side shows, and back cleansing uses the more covered of its two variants.
- Each is marked `generated: true` in `scripts/images.config.mjs`, and `Picture` renders `data-placeholder="generated-photo"`, so they are easy to find and replace. Prompts and picks are in `assets/SOURCES.md`. The owner is asked to replace them with real photos (`OWNER_CHECKLIST.md`, item 5).
- Before this, the cards showed brand artwork (gradient meshes, lip swatches, water light, a drawn hammam arch). `components/visual/BrandArt.tsx` stays, and `"art:<variant>"` in `content/services.json` still works.

**Fonts.** Fraunces (display) and the system UI face with Geist as fallback for Latin text (English inside Arabic pages uses the same), Alexandria for all Arabic text, all under the SIL Open Font License and self-hosted by `next/font`. SF Pro is not self-hosted; Apple devices get it from the system stack. Arabic used to pair Alexandria headings with IBM Plex Sans Arabic body text. That added six font files (three static weights, two Unicode ranges each), and each one re-shapes the whole Arabic page when it arrives. Alexandria is variable, so one family in two files now covers every weight. To bring Plex back, re-add it in `app/[locale]/layout.tsx` and point `--ff-ar-body` at it.

**Arabic copy uses the feminine imperative** (احجزي، راسلينا) because the audience is mostly women. The owner is asked to confirm (`OWNER_CHECKLIST.md`); neutral phrasing is a small change in `messages/ar.json`.

## Accessibility

- Links keep their visible text as their accessible name (WCAG 2.5.3). Extra context such as "opens in a new tab", "out of 5" or a review count is added as visually hidden text rather than replacing the name with `aria-label`.
- The reviews marquee is a labelled, focusable region: focusing it pauses it, and with reduced motion it scrolls by keyboard.
- The HUFFS panel grid had no column template, so on phones the product stage (`min-height` plus `aspect-ratio`) set a minimum width wider than the panel and the copy was cut off. The panel now uses `minmax(0, 1fr)`, and `scripts/qa-overflow.mjs` checks every page for clipped content.

## QA setup

**Microsoft Edge, not Playwright's Chromium.** Playwright's own browser build was not downloaded on the build machine; Edge is installed and is Chromium. `QA_BROWSER=chromium` switches back. On 6 December Edge staged an update (158.0.4370.45 → .61) while running, and Lighthouse's headless Edge then never opened its debugging port. Lighthouse ran in Google Chrome instead (`CHROME_PATH="C:/Program Files (x86)/Google/Chrome/Application/chrome.exe"`). Restarting Edge to finish the update should restore the default.

**Lighthouse runs in the page's language and reports the median of three runs.** Single runs of the Arabic home page varied between 84 and 98. Two causes were found:

1. Run-to-run noise, so each page runs three times and the median is kept.
2. Edge's built-in translator. With an English browser on an Arabic page, it runs language detection on the page's text, about 300 ms of main thread in Lighthouse's throttled run. With the browser set to Arabic, as an Arabic-speaking visitor's would be, the same page scored 99–100. Lighthouse turns off Chrome's translator but not Edge's.

Ideas that were tested and dropped:

- Blocking the shader made no difference to these numbers.
- `content-visibility: auto` on sections helped slightly but blanked full-page screenshots and hid below-the-fold content from the overflow and contrast checks.

**axe waits for entrance animations to finish** before sampling colours. A half-faded hero button is not what a visitor reads. Desktop passes run with motion on and mobile passes with reduced motion, so both states are covered.

## Known headroom

- **What the LCP figure measures.** Chrome does not log the hero heading as the LCP: the heading first paints fully transparent (its entrance starts at opacity 0), and fading in does not repaint it. The reported LCP is the first-visit intro wordmark, or the largest text painted opaque. The heading itself finishes fading in about 1.1 s after first paint, 1.5 s on a first visit with the intro, and reads well before that. Showing the heading without a fade would make the number describe the heading; that is a design choice for the owner.

- The home page HTML is about 242 KB before compression (45 KB over the wire), mostly the React Server Components payload for the treatment explorer and the doubled marquee track.
- The Fraunces file is 146 KB because it carries the optical-size, softness and wonk axes plus italics. Dropping the `SOFT` and `WONK` axes would cut it if the display style can do without them.
