# Changelog

All notable changes to Grandma Guard are documented in this file.

## 2.5.0 - Development preview

### Family support and recovery

- Scan the open message from the popup in supported webmail. The popup shows advice without receiving the email body.
- Spot pressure to send money, stay on the phone or keep a transfer secret. New checks also cover fake toll notices and misleading notification prompts.
- Find protection, website lists, family tools, email privacy, activity and backup in six settings sections. The Grandma preset now keeps your email learning choice.
- Save an optional trusted contact on this device. Recovery help shows their number without contacting them automatically. Settings backups exclude the contact.
- Turn on 48-hour extra protection from recovery help. Flagged download warnings hide the continue button while it is active. Strict mode and family blocks prevent trusting a site from its warning screen.
- Download a private activity summary with the last 48 hours of recorded times, hostnames and actions.
- Preview reports using just the domain and category. Opening a GitHub draft shares those fields with GitHub. Submitted issues are public. Private support remains available separately.
- The website preview adds a redesigned homepage and pages for private checks, recovery, scam examples, rule search and reporting. Maintainers can prepare unsigned rule changes offline.

## 2.4.0 - Development build

### Safety center and download warnings

- Check a link or message locally without visiting the address. On supported browsers, read a QR code from a PNG or JPEG image.
- Open recovery steps, browse common scam examples, search reviewed warnings and blocks, or preview a public GitHub report from the safety center.
- Use the popup shortcuts to open the checker or get help after a suspected scam.
- Recognize remote access requests, fake refund calls, government threats, fake job checks, secret payments, wallet recovery requests, gift card codes, guaranteed crypto returns and delivery fees.
- Pause before opening links to remote access installers, programs disguised as documents and downloads presented as verification or refund steps. These checks cover links, not every browser download.
- Keep warnings for dangerous requests from familiar senders. Reviewed blocks and risky download checks take priority over ordinary trusted-site exceptions.

## 2.3.0 - Local development build (not published)

- Added local ClickFix warnings for combined fake-verification and paste-and-execute instructions, excluding article/code examples and editable fields.
- Added targeted plain-text copy protection for selected links, common payment addresses, and commands. Stops later copy-event handlers; does not intercept every clipboard API or protect against OS malware.
- Added an Options toggle for clipboard/verification safety, included in settings export/import.
- Added bundled and dynamic browser network rules for reviewed signed host/path indicators; warning-only domains remain unblocked.
- Added the declarativeNetRequest permission. No clipboard-read or clipboard-write permissions, telemetry, or URL reputation queries.
- Fixed signed remote packs being normalized before caching, which could invalidate subsequent signature verification.
- Added local unit and Chromium integration tests; no real threat pages or OS clipboard operations are used by those tests.

- Stop suspicious clicks, pasted links and password submissions before the browser acts. Check the destination set by the submit button, too.
- Warn when a short link hides its destination without visiting it on hover. Opening a link once no longer makes it a permanent exception.
- Check for suspicious links, requests for sign-in codes and instructions to move money to a so-called safe account even after a previous message was marked safe.
- Keep downloaded rules in their signed form so they can be verified again. Manual refreshes reject older cached versions. Signing tools check for mismatched keys and accidental replacement.

## 2.2.0 - 2026-10-28

This release improves compatibility with legitimate websites and adds signed global threat rules for fast protection against reviewed malicious domains and rotating campaign URLs.

### Added

- Signed global exact-host, domain-warning, and domain-plus-path threat rules
- A reviewed block for the reported `dbh01pghubcc738qo100.ironboostlabs.com` host
- A campaign rule covering rotating `ironboostlabs.com` subdomains using `/pibroy92hf/`
- Regression coverage for global rules, legitimate telephone links, and site JavaScript controls

### Fixed

- Normal websites can use `javascript:` controls without Grandma Guard intercepting their internal application behavior
- Legitimate `tel:` and `sms:` links are no longer blocked because of a single nearby word such as support, account, billing, delivery, or claim
- Phone-link warnings are limited to supported webmail and require several independent scam signals
- Official and locally trusted sites bypass special-scheme warnings

### Security

- Remote threat data remains public JSON protected by the existing Ed25519 signature
- Global hard blocks use exact hosts or reviewed domain-and-path combinations instead of broad substring blocking
- No remotely downloaded JavaScript is executed

### Packages

- `Grandma-Guard-Chrome-2.2.0.zip`
- `Grandma-Guard-Firefox-2.2.0.zip`

## 2.1.2 - 2026-09-02

This release combines the 2.1.x line: signed GitHub rule packs, false-positive reporting, and a website-first report flow that does not require a GitHub account.

### Added

