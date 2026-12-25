// Script Desk test harness: Firebase emulators (auth :9099, firestore :8080) + the repo served on :8001.
// Never touches the live account: every page gets CF_ACCOUNT_TEST before any app code runs.
import { chromium } from 'playwright-core';
import fs from 'fs';
export const BASE = 'http://127.0.0.1:8001/';
export const W = +(process.env.W || 1440), H = +(process.env.HH || 900);
export const OUT = process.env.OUT || 'out';
fs.mkdirSync(OUT, { recursive: true });
let fails = 0, passes = 0;
export function ok(name, cond, extra) { if (cond) { passes++; console.log('ok   ' + name); } else { fails++; console.log('FAIL ' + name + (extra ? ' :: ' + extra : '')); } }
export function done() { console.log(`TOTAL ${passes} passed, ${fails} failed`); process.exit(fails ? 1 : 0); }
export async function browser() { return chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] }); }
export async function ctx(b, opts = {}) {
  const c = await b.newContext({ viewport: { width: opts.w || W, height: opts.h || H }, serviceWorkers: opts.sw ? 'allow' : 'block', deviceScaleFactor: opts.dpr || 1, hasTouch: !!opts.touch, isMobile: !!opts.mobile });
  await c.addInitScript(() => { window.CF_ACCOUNT_TEST = { auth: 'http://127.0.0.1:9099', firestore: '127.0.0.1:8080' }; });
  return c;
}
export async function open(c, path = '') {
  const p = await c.newPage();
  p.on('pageerror', e => console.log('PAGE ERR', e.message));
  p.on('console', m => { if (m.type() === 'error' && !/favicon|ERR_|Failed to load resource|WebChannel|firestore|Firestore/i.test(m.text())) console.log('console.error', m.text().slice(0, 200)); });
  await p.goto(BASE + path);
  await p.waitForFunction(() => { try { return !!S && !!document.querySelector('#page .el'); } catch (e) { return false; } }, null, { timeout: 30000 });
  await p.waitForTimeout(600);
  if (await p.evaluate(() => !$('#welcome').hidden)) { await p.click('#welcome [data-wl="skip"]'); await p.waitForTimeout(300); }
  return p;
}
export const wait = (p, ms) => p.waitForTimeout(ms);
// make a fresh emulator account and sign in through the app's own account code
export async function signUp(p, email, name) {
  await p.evaluate(async ([e, n]) => { await CFAccount.create(e, 'testpass123', n); }, [email, name]);
  await p.evaluate(() => { try { startAccount(); } catch (e) { } });
  await p.waitForFunction(() => typeof ACCT_UID !== 'undefined' && ACCT_UID, null, { timeout: 20000 });
  await wait(p, 1500);
}
export async function signIn(p, email) {
  await p.evaluate(async e => { await CFAccount.signIn(e, 'testpass123'); }, email);
  await p.evaluate(() => { try { startAccount(); } catch (e) { } });
  await p.waitForFunction(() => typeof ACCT_UID !== 'undefined' && ACCT_UID, null, { timeout: 20000 });
  await wait(p, 1500);
}
export async function importText(p, file, title) {
  const t = fs.readFileSync(new URL('./samples/' + file, import.meta.url), 'utf8');
  await p.evaluate(([t, ti]) => { const r = parseText(t); (typeof makeScript === 'function' ? (r, t) => makeScript(r, r.title || t) : finishImport)(r, ti); }, [t, title || file]);
  await wait(p, 600);
}
export async function shot(p, name) { await p.screenshot({ path: `${OUT}/${name}-${p.viewportSize().width}.png` }); }
// select a word range in element i (chars s..t) the way a mouse does, then fire the selection handlers
export async function selectWords(p, i, s, t) {
  await p.evaluate(([i, s, t]) => {
    const n = elNode[i]; const w = document.createTreeWalker(n, NodeFilter.SHOW_TEXT); let x, acc = 0, a = null, b = null;
    while ((x = w.nextNode())) { const L = x.nodeValue.length; if (!a && s <= acc + L) a = [x, s - acc]; if (!b && t <= acc + L) b = [x, t - acc]; acc += L; }
    const r = document.createRange(); r.setStart(a[0], a[1]); r.setEnd(b[0], b[1]); const sel = getSelection(); sel.removeAllRanges(); sel.addRange(r);
    n.scrollIntoView({ block: 'center' });
  }, [i, s, t]);
  // a real mouseup on the page, like a drag ending
  const box = await p.evaluate(i => { const r = elNode[i].getBoundingClientRect(); return { x: r.left + 5, y: r.top + 5 }; }, i);
  await p.evaluate(() => document.dispatchEvent(new Event('selectionchange')));
  await p.mouse.move(box.x, box.y); await p.evaluate(() => { const e = new MouseEvent('mouseup', { bubbles: true }); document.querySelector('#page').dispatchEvent(e); });
  await wait(p, 400);
}

// Prompt 4: the phone keeps the views, Redo, Share, Print & Export, Import and Settings in its one menu
export const isPhone = p => p.viewportSize().width <= 640;
export async function goView(p, v) { if (isPhone(p)) { await p.click('#bMore'); await wait(p, 150); await p.click(`#phMenu [data-v="${v}"]`); } else await p.click(`#views [data-v="${v}"]`); }
export async function goExport(p) { if (isPhone(p)) { await p.click('#bMore'); await wait(p, 150); await p.click('#phMenu [data-m="exportHub"]'); } else await p.click('#bExport'); }
export async function goSet(p, m) { if (m === 'nyu') { await p.click('#bScript'); await wait(p, 150); await p.click('#scriptMenu [data-m="nyu"]'); return; }
  if (isPhone(p)) { await p.click('#bMore'); await wait(p, 150); await p.click('#phMenu summary:text-is("Settings")'); await p.click(`#phMenu [data-m="${m}"]`); } else { await p.click('#bAcct'); await wait(p, 150); await p.click(`#acctMenu [data-m="${m}"]`); } }
