// Read-only distribution verification; no module execution or UI emulation.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const required = ['SKILL.md','README.md','COMPATIBILITY.md','assets/bundle/package.json','assets/bundle/client.js','assets/bundle/index.js','assets/bundle/notify.ps1','assets/bundle/cordis.patch.yml','assets/bundle/icon.svg','assets/bundle/locale/en.json','assets/bundle/locale/zh.json','assets/rollback/sidebar-depth-before.client.js','scripts/Test-Notification.ps1'];
for (const name of required) if (!fs.statSync(path.join(root,name)).isFile()) throw Error('Missing resource: '+name);
const manifest = JSON.parse(fs.readFileSync(path.join(root,'assets/bundle/package.json'),'utf8'));
if(manifest.name !== '@local/overdrive-skin' || manifest.dsh.bundle.patch !== './cordis.patch.yml') throw Error('Manifest mismatch');
for(const language of ['en','zh']) JSON.parse(fs.readFileSync(path.join(root,'assets/bundle/locale',language+'.json'),'utf8'));
const hashes=JSON.parse(fs.readFileSync(path.join(root,'checksums.json'),'utf8').replace(/^\uFEFF/,''));
for(const [name,expected] of Object.entries(hashes)) {
 const file=path.resolve(root,name);
 if(!file.startsWith(root+path.sep)) throw Error('Invalid checksum path');
 const actual=crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex');
 if(actual!==expected) throw Error('Checksum mismatch: '+name);
}
console.log('OK: required resources, JSON manifests and '+Object.keys(hashes).length+' SHA-256 checksums');