- GitHub-hosted domain rule packs for official/trusted business domains
- Ed25519 signatures for bundled and remote rule packs (unsigned remote packs rejected)
- Bundled `data/rule-packs.json` copied into each release build
- Optional background refresh every 48 hours from `NokaAngel/Grandma-Guard` on GitHub
- Options controls to enable GitHub updates, refresh now, and view list status under **Official domain lists**
- Optional **Report false positive** on blocked pages, suspicious link warnings, and after marking email as not a scam
- Website report form at `https://grandmaguard.nokaangel.dev/report` (no GitHub account required)
- **GitHub (advanced)** remains on the website report form only, not in the extension UI
- GitHub issue template for false-positive domain reports
- Shared `false-positive-report.js` helper and deployable site template at `docs/website-false-positive-report.html`
- `alarms` permission for optional rule-pack refresh schedule

### Changed

- Official domain lists moved out of hardcoded JavaScript into versioned JSON rule packs
- Remote rule-pack updates are additive only and never remove bundled core protection
- False-positive reports use one **Report false positive** control that opens the Grandma Guard website form; support form submission is user-initiated

### Fixed (included from 2.0.2)

- Harmless `javascript:void(0)` and similar no-op links work again on normal websites
- Still blocks executable `javascript:` links in webmail and when the payload looks malicious
- Walmart, Target, Costco, and other major retailer domains are treated as official sites
- Reduced false alarms on help pages and identity verification sites such as idscan.net
- Trap guard no longer treats every low-score page as risky; requires stronger evidence
- Link warnings need a higher score before interrupting clicks or hovers

### Privacy

- Policy revision **2.1.2** documents optional GitHub rule-pack fetch, optional false-positive reports, and the `alarms` permission
- Live policy URL: https://grandmaguard.nokaangel.dev/privacy/

### Packages

- `Grandma-Guard-Chrome-2.1.2.zip`
- `Grandma-Guard-Firefox-2.1.2.zip`

## 2.0.2 - 2026-09-02

### Fixed

- Harmless `javascript:void(0)` and similar no-op links work again on normal websites
- Still blocks executable `javascript:` links in webmail and when the payload looks malicious
- Walmart, Target, Costco, and other major retailer domains are treated as official sites
- Reduced false alarms on help pages and identity verification sites such as idscan.net
- Trap guard no longer treats every low-score page as risky; requires stronger evidence
- Link warnings need a higher score before interrupting clicks or hovers

### Packages

- `Grandma-Guard-Chrome-2.0.2.zip`
- `Grandma-Guard-Firefox-2.0.2.zip`

## 2.0.1 - 2026-08-30

### Fixed

- Webmail scam pills align more reliably in Gmail, Outlook, Yahoo, and other providers
- Pills prefer the subject column when the sender row has an avatar so labels do not break list layout
- Open-email warnings, tips, and Not a scam now share one aligned action bar below the subject
- Improved sender and subject selectors for Outlook, Proton, and newer webmail layouts

### Packages

- `Grandma-Guard-Chrome-2.0.1.zip`
- `Grandma-Guard-Firefox-2.0.1.zip`

## 2.0.0 - 2026-08-29

### Added

- Toolbar popup dashboard with weekly protection counts and quick links to Options
- Grandma preset in Options (Extra careful + Shopping mode + auto after-scam on Continue)
- Navigation guard that blocks family blocklist and remembered bad link domains before pages load
- Bundled scam-host pattern list for common phishing domain fragments
- Smishing-style detection in email and on pages with phone/text bait
- Fastmail and Tutanota (Tuta) webmail support
- Plain-language scam tips when reading flagged emails
- "Bad link" inbox pills for link-only scam messages
- Blocks `javascript:` links and warns on suspicious `tel:` / `sms:` links in scam context
- Auto 48-hour after-scam protection when using Continue (toggle in Options)

### Improved

- Gmail spam folder, Outlook pop-out lists, and iCloud/Fastmail row selectors
- Settings export includes shopping mode, after-scam timer, and learned link domains
- Open-email UI shows contextual safety tips alongside the Not a scam button

### Packages

- `Grandma-Guard-Chrome-2.0.0.zip`
- `Grandma-Guard-Firefox-2.0.0.zip`

## 1.6.0 - 2026-08-29

### Added

- Shopping mode for extra scrutiny on checkout, payment, and gift-card pages
- 48-hour after-scam protection mode for stronger local warnings after an incident
- Remembered suspicious link domains learned from link warnings
- "Block this website" action on suspicious link warnings
- Clipboard pasted-link warnings in form fields and text boxes
- iCloud Mail and Zoho Mail webmail support
- "Turn on 48-hour extra protection" button on blocked pages
- Expanded abuse-prone domain ending list used during hostname analysis

### Improved

- Link, page, and email thresholds now respect after-scam and shopping-mode boosts
- Settings backup/export now includes shopping mode, after-scam timer, and learned link domains

### Packages

- `Grandma-Guard-Chrome-1.6.0.zip`
- `Grandma-Guard-Firefox-1.6.0.zip`

## 1.5.0 - 2026-08-29

### Added

