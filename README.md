# larkin-site

Static landing site for **Larkin**, the AI memory wristband. Served by GitHub Pages from `main` at **https://getlarkin.com**.

## The homepage is v13 (5 December 2026)

`index.html` is the v13 design (`/v13/v13.css`, `/v13/v13.js`), with the homepage's sharing tags, `Organization` JSON-LD, Meta pixel (`homepage-meta.js` + noscript) and PostHog. Its checkout links carry `client_reference_id=home_v13`; `data-segment="general"`, so beta signups reach Loops as `site-general` and `reserve_clicked` / `InitiateCheckout` carry `general`. The previous homepage (the V5 design below) is in Git history: revert the commit that made this change to bring it back. `/v13/` stays up as before (noindex), so old links keep working.

The homepage test that led here ran from 2 to 5 December 2026: each browser got A (the V5 homepage) or B (`/v13/`) with equal probability. Paid Stripe sessions by `client_reference_id`: `general_v13_v1_a` 5 of 101 exposed browsers, `general_v13_v1_b` 10 of 117, plus 4 paid with the plain `v13` reference, most likely B visitors whose stored assignment was lost. `homepage-test.js` is no longer loaded by the homepage; its events (`home_v13_v1_exposed`, `home_v13_v1_reserve_clicked`) and references stay reportable for that period. The retired hero test remains reportable under `home_hero_v1_exposed` and `general_hero_v1_a` / `general_hero_v1_b`.

## The V5 design (the homepage from 7 October to 5 December 2026)

