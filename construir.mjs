// Compila la aplicación: npm install && npm run construir
import { build } from 'esbuild'; import { readdirSync, statSync, readFileSync, writeFileSync } from 'node:fs'; import { createHash } from 'node:crypto'; import { join, relative } from 'node:path';
const S = process.env.SITIO ?? '.';
await build({ entryPoints: ['fuente/main.ts'], bundle: true, minify: true, format: 'esm', target: ['es2022', 'safari16.4'], outfile: join(S, 'app.js'), legalComments: 'none' });
await build({ stdin: { contents: ['fuentes', 'libro', 'app'].map(f => readFileSync(`fuente/${f}.css`, 'utf8')).join('\n'), loader: 'css', resolveDir: S }, bundle: false, minify: true, target: ['chrome111', 'safari16.4', 'firefox115'], outfile: join(S, 'app.css') });
const ls = d => readdirSync(d).flatMap(f => { const p = join(d, f); return statSync(p).isDirectory() ? (['node_modules', 'fuente', '.git'].includes(f) ? [] : ls(p)) : [p]; });
const fs = ls(S).map(p => relative(S, p).replaceAll('\\', '/')).filter(f => /\.(html|js|css|json|webmanifest|png|jpg|woff2|enc)$/.test(f) && !['sw.js', 'package.json', 'package-lock.json', 'tsconfig.json'].includes(f)).sort();
const v = createHash('sha256'); fs.forEach(f => v.update(f).update(readFileSync(join(S, f)))); const ver = v.digest('hex').slice(0, 12);
writeFileSync(join(S, 'sw.js'), `const V='granada-${ver}',F=${JSON.stringify(['./', ...fs])};
self.addEventListener('install',e=>e.waitUntil(caches.open(V).then(c=>c.addAll(F.map(u=>new Request(u,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('granada-')&&x!==V).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin)return;
// las voces se guardan la primera vez que se oyen; su nombre cambia si cambia el contenido
if(u.pathname.includes('/voz/')){e.respondWith(caches.open('voz-granada').then(c=>c.match(e.request).then(r=>r||fetch(e.request).then(x=>{if(x.ok)c.put(e.request,x.clone());return x}))));return}
// el libro cifrado se busca primero en la red para que un cambio de clave surta efecto
if(u.pathname.endsWith('director.enc')){e.respondWith(fetch(e.request,{cache:'no-cache'}).then(r=>{if(r.ok){const k=r.clone();caches.open(V).then(c=>c.put(e.request,k))}return r}).catch(()=>caches.match(e.request)));return}
e.respondWith(caches.match(e.request,{ignoreSearch:true}).then(r=>r||fetch(e.request)))});
`);
console.log('versión', ver, fs.length, 'archivos', (fs.reduce((s, f) => s + statSync(join(S, f)).size, 0) / 1e6).toFixed(1), 'MB');
