import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import '../extension/rule-packs-data.js';
import '../extension/rule-packs.js';
import '../extension/detection-engine.js';
import '../extension/local-safety.js';
const e = globalThis.GrandmaGuardDetection;
const read = p => fs.readFileSync(new URL('../extension/' + p,import.meta.url),'utf8');
for (const name of ['popup','options','blocked','safety']) {
  const html = read(name+'.html');
  const ids = [...html.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]);
  assert.equal(ids.length,new Set(ids).size, name+' duplicate ids');
  for (const [,file] of html.matchAll(/<script src="([^"]+)"/g)) {
    const js = read(file);
    if (!['popup.js','options.js','blocked.js','safety.js','recovery.js','settings-nav.js'].includes(file)) continue;
    for (const [,id] of js.matchAll(/\b(?:getElementById|byId|el)\('([^']+)'\)/g)) assert(ids.includes(id),file+' missing '+id);
  }
}
const text='Send money immediately. Stay on the phone.';
assert.equal(e.assessPressure(text).points,80);
assert.equal(e.assessPressure('Never send money immediately. Stay on the phone.').points,0);
assert.equal(e.analyze({hostname:'example.org',pageText:text,overlayText:text,largeOverlay:true}).block,true);
assert.equal(e.analyze({hostname:'example.org',pageText:text}).block,false);
assert.equal(e.analyze({hostname:'google.com',pageText:text,overlayText:text,largeOverlay:true}).block,false);
assert.equal(e.analyzeRequest('Unpaid toll. Pay now https://example.org').kind,'toll-fee');
assert.equal(e.analyzeRequest('Click allow to prove you are human').kind,'notification-trick');
assert.equal(e.analyzeRequest('Click allow to receive alerts'),null);
assert.equal(e.analyzeRequest('Install AnyDesk and give me your access code').kind,'remote-access');
for(const consent of ['unset','denied','allowed']) {
  const preset=e.buildGrandmaPresetSettings({localMailLearningConsent:consent, localMailLearningEnabled:consent==='allowed'});
  assert.equal(preset.localMailLearningConsent,consent);
  assert.equal(preset.localMailLearningEnabled,consent==='allowed');
}
assert(!JSON.stringify(e.buildSettingsExport({trustedContact:{name:'Test-private'}})).includes('Test-private'));
const nodes = {};
const el = id => nodes[id] ??= {dataset:{},value:'',textContent:'',focus(){},replaceChildren(){},removeAttribute(k){delete this[k]}};
const ctx = {
  document:{getElementById:el,createElement:()=>({})},URL,URLSearchParams,
  location:{hash:'#type=email&domain=example.org',search:''},
  GrandmaGuardRulePacks:globalThis.GrandmaGuardRulePacks,
  GrandmaGuardDetection:e,GrandmaGuardLocalSafety:globalThis.GrandmaGuardLocalSafety
};
await globalThis.GrandmaGuardRulePacks.initBundledPack();
vm.runInNewContext(read('safety.js'),ctx);
for(let n=0;n<50 && !el('pack').textContent;n++) await new Promise(resolve=>setTimeout(resolve,10));
assert.match(el('pack').textContent,/Verified/);
assert.equal(el('domain').value,'example.org');
el('sample').value=text;
el('inspect').onclick();
assert.equal(el('verdict').dataset.risk,'yes');
el('sample').value='See you Saturday for lunch';
el('inspect').onclick();
assert.equal(el('verdict').dataset.risk,'no');
el('clear').onclick();
assert.equal(el('sample').value,'');
el('domain').value='user@example.org';
el('prepare').onclick();
assert.equal(el('submitReport').hidden,true);
el('domain').value='example.org';
el('prepare').onclick();
assert.equal(new URL(el('submitReport').href).hostname,'github.com');
console.log('Safety center, pressure checks, UI references and privacy tests passed.');

const adminNodes = {};
const getAdmin = id => adminNodes[id] ??= {value:'',replaceChildren(...rows){this.rows=rows;}};
const admin = {document:{getElementById:getAdmin,createElement:()=>({})},structuredClone,
  GrandmaGuardRulePacks:globalThis.GrandmaGuardRulePacks,
  __grandmaGuardRulePacksBundled:globalThis.__grandmaGuardRulePacksBundled};
vm.runInNewContext(read('../tools/review-rules.js'),admin);
for(let n=0;n<50 && !getAdmin('state').textContent;n++) await new Promise(resolve=>setTimeout(resolve,10));
assert.match(getAdmin('state').textContent,/Verified/);
getAdmin('field').value='blocked_hosts';
getAdmin('host').value='demo.example.org';
getAdmin('add').onclick();
assert.equal(getAdmin('changes').rows.length,1);
getAdmin('remove').onclick();
assert.equal(getAdmin('download').disabled,true);
getAdmin('host').value='accounts.google.com';
getAdmin('add').onclick();
assert.match(getAdmin('notice').textContent,/overlap/);
assert.equal(getAdmin('changes').rows.length,0);
console.log('Offline rule review tests passed.');

const options = read('options.html');
const updates = options.split('data-page="updates"')[1];
assert.ok(options.includes('href="#updates"') && read('popup.html').includes('options.html#updates'));
assert.deepEqual([...updates.matchAll(/<strong>Version ([0-9.]+)<\/strong>/g)].map(m=>m[1]),
  ['2.5.0','2.4.0','2.3.0','2.2.0']);
assert.match(updates.split('Version 2.4.0')[1].split('Version 2.3.0')[0], /QR code/);
console.log('Cumulative release history checks passed.');
