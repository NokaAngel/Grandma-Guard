import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { loadPublicKeyFromFile, verifyRulePackPayload } from './rule-pack-crypto.mjs';
import '../extension/local-safety.js';

const root = new URL('../', import.meta.url);
const pack = JSON.parse(fs.readFileSync(new URL('data/rule-packs.json', root), 'utf8'));
const publicKey = loadPublicKeyFromFile(fileURLToPath(new URL('data/rule-pack-public.pem', root)));
if (!verifyRulePackPayload(pack, publicKey)) throw new Error('Cannot generate network rules from an unsigned or invalid threat pack.');
const rules = globalThis.GrandmaGuardLocalSafety.buildNetworkRules(pack);
fs.writeFileSync(new URL('extension/data/network-rules.json', root), `${JSON.stringify(rules, null, 2)}\n`);
console.log(`Generated ${rules.length} bundled network rules from verified signed data.`);