`index.html` now links `v5.css` and `v5.js` at the root; `larkin.css`/`larkin.js` stay for `/how-it-works/` and `/v4/`. The same design is kept at `v5/` (`index.html`, `v5.css`, `v5.js`), sharing the root `/media/` and `/fonts/`. Same copy, headline and brand system as `/`; the finish is turned up: an ink curtain with the wordmark that lifts off the hero film (once per visit), the headline rising line by line, the film shrinking into a card as you scroll, the read-along statement on ink with the key phrase turning lime, a pinned close-up of the module scrubbed by scroll (39 frames cut from the hero film's 4K master into `media/ring/`, landscape plus a portrait crop for phones), hairline section rules with their index, spec numbers that count themselves in, grain on the dark surfaces, and the wordmark as a full-width signature in the footer. `noindex`, disallowed in `robots.txt`; its checkout links carry `client_reference_id=v5`.

## The founder batch number: `batch.json` (20 November 2026)

"703 of 1,000 reserved" is live. `batch.json` holds `reserved = base + paid`, where `paid` is every paid $10 reservation since `since` on the two Stripe Payment Links: the wristband one (`plink_1UKykLHdUP5dvvmEN18O4EXF`, all the Larkin pages) and the pip one (`plink_1UdlBfHdUP5dvvmEiZGqjEmW`, `/pip/` only), so the pages show one shared batch. `.github/workflows/batch-count.yml` runs `scripts/batch-count.mjs` every 15 minutes (GitHub's schedule can run late) and commits `batch.json` only when the number moved; Pages then redeploys. Pages that show the number load `/batch.js`, which puts it into every `[data-reserved]` (and the homepage meter's bar and count-up); the 703 written in the HTML is the fallback. The job needs the repo secret `STRIPE_BATCH_KEY`: a restricted live key with Checkout Sessions read only. Change `base`, `since` or `size` in `batch.json` by hand; the job keeps them. Refunds are not subtracted. Run it now from Actions › founder batch count › Run workflow.

## The pip page: `/pip/` (20 November 2026)

The playful-brand test for Meta ads: pip, the small cushion that sits on the back of a phone, in four colours, sold under the Larkin name. Self-contained in `pip/` (`index.html`, `pip.css`, `pip.js`, `img/`), Bricolage Grotesque + DM Mono, none of the shared stylesheets. `?pip=blue|bone|black` opens it in that colour so an ad and the page can match. Same pixel and PostHog as the other pages, but its own Payment Link (product "pip founder edition, reservation", $10, redirects to `/thanks/`), with `client_reference_id=pip`; reserve clicks send `reserve_clicked` / `InitiateCheckout` with segment `pip`. `noindex`, not in the sitemap. The ad renders and their source live outside this repo.

## The Apple Watch page: `/watch/` (12 October 2026)

A page for the conversations that are about the Watch app rather than the bracelet, so they no longer land on the hardware pitch. `watch/index.html` is built on the homepage's `v6.css` + `v6.js` (so the beta form, the watch player, the reveals and the header pill all work unchanged) plus `watch/page.css` for its own hero and three steps. The hero stage is the watch recording in front of the iPhone’s conversation page (“Lunch with Jane”, in the Oct 13 app design, rebuilt in HTML as `.wph`), where the four cards rise in one by one on a 14 s CSS loop and a soft lime ring leaves the watch as each one lands (all static under reduced motion). Its `<html data-segment="watch">` makes sign-ups reach Loops as `source=site-watch` and the Meta `Lead` / PostHog `beta_signup` events carry `watch`, so they can be told apart from the homepage's beta card. The app section (the five cards and the Mirror deck) is a verbatim copy of the homepage's `#app` section: when that changes, copy it again. Order: hero with the watch and the invite form → how it works (three steps) → the app → your audio (three privacy cards + link to `/how-it-works/#audio`) → the bracelet, once (reserve, `client_reference_id=watch`) → questions → closing. Share image `media/share-watch.jpg` (1200×630). Linked from the homepage's beta card, its FAQ and its footer, and in the sitemap.

## 2026 redesign (branch `redesign`)

The homepage is rebuilt for the new band and the new app, in the app's own design language: DM Sans, white canvas, `#151515` ink and feature cards, `#F0F0F0` cards, lime `#DEFA55` for the one thing to press.

- `index.html` — the new homepage, same storyline as before: hero film → read-along statement → how it works → the app (Chronicles, Day, Insights, Topics, Mirror) → use cases → privacy → reserve → compare → the device and specs → FAQ.
- `larkin.css`, `larkin.js` — its styles and progressive enhancement. The hero film plays once over its own last frame, and the copy flips between ink and white with the footage (dark from 0.7 s to 5.1 s, measured from `media/hero-*.mp4`: re-measure if the film changes). In the read-along statement, a lime highlighter sweeps across the phrase in `<mark class="marker">` once the reading reaches it.
- `media/` — the new photos, app screenshots and hero film (1080p and 720p H.264, no audio), each image as `.webp` with a `.jpg` fallback.
- Hero loading: the film is requested as soon as `larkin.js` runs, not after the load event. Portrait screens get `media/hero-0928-phone.mp4` (a 720×1080 crop around the wrist, 1.5 MB) and `hero-0928-poster-phone.webp`; wide screens get 1080p (720p below 1100 px or on save-data). DM Sans is self-hosted in `fonts/` because the Google Fonts stylesheet blocked first paint. On a simulated 4G connection the film starts about 0.5 s after opening, down from about 9 s.

The audience pages (`leaders/`, `parents/`, `journal/`), `thanks/` and `404.html` still use the older `styles.css` and `site.js` below until they move over.

## Structure

Three audience-targeted pages sharing one poster-style design system:

| Path | File | Audience | Palette |
|---|---|---|---|
| `/` | `index.html` | general | cobalt `#1B44E5` |
| `/parents/` | `parents/index.html` | parents | leaf `#9CC17B` |

- `styles.css` — the whole design system, shared by all three pages
- `site.js` — progressive enhancement only (nav disclosure, sticky-header state, checkout tracking)
- `assets/` — shared images, each as `.avif` + `.jpg` at several widths
- `favicon.svg`, `404.html`, `CNAME`, `robots.txt`, `sitemap.xml`

No build step, no framework. Type is Anton (display) + DM Sans (body) from Google Fonts; ADHD adds Knewave, parents adds Newsreader italic.

## How theming works

Each page sets `data-theme` on `<html>` (`general` / `adhd` / `parents`). `styles.css` defines one custom-property block per theme — `--hero-field`, `--piles-rule`, `--res-cta-bg` and so on — and every rule below reads those. **The three pages share one class vocabulary and differ only in `data-theme` and their copy.** To restyle a section across all three audiences, edit the rule once; to change one audience's colour, edit that theme block.

## Responsive

Mobile-first, real breakpoints — no fixed-width viewport. Verified with no horizontal overflow at 390 / 500 / 768 / 900 / 1440px.

- **600px** — brand tagline appears
- **700px** — three piles go 3-up
- **900px** — desktop nav replaces the disclosure menu; hero becomes the overlay composition; `#how` becomes the 2×2×2 checkerboard; stats go 4-up
- **1000px** — features card sits beside its grid; reserve gallery moves alongside the copy

Below 900px the hero stacks photo-over-copy and `#how` alternates copy/photo so two photos never sit together. The hero is `clamp(560px, 75vw, 1080px)` tall, so it reproduces the approved 1440×1080 composition exactly at the design width.

Fluid type uses `clamp()` throughout, with each maximum matching the approved 1440px value.

## Performance

Images are served as AVIF with a JPEG fallback via `<picture>`, at multiple widths with `srcset`/`sizes`. A 390px phone downloads roughly **150KB of imagery for the whole page** — the hero alone used to be 1.79MB. Hero images are preloaded with `fetchpriority="high"`; everything below the fold is `loading="lazy"` with explicit `width`/`height` to avoid layout shift.

Two notes for anyone touching `assets/`: `<source>` is given `display: none` in the stylesheet because `picture { display: contents }` would otherwise let it consume a grid cell, and `overflow-x` on `body` is `clip` rather than `hidden` because `hidden` silently breaks the sticky header.

## Section order (identical on all three pages)

Header → hero (1080px, full-bleed audience photo) → "Nothing to press" strip → three piles → how it works (`#how`, 2×2×2 checkerboard) → features → hardware (`#hardware`) → statement band → reserve (`#reserve`) → footer.

## Checkout

All three reserve CTAs point at the Shopify cart permalink:

```
https://getlarkin.myshopify.com/cart/48311739383947:1
```

Planned: swap to a **distinct Stripe Payment Link per segment page**, so conversion is attributable per audience.

## Tracking

Meta Pixel `1033614279315561` fires `PageView` on all three pages, and `site.js` fires
`InitiateCheckout` on any click through to Shopify, tagged with `content_category` =
the page's segment. That is what makes the three audiences distinguishable in Meta
reporting while they share one checkout URL.

`InitiateCheckout` deliberately sends **no** `value`/`currency` — see below.

## Known gaps

- **Checkout currency is SGD while the pages say "$10".** Four things must agree before
  ads run: on-page copy, the Shopify market, the pixel's `currency`, and any future
  `Offer` structured data. Until then `site.js` omits value/currency rather than
  reporting a figure that does not match the charge.
- **The header and hero CTAs scroll to `#reserve`; only the reserve CTA leaves for
  Shopify.** That is the approved design, but on mobile `#reserve` is many screens down.
  Worth an A/B test against sending them straight to checkout.
- **JSON-LD is `Organization` only.** `Product`/`Offer` markup is deliberately omitted
  until the currency question is settled, so the page never publishes a price that
  disagrees with the charge.
- Fonts still load from Google. Self-hosting would remove two external origins and one
  render-blocking stylesheet from the critical path.
- Hero source images are 1200×896, so they upscale slightly on wide desktop displays.

## History

The previous blue/navy single-page design is preserved on the `old-blue-site` branch.
