# Firefox 2.5.0 preview and cumulative changes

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

## 2.3.0 - Development build

### Clipboard, link and network protection

- Get a warning when a fake verification page tells you to paste and run a system command. The check skips editable areas and common article or code examples.
- Protect selected links, payment addresses and commands from page copy handlers that might replace them. Protected selections are copied as plain text. This does not monitor the system clipboard.
- Manage clipboard and verification checks in settings and include that choice in backups.
- Block reviewed hosts and paths earlier using bundled and updated browser network rules. This uses the declarativeNetRequest permission. Warning-only domains stay unblocked.
- Stop suspicious clicks, pasted links and password submissions before the browser acts. Check the destination set by the submit button, too.
- Warn when a short link hides its destination without visiting it on hover. Opening a link once no longer makes it a permanent exception.
- Check for suspicious links, requests for sign-in codes and instructions to move money to a so-called safe account even after a previous message was marked safe.
- Keep downloaded rules in their signed form so they can be verified again. Manual refreshes reject older cached versions. Signing tools check for mismatched keys and accidental replacement.

## 2.2.0 - October 28, 2026

### Reviewed threat rules and fewer false alarms

- Use signed lists to block specific hosts and dangerous paths across changing subdomains. Other domains can trigger warnings without blocking the entire site.
- Allow ordinary website buttons and menus that use JavaScript links. Legitimate phone and text links no longer trigger a warning because of a single word like billing or support.
- Limit phone-link warnings to supported webmail when several scam signals agree. Official and locally trusted sites skip these special-link warnings.
- Verify public rule updates with the built-in Ed25519 key. The updates contain data only and do not run downloaded scripts.

# Firefox 2.2.0 release notes

## Version notes

Version 2.2.0 reduces false positives from legitimate telephone, text-message, and site JavaScript controls. It also adds signed, reviewed exact-host and domain-plus-path threat rules for faster protection against known malicious campaigns. There is still no telemetry, analytics, or remote executable code.

## Reason for the update

Version 2.2.0 fixes site compatibility problems reported after broader special-link interception. Normal pages may use their own `javascript:`, `tel:`, and `sms:` controls without Grandma Guard blocking them. Phone-link warnings now run only in supported webmail or another high-risk context and require several independent scam indicators.

The release also adds a narrow reviewed rule for an active rotating malware campaign. Optional threat-list refreshes download signed public JSON from the Grandma Guard GitHub repository. No browsing history, page contents, or personal data are sent, and no downloaded JavaScript is executed.

The stable Firefox add-on ID is unchanged.
