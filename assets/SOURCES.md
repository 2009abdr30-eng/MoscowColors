# Asset sources

Every file in `assets/raw/` and where it came from. All fetched **2026-12-05**.
Processed versions in `assets/processed/` and `public/img/` are derived from these with `pnpm images` (`scripts/process-images.mjs`).

Rights key:
- **Own product**: HUFFS is Moscow Colors' in-house product; images are from its official store. Owner to confirm web use (`OWNER_CHECKLIST.md`).
- **Own channel**: posted publicly by the business on its own Instagram account. Owner to confirm web use and, where a person is shown, that person's consent.
- **Reference only**: not used in production.

## assets/raw/huffs/

| File | Source URL | Rights |
|---|---|---|
| `product-plainwithbackground.jpg` | https://huffs.net/cdn/shop/files/plainwithbackground.jpg?v=1790195957&width=2000 | Own product |
| `logo-huffs.png` | https://huffs.net/cdn/shop/files/Vector_Huffs_name_logo_2K_202609051022.png?v=1790151451&width=1200 | Own product (HUFFS logo) |
| `variant-500fl.png` | https://huffs.net/cdn/shop/files/500fl_ea164623-254e-47d6-9576-3d736cc3927b.png?width=1200 | Own product (500 ml cut-out; label confirms 500 ml) |
| `variant-1000fl.png` | https://huffs.net/cdn/shop/files/1000fl_103a543c-0b6d-4f1f-900b-c396438b67de.png?width=1200 | Own product (1000 ml cut-out) |
| `before-after-res_1.jpg` | https://cdn.shopify.com/s/files/1/1022/5070/9280/files/res_1.jpg | Own product; shows a client's hair (back of head). Not used since 2026-12-06: the salon's own photos replaced it (`assets/raw/user-provided/huffs-ba-*`) |
| `before-after-res_2.jpg` | https://cdn.shopify.com/s/files/1/1022/5070/9280/files/res_2.jpg | Same as above (not used) |
| `before-after-res_3.jpg` | https://cdn.shopify.com/s/files/1/1022/5070/9280/files/res_3.jpg | Same as above (not used) |
| `product-1000ml.jpg` | https://cdn.shopify.com/s/files/1/1022/5070/9280/files/1000ml_image.jpg?v=1790196804 (listed in huffs.net/products.json) | Own product |
| `product-500ml.jpg` | https://cdn.shopify.com/s/files/1/1022/5070/9280/files/500ml_image2.jpg?v=1790196829 | Own product |
| `product-ad.jpg` | https://cdn.shopify.com/s/files/1/1022/5070/9280/files/Ad_fcdd7f33-b62d-4443-b4d4-62dce71ed57c.jpg?v=1790195969 | Own product. Ad artwork with baked-in text; not used on the site |
| `product-store.jpg` | https://cdn.shopify.com/s/files/1/1022/5070/9280/files/Fro_Store.jpg?v=1790195974 | Own product. Ad artwork with baked-in text ("Paraben free", etc.); not used, because those claims are not on the product page |

Product data (prices, variants, description) was read from `https://huffs.net/products.json` and `https://huffs.net/pages/how-to-use` in a normal browser session. A scripted `curl` request got a Cloudflare challenge, which was not bypassed. The data is stored in `content/huffs.json`.

## assets/raw/instagram/

Thumbnails as served on the public profile page (max 640 px). `_posts.json` keeps each file's post URL and date.

