# Number Lab — project guide for AI assistants

A **Georgia Lottery number generator + Mega Millions statistics** web app.
Theme: a green-felt casino with gold foil and neon accents (Fraunces serif +
system sans + SF Mono). Mobile-first, but uses the full width with a
multi-column layout on wide screens.

Before touching analytics or any page `<head>`, read "Owner switch (GA4)" and "Cookie banner and consent" below.

## Stack
- **Vanilla HTML/CSS/JS. No build step, no dependencies, no framework.**
- Just open `index.html` in a browser. Fonts (Fraunces) load from Google Fonts.

## Multi-page (not an SPA)
Each tab is its own HTML page with its own SEO `<head>`:
- `index.html` = Draw (home, `/`), `build.html`, `stats.html`, `account.html`
  (account is `noindex`).
- The **header, footer, nav handle, and bottom tab-bar are duplicated** in every
  page (the tab-bar items are `<a>` links; the current page's link has
  `.active` + `aria-current="page"`). If you change the chrome, change it in all
  four pages. `app.js` is shared and **initializes each section only if its root
  element exists** (`initDrawPage`/`initBuildPage`/`initAccountPage` + `renderStats`).
- Each page's main heading is the `<h1 class="title">`; the brand wordmark is a
  `<span>` (not an h1) so every page has one unique H1.

## Files
- `index.html` / `build.html` / `stats.html` / `account.html` — the four pages.
  Shared `<head>`: SEO meta, Open Graph, Twitter, geo=US-GA, full favicon set +
  `manifest.json`. Home has WebApplication JSON-LD; subpages have BreadcrumbList.
- `styles.css` — all styling + animations. CSS variables at `:root` define the
  palette (`--felt`, `--gold`, `--neon`, `--cream`, etc.) and `--gold-foil`.
- `app.js` — everything dynamic: stats/probability math, the strategy engine,
  UI wiring, localStorage persistence, the account tab, the ball machine, and
  Number Lab's predictions.
- `data.js` — `LOTTERIES` config + historical draws (newest first). Only
  Mega Millions has real history (320 draws, 05/26/2023 → 06/16/2026).
- `test.js` — math/engine tests. Run with `node --test` (9 tests).

## App structure (4 tabs, single page)
1. **Draw** — user generates *their own* sets (1–15 via the stepper). A ball
   machine spins (~1.5s) then results pop in. **After** the user draws, an
   animated **star** appears that reveals **Number Lab's own 15 predictions**
   (generated with the `due` strategy = `OUR_STRATEGY` in app.js).
2. **Build** — every number ranked by draw frequency (most → least → never);
   tap to assemble a manual set. No history → ranking is hidden, manual only.
3. **Stats** — real combinatorics: jackpot odds `C(70,5)·24`, prize-tier table,
   Pearson χ², z-scores, draw distribution. Recomputed per game.
4. **Account** — profile (editable name), activity, preferences, saved sets.
   All state persists in `localStorage` under key **`numberlab.v1`** (`S`).

## Key conventions / behaviors
- Balls: `.ball.main` = green, `.ball.special` = gold. Number in `.ball-num`.
- Header is a **fixed overlay** that hides on scroll-down; when fully gone a
  centered **`#navHandle`** pill appears to pull it back. Transform-based (no
  layout thrash). `--topbar-h` is kept in sync by a ResizeObserver.
- Tab switch = instant (`scrollTop = 0`), never smooth-scroll (felt laggy).
- Persistence helpers: `loadStore`/`saveStore`, global `S`. `saveSet` adds
  bookmarks; `renderAccount` re-renders the account tab.
- Tests require `data.js`/`app.js` to export under Node — both files end with a
  guarded `module.exports`. Don't remove those guards.

## Important decisions (do not undo without asking)
- **Never fabricate real winning numbers.** Games without real history
  (Powerball, Cash4Life, Lucky for Life) stay no-history and fall back to
  quick-pick, clearly labeled. Add real data only from official/public sources
  (e.g. the GA Lottery PDFs the user provides).
- Mega Ball was **1–25 before April 2025**; 11 older draws have `special: 25`.
  Config `max` is 24 (current rules), so those 25s are intentionally ignored by
  the stats engine. This is correct — leave it.
- SEO targets **Georgia** ("ga"). Canonical/`og:url` use a placeholder domain
  (`https://your-domain.example/`) — replace on deploy.
- Contact is **artivicolab@gmail.com** (footer shows the word "Contact" only,
  via `mailto:`). Built by **artivicolab.com**. Do not expose personal emails.
- Responsible gaming is front-and-center: a fairness note on Draw + a full
  footer (affiliation disclaimer, 1-800-GAMBLER, legal age). Keep it honest —
  no strategy/prediction changes the odds.

## Owner switch (GA4)
GA4 is `G-6CYKFJFLZ0`, loaded by gtag.js. Owner rule (2026-12-25), same on every live site:
- Opening any page with `https://lottery.artivicolab.com/?owner-gradi-7429` saves localStorage
  `owner-gradi-7429` = `1` in that browser. From then on gtag.js is never added on that device: no request to
  googletagmanager.com or google-analytics.com, nothing counted. `https://lottery.artivicolab.com/?owner-gradi-7429=off`
  removes the flag. Nothing is shown to anyone (no banner, no message).
