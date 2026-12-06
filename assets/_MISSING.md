# What we could not get (2026-12-05)

Nothing below was bypassed. If a page asked for a login or showed a challenge, I stopped there.
Drop replacements into `assets/raw/user-provided/`, add them to `scripts/images.config.mjs`, and run `pnpm images`.

| What | Why | Stand-in on the site |
|---|---|---|
| **Logo (vector)** | Only the 150 px Instagram avatar exists publicly. The owner sent a transparent raster logo on 2026-12-06; no vector file yet. | The owner's raster logo (sharp at the 44–152 px it is drawn at) |
| **Interior photos (both branches)** | Instagram shows only 12 posts without a login, mostly reel covers with text overlays. The Google Maps place photos (111 Zamalek, 61 Zayed) are mostly customer uploads, so they're reference only. | Water-caustics shader and gradient-mesh art (`data-placeholder`) |
| **Treatment photos (Moroccan bath, Aqua, facials, nails)** | Same as above | AI-generated stand-in per treatment since 2026-12-06 (Google Flow, `assets/raw/generated/`, `data-placeholder="generated-photo"`). Before that, brand art |
| **Team portraits** | No approved portraits; staff appear only in reels | Initial monograms |
| **Hero video loop** | Reels need a login to download full video; low-res covers aren't hero quality | WebGL caustics shader |
| **Instagram posts beyond the latest 12** | Instagram shows a login wall after the first 12 posts | Grid uses 6 of the 12 |
| **Instagram highlights ("Prices", "Hair treatment", "Reviews"…)** | Stories need a login | Prices are `TODO_OWNER` |
| **Facebook photos and posts** | Login wall after the page intro | Intro facts used: Zamalek address, booking number |
| **TikTok videos** | Only the bio rendered | Bio facts used (phone numbers flagged) |
| **huffs.net/products.json by script** | Cloudflare challenge on `curl`. Read normally in a browser instead | n/a, data captured |
| **Masr El Gedida (Heliopolis) branch** | Not on Google Maps, Instagram bio or Facebook. Probably closed | Not shown |
| **moscowcolors.com** | Listed on Facebook; no response | Site uses `NEXT_PUBLIC_SITE_URL` |