| File | Post | Rights | Used |
|---|---|---|---|
| `_profile-avatar-150.jpg` | https://www.instagram.com/moscowcolors/ (profile picture) | Own channel. The business logo | Palette reference only (too small for production) |
| `ig-01-Df-W3ngBZ00.jpg` | https://www.instagram.com/moscowcolors/reel/Df-W3ngBZ00/ (2026-11-20) | Own channel; shows a client from behind | Instagram grid |
| `ig-02-Dd9XnQBIMTq.jpg` | https://www.instagram.com/moscowcolors/reel/Dd9XnQBIMTq/ (2026-10-01) | Own channel; face + text | Not used |
| `ig-03-DbGu2pkoVcS.jpg` | https://www.instagram.com/moscowcolors/reel/DbGu2pkoVcS/ (2026-07-22) | Own channel; staff face | Not used |
| `ig-04-Dgj_tFdMb-p.jpg` | https://www.instagram.com/moscowcolors/reel/Dgj_tFdMb-p/ (2026-12-05) | Own channel; client brows (eyes closed) | Instagram grid |
| `ig-05-DghbiwJMfWe.jpg` | https://www.instagram.com/moscowcolors/reel/DghbiwJMfWe/ (2026-12-04) | Own channel; face | Not used |
| `ig-06-DggE6r6hzsM.jpg` | https://www.instagram.com/moscowcolors/p/DggE6r6hzsM/ (2026-12-03) | Own channel; screenshot of a personal text post | Not used |
| `ig-07-Dga4IichHhg.jpg` | https://www.instagram.com/moscowcolors/p/Dga4IichHhg/ (2026-12-01) | Own channel; client brows | Not used |
| `ig-08-DgaHzeYI0q7.jpg` | https://www.instagram.com/moscowcolors/reel/DgaHzeYI0q7/ (2026-12-01) | Own channel; team member's face | Instagram grid (consent: TODO_OWNER) |
| `ig-09-DgYUE5OkSJw.jpg` | https://www.instagram.com/lipcolorbyraniarefaatt/p/DgYUE5OkSJw/ (2026-11-30) | Rania Refaat's PMU account (linked from @moscowcolors bio); client lips close-up | Instagram grid |
| `ig-10-DgYGMdrovij.jpg` | https://www.instagram.com/moscowcolors/p/DgYGMdrovij/ (2026-11-30) | Own channel; product only (scrub jar) | Instagram grid |
| `ig-11-DgX0a9rxgjq.jpg` | https://www.instagram.com/lipcolorbyraniarefaatt/p/DgX0a9rxgjq/ (2026-11-30) | Rania Refaat's PMU account; client portrait | Instagram grid (consent: TODO_OWNER) |
| `ig-12-DgSQU9DoCRc.jpg` | https://www.instagram.com/moscowcolors/reel/DgSQU9DoCRc/ (2026-11-28) | Own channel; client brows (eyes closed) | Instagram grid |

## assets/raw/facebook/, assets/raw/tiktok/, assets/raw/google-maps-reference/

No files downloaded. See `_MISSING.md`. Facts read from these pages (addresses, hours, ratings, phone numbers, follower counts) are in `content/*.json`, each with `source` and `fetchedAt`.

## assets/raw/generated/