- Where: the inline `<script>` at the top of `<head>` in each of `index.html`, `build.html`, `stats.html`,
  `account.html` (the anonymous function after `function gtag()`). It defines `dataLayer`/`gtag` first (so any
  code calling `gtag` never throws), then checks the flag, then the hostname, and only then creates the
  gtag.js `<script>` and calls `gtag('js')`/`gtag('config')`. There is no 404 page or embed; GitHub Pages serves
  its own 404 without GA.
- GA loads only on the live hostname `lottery.artivicolab.com` (and `www.`). Localhost, preview hosts and
  copies load nothing, unless localStorage `ga-local` = `1` (opt-in for browser tests that need GA hits).
- Rule for future work: any new page, template or GA/tag change must keep this inline check before the tag
  loads (copy the block from `index.html` verbatim). Never add a second GA or GTM loader, or a plain
  `<script src=".../gtag/js">`, that skips it.
- Verify: `grep -n googletagmanager *.html` must show only the `s.src=` line inside the check. Then headless
  Chrome (Playwright, emulate the live host with `page.route` serving local files): a normal visit loads
  gtag.js; `?owner-gradi-7429` and then two other pages send 0 requests to googletagmanager.com or
  google-analytics.com; `?owner-gradi-7429=off` loads it again; localhost never loads it.

## Cookie banner and consent
Owner rule (2026-12-25, same as EBTNearby): GA4 runs with Consent Mode v2 and a cookie banner.
- **Defaults (head script, inside the owner switch, before gtag.js is added):** two `gtag('consent','default')`
  commands, both with `wait_for_update: 500`. EEA + UK + Switzerland (the `region` list: EU27, IS, LI, NO, GB, CH):
  `analytics_storage`, `ad_storage`, `ad_user_data`, `ad_personalization` all `denied`. Everyone else:
  `analytics_storage` `granted`, the three ad signals `denied` (no ads here). Then a saved choice in localStorage
  `numberlab.consent` (`granted` or `denied`) is restored with `gtag('consent','update',{analytics_storage})`.
  The script sets `window.nlGaOn = true` only when GA actually loads.
- **Banner:** `consent.js` (one plain script, `<script src="/consent.js" defer>` right after the GA block in every
  page). It does nothing unless `window.nlGaOn` (so no banner and no footer link with the owner flag, on localhost
  or any other host). Shown on every first visit everywhere until a choice is saved. Two equal 44px buttons:
  Accept = update `analytics_storage: granted`, save `granted`; Decline = update `denied`, save `denied`, delete the
  `_ga` and `_ga_*` cookies (host and parent domains). Text: "We use Google Analytics to count visits. It saves small
  cookies, with no name or contact details." plus, when the browser time zone is in the EEA/UK/CH (every `Europe/*`
  zone, Atlantic islands, Cyprus, EU outermost regions; `ASKED` regex copied from EBTNearby's `needsConsent`),
  "Nothing is counted until you tap Accept.", elsewhere "Tap Decline to stop it." There is no privacy page, so a
  short line under it says the choice can be changed with Cookie settings in the footer. No dashes, no emojis.
- **Footer:** every page has `<p class="footer-cookie" hidden><button data-cookie-settings>Cookie settings</button></p>`
  after Contact; `consent.js` unhides it and a click reopens the banner (focus on Decline).
- **Look:** CSS at the end of `styles.css` (`.cookie-*`, site tokens). Fixed card above the tab bar
  (z-index 40, over the tab bar 30 and nav handle 31): phones full width with 12px margins, from 720px bottom left,
  max 420px. Hidden in print. Fixed, so CLS from it is 0. Measured contrast (2026-12-25): text 10.58:1, note 6.70:1,
  Decline 10.58:1, Accept (#1c1606 on --gold) 8.78:1, footer link 4.94:1 on the lightest felt. At 390x844 the card
  leaves the top 30px of "Pull to draw" visible (on 360x640 and 375x667 that button is already under the tab bar
  without the banner); from 414x896 and on desktop it covers none of it.
- **Rule for future work:** every new page that loads GA must carry the same head block (owner switch + consent
  defaults, copied from `index.html` verbatim), the `consent.js` tag and the footer Cookie settings line.
- **Verify:** headless Chrome emulating the live host (stub Google requests): first visit shows the banner in a US
  and a European time zone with the right sentence; dataLayer shows the two defaults; Decline removes the banner,
  saves `denied`, drops `_ga` cookies and the next page restores `update denied`; the footer link reopens it;
  Accept saves `granted`; `?owner-gradi-7429` and localhost show no banner and no footer link.

## Dates / SEO freshness
- `.githooks/pre-commit` runs `.githooks/stamp-dates.js` on every commit to set
  today's date in `sitemap.xml` `<lastmod>` and the JSON-LD `dateModified`.
  Enabled via `git config core.hooksPath .githooks` (already set in this clone;
  re-run it after a fresh clone). The stamper does safe full read/writes — never
  use `perl -pi` here (it deleted index.html once).

## Running
- App: open `index.html` (serve from root so `/build.html`, `/favicon.ico`,
  `/manifest.json` resolve).
- Tests: `node --test` (from the project root).

See `todo.md` for outstanding work.
