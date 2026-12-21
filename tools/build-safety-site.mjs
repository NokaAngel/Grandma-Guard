import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import '../extension/rule-packs-data.js';
import '../extension/rule-packs.js';
const packs = globalThis.GrandmaGuardRulePacks;
await packs.initBundledPack();
if (!packs.bundledVersion()) throw Error('Invalid rule pack');
const root = fileURLToPath(new URL('../', import.meta.url));
const site = path.join(root, 'GrandmaGuard Website');
if (!fs.existsSync(path.join(site, 'app/partials/header.php'))) throw Error('Website checkout missing');
const src = name => path.join(root, 'extension', name);
const dir = path.join(site, 'assets/safety');
fs.mkdirSync(dir, {recursive:true});
const scripts = ['rule-packs-data.js','rule-packs.js','detection-engine.js','local-safety.js','safety.js'];
for (const name of [...scripts,'safety.css']) fs.copyFileSync(src(name), path.join(dir,name));
const template = fs.readFileSync(src('safety.html'),'utf8');
const routes = [
  ['check','check','Check a message'],['recovery','recover','Get help now'],['learn','library','Scam library'],
  ['threats','rules','Threat list'],['report','report','Report a site']
];
for (const [route, first, title] of routes) {
  const sections = routes.map(([, id]) => {
    const start = template.indexOf('<section id="' + id + '"');
    if (start < 0) throw Error(id);
    return template.slice(start,template.indexOf('</section>',start)+10);
  });
  const selected = sections.splice(routes.findIndex(r => r[1] === first),1)[0];
  const page = `<!doctype html><html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1"><meta name="referrer" content="no-referrer">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'self'; style-src 'self'; img-src 'self'; base-uri 'none'; form-action 'none'">
<title>${title} | Grandma Guard</title>
<link rel="canonical" href="https://grandmaguard.nokaangel.dev/${route}/">
<link rel="stylesheet" href="/assets/safety/safety.css"></head><body>
<main class="gg-center"><a class="gg-brand" href="/"><img src="/assets/images/grandma-guard-logo-v2.png" alt="" width="44" height="44">Grandma Guard</a>
<nav aria-label="Safety tools">${routes.map(([slug,id,name])=>'<a href="/'+slug+'/"'+(id===first?' aria-current="page"':'')+'>'+name+'</a>').join('')}</nav>
${selected.replace('<div id="recoveryTools" hidden></div>','').replace('<h2>', '<h1>').replace('</h2>', '</h1>')}
${sections.map(s=>s.replace('<div id="recoveryTools" hidden></div>','').replace('<h1>', '<h2>').replace('</h1>', '</h2>')).join('\n')}
<nav><a href="/privacy/">Privacy</a><a href="/download/">Get the extension</a><a href="/">Home</a></nav></main>
${scripts.map(s=>'<script src="/assets/safety/'+s+'"></script>').join('')}</body></html>`;
  fs.mkdirSync(path.join(site,route),{recursive:true});
  fs.writeFileSync(path.join(site,route,'index.html'),page);
}
console.log('Built five site routes from signed rules v'+packs.bundledVersion());