- Link hover warnings that show the real destination before click in webmail and on ordinary pages
- Short-link expansion for services like bit.ly and t.co, with warnings when the final destination looks risky
- Link-only email detection that flags clean-looking messages with one bad URL
- Weekly protection summary in Options (pages blocked, suspicious emails, suspicious links, Continue used)
- Strict mode with caregiver PIN required before Continue on blocked pages
- Family blocklist for hostnames that can never use Continue on this device
- Export/import backup for trusted sites, blocklist, and on-device email learning (JSON file, no PIN included)
- Trap helpers for fullscreen scare pages, alarm audio, and suspicious notification Allow clicks
- Password-form submit guard on unofficial brand-login pages
- Plain-language safety tips on blocked pages
- New detection for gift-card payment scams, crypto wallet drain pages, and smishing-style link paths

### Improved

- Open-email link warnings now show which hostname triggered the alert
- Detection history labels link warnings, marked-safe actions, and link-only email flags more clearly

### Packages

- `Grandma-Guard-Chrome-1.5.0.zip`
- `Grandma-Guard-Firefox-1.5.0.zip`

## 1.4.0 - 2026-08-29

### Added

- Suspicious link click warnings on web pages and inside webmail
- "This site is safe" button on blocked pages to add trusted websites locally
- Login-on-wrong-domain detection for password forms on unofficial brand pages
- Punycode and homoglyph hostname checks for lookalike domains

### Packages

- `Grandma-Guard-Chrome-1.4.0.zip`
- `Grandma-Guard-Firefox-1.4.0.zip`

## 1.3.0 - 2026-08-16

### Added

- Family protection settings in Options: Standard vs Extra careful
- Trusted websites allowlist (never block that host or its subdomains on this device)
- Ko-fi donate link so supporters can help fund development (https://ko-fi.com/nokaangel)
- New professional store screenshots for blocked pages, webmail highlights, and Family settings
- New Chrome Web Store promo tile (`chrome-promo-440x280.png`)
- Project website under `GrandmaGuard Website/` with download, help, privacy, and release notes pages
- Store-gated site versioning (`GrandmaGuard Website/app/config/product.json`) plus `app/tools/check-store-versions.php` so public pages advertise 1.3.0 as soon as either store lists it (with store-specific banners), and `?preview=1` for early review

### Improved

- Options page retitled to Protection settings and reorganized for family use
- Extra careful mode slightly lowers page-block and email-warning thresholds for borderline scare pages and mail
- Privacy policy revision **1.3.0** (effective August 16, 2026) documents Family protection settings and trusted websites across shared, Chrome, and website privacy pages
- Store listing, submission guide, README, and deployment docs updated for Chrome + Firefox only
- Website download, help, and home pages clarify that Opera users should install from the Chrome Web Store

### Fixed

- Removed remaining em dashes and en dashes from extension and docs (release validation rejects them)
- Cleared stale Opera packaging, CI handoff, Opera privacy policy, and Opera store artwork after scrapping the separate Opera listing

### Changed

- Dropped the separate Opera build target and listing; Opera users should use the Chrome Web Store version
- Release packages are Chrome and Firefox only

### Packages

- `Grandma-Guard-Chrome-1.3.0.zip`
- `Grandma-Guard-Firefox-1.3.0.zip`

## 1.2.0 - 2026-08-01

### Added

- Opt-in on-device email learning for short local scam-pattern fingerprints
- Domain memory for custom From domains (not broad free webmail providers alone)
- In-message **Not a scam** control with a short undo window
- One-time inbox prompt and settings control for learning consent
- Post-update on-device notice when a new extension version and privacy changes ship
- Stronger inbox heuristics for suspicious webmail messages and links

### Improved

- Privacy policy revision **1.2.0** (effective August 1, 2026) documents webmail reading, email warnings, on-device learning, permissions, and retention
- Privacy contact points to the Grandma Guard support form at https://nokaangel.dev/support?project=grandmaguard
- Shared and Chrome privacy policy docs aligned with the published site policy

### Fixed

- Replaced unsafe `innerHTML` assignments in `detector.js` and `mail-guard.js` with DOM `createElement` / `textContent` construction so Firefox AMO validation no longer flags those warnings

### Packages

- `Grandma-Guard-Chrome-1.2.0.zip`
- `Grandma-Guard-Firefox-1.2.0.zip`

## 1.1.1 - 2026-07

### Improved

- Release packaging and store submission documentation updates for the 1.1.x line

## 1.1.0 - 2026-07

### Added

- Stronger local detection for scrambled scam hosts and abuse-prone domain shapes
- Detection for fake support or report desktop-app download pressure
- Detection for fake Amazon, PayPal, and bank login pages on lookalike hosts
- Calm Possible scam highlights on Gmail, Outlook, Proton, Yahoo, and AOL webmail
- Hover reasons for webmail warnings instead of intrusive popup alerts

### Security / privacy

- Still no telemetry, remote code, analytics, or off-device data collection
- Firefox stable add-on ID unchanged
