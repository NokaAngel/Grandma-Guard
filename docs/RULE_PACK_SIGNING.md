# Rule pack signing (Ed25519)

Grandma Guard rule packs are signed offline with Ed25519. The extension embeds the **public key** and rejects unsigned or tampered remote packs.

## Keys

| File | Commit? |
|------|---------|
| `data/rule-pack-public.pem` | Yes |
| `data/rule-pack-public.key` | Yes (raw base64 for extension) |
| `.rule-pack-private.pem` | **Never** |

## Maintainer workflow

```powershell
# Only for a brand-new project with no existing public key
node tools/generate-rule-pack-key.mjs

# After editing data/rule-packs.json
node tools/sign-rule-pack.mjs
powershell -ExecutionPolicy Bypass -File tools/Sync-RulePacks.ps1
```

Keep an encrypted backup outside the checkout. To sign from a separate location, set
`$env:RULE_PACK_SIGNING_KEY_FILE` to the full path of the restored PEM before running sync.
For official domains, edit `official_suffixes` in `data/rule-packs.json`, increment
`version`, update `updated`, and review the scope of all subdomains before signing.
Run the release tests and review the signed JSON and generated extension files before publishing.
Never upload the private key or include it in the PHP website.

Build-Release.ps1 runs sign + sync automatically when `.rule-pack-private.pem` exists locally.

## GitHub Actions (optional)

To sign on merge, add repository secret `RULE_PACK_SIGNING_KEY` with the PEM contents of `.rule-pack-private.pem`. A future workflow can run `sign-rule-pack.mjs` using:

```powershell
$env:RULE_PACK_SIGNING_KEY_FILE = ".rule-pack-private.pem"
```

## Key rotation

1. Generate a new keypair
2. Ship a new extension version with the new public key embedded
3. Re-sign all rule packs with the new private key
4. Revoke/archive the old private key

## Security note

Publishing verify code and the public key is safe. Only the **private key** must stay secret.

## Pending suffix review

The edit in 8f94a207 changed the signed payload without updating its signature.
The development branch retains verified pack 2. Review roblox.com, minecraft.net,
x.com and brickplanet.com individually before granting any exceptions. Consider
user-generated content and subdomains. Keep any approved changes in a newly
versioned, signed pack.

## Offline review

Open `tools/review-rules.html` in a browser from a complete checkout. It verifies the bundled rule pack, allows individual additions and removals, checks trust conflicts and exports unsigned drafts only. Review the exact diff and check that the base version still matches the published pack. A signed release still requires the separate signing workflow. Keep this tool outside the public website.
