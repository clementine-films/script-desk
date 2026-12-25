// Prompt 1 · AS21: the offline copy serves new app code after an update, and still works offline
import { chromium } from 'playwright-core';
import { execSync, spawn } from 'child_process';
import fs from 'fs';
import { ok, done } from './lib.mjs';
const dir = '/home/claude/sw-copy';
execSync(`rm -rf ${dir} && mkdir -p ${dir} && cd /home/claude/script-desk && git ls-files -z | xargs -0 -I{} cp --parents {} ${dir}/ && cp index.html sw.js slug.js cf-account.js ${dir}/`);
const srv = spawn('python3', ['-m', 'http.server', '8006', '--bind', '127.0.0.1'], { cwd: dir, stdio: 'ignore' });
await new Promise(r => setTimeout(r, 1200));
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
const c = await b.newContext({ viewport: { width: 1280, height: 800 }, serviceWorkers: 'allow' });
await c.addInitScript(() => { window.CF_ACCOUNT_TEST = { auth: 'http://127.0.0.1:9099', firestore: '127.0.0.1:8080' }; localStorage.setItem('sdesk.welcomed', '1'); });
const p = await c.newPage(); p.on('pageerror', e => console.log('PAGE ERR', e.message));
const U = 'http://localhost:8006/';
await p.goto(U); await p.waitForFunction(() => navigator.serviceWorker && navigator.serviceWorker.controller, null, { timeout: 30000 }).catch(() => { });
await p.reload(); await p.waitForFunction(() => navigator.serviceWorker.controller, null, { timeout: 30000 });
await p.waitForTimeout(1500);
ok('the offline copy is running', await p.evaluate(() => !!navigator.serviceWorker.controller));
ok('first load runs the current heading reader', await p.evaluate(() => !window.SLUG_MARK));
// push a change to slug.js (same address and version tag), reload
fs.appendFileSync(dir + '/slug.js', '\nwindow.SLUG_MARK=2;\n');
await p.reload(); await p.waitForTimeout(1500);
ok('AS21: after an update to slug.js, the new copy runs on the next load', await p.evaluate(() => window.SLUG_MARK === 2));
// a new version tag is a different file
const keys = await p.evaluate(async () => { const c = await caches.open((await caches.keys())[0]); return (await c.keys()).map(r => r.url.replace(location.origin, '')); });
ok('AS21: stored copies keep their version tags', keys.includes('/cf-account.js?v=' + (fs.readFileSync('/home/claude/script-desk/index.html','utf8').match(/cf-account.js\?v=(\d+)/)||[])[1]) && keys.includes('/slug.js?v=' + (fs.readFileSync('/home/claude/script-desk/index.html','utf8').match(/slug.js\?v=(\d+)/)||[])[1]), keys.filter(k => /js\?v/.test(k)).join(','));
// offline: still opens, from the stored copy of the same versioned files
await c.setOffline(true); await p.reload(); await p.waitForFunction(() => { try { return !!S && !!document.querySelector('#page .el'); } catch (e) { return false; } }, null, { timeout: 20000 });
ok('offline: the app still opens', await p.evaluate(() => !!document.querySelector('#page .el')));
ok('offline: the stored heading reader is the newest one', await p.evaluate(() => window.SLUG_MARK === 2));
// a link to a scene is the same page: it opens offline, and no copy is kept for it
await c.setOffline(false); await p.goto(U + '?open=nothing&scene=x'); await p.waitForTimeout(1200); const kept = await p.evaluate(async () => (await (await caches.open((await caches.keys())[0])).keys()).map(r => r.url)); ok('a scene link keeps no page of its own', !kept.some(k => /[?&](open|scene|share)=/.test(k)), kept.filter(k => /open=/.test(k)).join()); await c.setOffline(true); await p.goto(U + '?open=nothing&scene=x'); ok('and opens offline', await p.waitForFunction(() => { try { return !!S && !!document.querySelector('#page .el'); } catch (e) { return false; } }, null, { timeout: 15000 }).then(() => true, () => false));
await c.setOffline(false);
await b.close(); srv.kill(); done();