**AI-generated stand-ins, not photographs of Moscow Colors, its rooms, staff or guests.** Made on **2026-12-06** in Google Flow (Nano Banana, image model, 0 credits) through the owner's own Flow account, because the business has no usable photo of these treatments (see `_MISSING.md`). Each is a 2048×2048 JPEG; two variants were made per prompt and one picked. The originals stay in the owner's Flow account (tiles named `MoscowColorsServices-scene-NN-vN`) and in `C:\Users\abd20\flow-mcp-out\MoscowColorsServices\` on the build machine.

Rules the prompts followed: show tools, products, hands, or guests with their eyes closed or from behind; no before/after or result claims; no brands or labels; one warm palette for the whole set. Every image is marked `generated: true` in `scripts/images.config.mjs`, and the page marks it `data-placeholder="generated-photo"`. Replace each with the owner's own photo as it arrives (`OWNER_CHECKLIST.md`).

Each prompt ended with the same style line: *"Photorealistic editorial beauty-spa photograph, square format. Warm soft window light, shallow depth of field, 50mm lens, natural skin texture. Palette of cream linen, blush pink and champagne gold with small deep bordeaux accents. Calm, clean and uncluttered."* (macro lens for the two eye close-ups; still lifes added "Every container and tool is plain and unbranded").

| File | Flow scene · variant | Subject in the prompt | Processing |
|---|---|---|---|
| `svc-moroccan-bath.jpg` | 17 · v1 | Brass bowl of sugar scrub with rose petals and cloves on wet hammam marble, black kessa glove, copper bowl, steam | none |
| `svc-divine-aqua-therapy.jpg` | 18 · v2 | Relaxed woman, eyes closed, cream face mask, hair in a towel, steam | none |
| `svc-diamond-asmr.jpg` | 19 · v2 | Soft brush swept across the cheek of a relaxed woman, eyes closed, dim warm light | none |
| `svc-massage.jpg` | 20 · v1 | Therapist's hands working oil into the shoulders of a woman lying face down, face turned away | cropped to the top 1640 px |
| `svc-aqua-hair-spa.jpg` | 21 · v2 | Long dark hair in a backwash basin, warm water, scalp massage, face out of frame | none |
| `svc-waxing.jpg` | 22 · v1 | Wooden spatula lifting honey-coloured wax from a warmer, strips and cotton pads on marble | none |
| `svc-haircut.jpg` | 23 · v2 | Stylist combing and trimming long dark hair, seen from behind | none |
| `svc-hair-extensions.jpg` | 24 · v1 | Stylist clipping a weft of extensions into long dark hair, seen from behind | none |
| `svc-deep-facial.jpg` | 25 · v1 | Facialist brushing a clay mask onto a client's cheek, hair in a towel | none |
| `svc-hydrafacial.jpg` | 26 · v1 | Unbranded hydrodermabrasion wand on a relaxed client's cheek, eyes closed | none |
| `svc-back-cleansing.jpg` | 27 · v1 | Gloved facialist brushing a cream mask across a client's upper back | none |
| `svc-permanent-makeup.jpg` | 28 · v2 | Gloved hand with a PMU pen above a tray of nude, rose and berry pigments | none |
| `svc-lash-extensions.jpg` | 29 · v2 | Tweezers placing one lash extension on a closed eye, gel pad | none |
| `svc-lash-brow-lift.jpg` | 30 · v2 | Spoolie combing full brow hairs upward above a closed eye | cropped to the inner 1580 px square (the model framed it inside a border) |
| `svc-pmu-removal.jpg` | 31 · v2 | Gloved hand pressing a cotton swab along a relaxed client's brow, dropper bottle behind | none |
| `svc-manicure-pedicure.jpg` | 32 · v1 | Manicurist filing a client's natural oval nails over a linen towel, rose-petal bowl, nude polish | none |

The HUFFS hair treatment (`ba-2-after`) and blow-dry (`ig-01`) cards keep the business's own photos.

## assets/raw/user-provided/

| File | Source | Rights | Used |
|---|---|---|---|
| `logo-moscow-colors-round.png` | Sent by the owner in the project chat, 2026-12-06 (1340×1340, transparent, cut to sit in a circle) | The business's own logo | Image `logo`: the nav and footer badges. Also `public/logo.png` (structured data) |
| `logo-moscow-colors.webp` | Sent by the owner in the project chat, 2026-12-06 (2000×1117, transparent) | The business's own logo | The M/C/leaf mark cut from it by `scripts/make-icons.mjs`: `app/icon.svg` and `app/apple-icon.png` |
| `huffs-ba-1-before.jpg`, `huffs-ba-1-after.jpg` | Sent by the owner in the project chat, 2026-12-06 (960×1280 each): the salon's own before/after of client 1: frizzy crown, gloved hand lifting a section → the same crown, smooth and glossy | Own work; shows a client's hair. Consent: TODO_OWNER | Images `ba-1-before` / `ba-1-after`: the HUFFS sliders. No crop, no grade |
| `huffs-ba-2-before.jpg`, `huffs-ba-2-after.jpg` | Sent by the owner in the project chat, 2026-12-06 (960×1280 each): the salon's own before/after of client 2: shoulder-length tight curls with caramel ends, from behind → straight to below the shoulders, from behind | Own work; shows a client's hair. Consent: TODO_OWNER | Images `ba-2-before` / `ba-2-after`: the HUFFS sliders (`ba-2-after` is also the Hair treatments card). No crop, no grade |
| `huffs-ba-3-before.jpg`, `huffs-ba-3-after.jpg` | Sent by the owner in the project chat, 2026-12-06 (960×1280 each): the salon's own before/after of client 3: long frizzy waves, from behind → long, straight and glossy, from behind | Own work; shows a client's hair. Consent: TODO_OWNER | Images `ba-3-before` / `ba-3-after`: the HUFFS sliders (also the home page's HUFFS feature). No crop, no grade |
| `huffs-ba-4-before.jpg`, `huffs-ba-4-after.jpg` | Sent by the owner in the project chat, 2026-12-06 (960×1280 each): the salon's own before/after of client 4: frizzy curls with highlights, from behind → straight and shiny, from behind | Own work; shows a client's hair. Consent: TODO_OWNER | Images `ba-4-before` / `ba-4-after`: the HUFFS sliders. No crop, no grade |

## Generated in code (no external source)

| Asset | Where |
|---|---|
| Water-caustics hero shader | `components/visual/Caustics.tsx` (OGL) |
| Gradient-mesh, lip-swatch and hammam-arch art | `components/visual/BrandArt.tsx` (CSS/SVG, `data-placeholder`). No treatment card uses it since 2026-12-06; still available as `"art:<variant>"` in `content/services.json` |
| Film grain texture | `assets/textures/grain.svg` → inlined in CSS |
| Wordmark | `components/brand/Wordmark.tsx`: the logo badge plus the name set in Fraunces |
| OG cards (1200×630) | `public/og/*.png`, rendered by `scripts/process-images.mjs` |

## Fonts

Fraunces, Geist and Alexandria (Arabic body and display), all under the SIL Open Font License, self-hosted at build time with `next/font/google`. SF Pro is **not** self-hosted; Apple devices use it through the system font stack.
