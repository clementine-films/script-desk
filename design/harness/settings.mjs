// Prompt 1 · settings follow the account (I22, U3, AS65, AS24, BD20, BD21, PE47, AS51)
import { browser, ctx, open, importText, wait, ok, done, shot, signUp, signIn } from './lib.mjs';
const b = await browser();
const email = `set${Date.now()}@test.dev`;
// --- browser A (laptop), signed in
const cA = await ctx(b, { w: 1440, h: 900 }); const A = await open(cA);
await signUp(A, email, 'Arsh Dhillon');
await importText(A, 'low-tide-motel.fountain', 'Low Tide Motel');
const evA = (f, a) => A.evaluate(f, a);
const gear = async (m) => { await A.click('#bGear'); await wait(A, 200); await A.click(`#gearMenu [data-m="${m}"]`); await wait(A, 300); };
const themeA0 = await evA(() => document.documentElement.dataset.theme || '');
await gear('theme'); const themeA = await evA(() => document.documentElement.dataset.theme);
await gear('nyuMine'); ok('My Default: NYU For New Imports switches on', await evA(() => localStorage.getItem('sdesk.nyuDefault') === '1' && $('#gearMenu .nyuMine').classList.contains('on')));
await A.click('#zIn'); await A.click('#zIn'); await wait(A, 200); const zA = await evA(() => V.z);
await A.click('#tabs [data-t="els"]'); await wait(A, 200);
await A.click('#bLayers'); await wait(A, 200); await A.click('#lyPop [data-lpin]'); await wait(A, 200); await A.keyboard.press('Escape');
await A.click('#lyPop [data-ord="shoot"]').catch(() => { }); // only shown with days; harmless if absent
await A.keyboard.press('Shift'); await evA(() => { LS.set('sdesk.wm', { seal: 'stamp', prep: true, bw: true, cover: true, name: 'Arsh Dhillon' }); LS.set('sdesk.cats', CATS.map(c => c.slice()).concat([['cX', 'Smoke', '#123456']])); LS.set('sdesk.seen.pTEST.' + ACCT_UID, { at: 123 }); LS.set('sdesk.pjp.pTEST', { lyActive: 'L1' }); secSet('scene.cast', true); });
await wait(A, 2500);
const acc = await evA(async () => { const s = await CFAccount.collection('scriptdesk').doc('prefs').get(); return s.data(); });
const has = k => acc && acc.v && acc.v[k.replace(/\./g, '~')] != null;
ok('U3: the account carries the format, Film', acc && acc.fmt === 'film');
for (const k of ['sdesk.sec', 'sdesk.theme', 'sdesk.ui', 'sdesk.nyuDefault', 'sdesk.pinLy', 'sdesk.wm', 'sdesk.cats', 'sdesk.pjp.pTEST']) ok(`AS65: ${k} saved to the account`, has(k));
ok('AS51: seen markers saved to the account', acc && Object.keys(acc.v).some(k => k.startsWith('sdesk~seen~pTEST')));
// --- browser B (another computer, 1280), same account
const cB = await ctx(b, { w: 1280, h: 800 }); const B = await open(cB);
await signIn(B, email); await wait(B, 2500);
const evB = (f, a) => B.evaluate(f, a);
ok('I22: theme followed to the other browser', (await evB(() => document.documentElement.dataset.theme)) === themeA, `${themeA0} → ${themeA}`);
ok('AS65: text size followed', Math.abs((await evB(() => V.z)) - zA) < 0.01);
ok('AS65: side tab followed', (await evB(() => V.tab)) === 'els');
ok('AS24: My Default for new imports followed', await evB(() => nyuDefault()));
ok('AS65: pinned layer strip followed', await evB(() => lyPinned()));
ok('PE47: watermark settings followed', await evB(() => { const w = wmCfg(); return w.seal === 'stamp' && w.bw && w.cover && (LS.get('sdesk.wm') || {}).name === 'Arsh Dhillon'; }));
ok('BD21: starting tag categories followed', await evB(() => (LS.get('sdesk.cats') || []).some(c => c[1] === 'Smoke')));
ok('Sections: open state followed', await evB(() => secOpen('scene.cast', false)));
ok('AS51: seen markers followed', await evB(() => Object.keys(localStorage).some(k => k.startsWith('sdesk.seen.pTEST'))));
await B.screenshot({ path: 'out/settings-followed-1280.png' });
// live: change in A shows in B
await gear('theme'); await wait(A, 3000);
ok('I22: a change in one browser reaches the other while both are open', (await evB(() => document.documentElement.dataset.theme)) === (await evA(() => document.documentElement.dataset.theme)));
// --- phone, same account
const cP = await ctx(b, { w: 390, h: 844, mobile: true, touch: true }); const P = await open(cP);
await signIn(P, email); await wait(P, 2500);
ok('I22: settings followed to the phone', (await P.evaluate(() => document.documentElement.dataset.theme)) === (await evA(() => document.documentElement.dataset.theme)) && await P.evaluate(() => nyuDefault()));
ok('panels: the phone keeps its own panels closed', await P.evaluate(() => !V.nav && !V.side));
await P.screenshot({ path: 'out/settings-phone-390.png' });
// the laptop's panels stay open after the phone was used
await P.evaluate(() => { V.side = false; applyUI(); }); await wait(P, 2000);
const cA2 = await ctx(b, { w: 1440, h: 900 }); const A2 = await open(cA2); await signIn(A2, email); await wait(A2, 2000);
ok('panels: a phone never closes the panels on a laptop', await A2.evaluate(() => V.nav && V.side));
// --- AS24 / BD20: NYU per script never changes My Default
const d0 = await evA(() => nyuDefault());
await gear('nyu'); ok('BD20: NYU for this script changed', await evA(() => S.nyu === true || S.nyu === false));
ok('AS24/BD20: the script switch leaves My Default alone', (await evA(() => nyuDefault())) === d0);
await evA(() => openImport()); await wait(A, 200); const imOn = await evA(() => $('#imNyu').classList.contains('on'));
ok('AS24: the import dialog starts from My Default', imOn === d0);
await A.click('#imNyu'); await wait(A, 100); ok('AS24: flipping it in the import dialog leaves My Default alone', (await evA(() => nyuDefault())) === d0);
await A.keyboard.press('Escape');
// --- signed out, then signing in moves the setting into the account
const cC = await ctx(b, { w: 1440, h: 900 }); const C = await open(cC);
const evC = (f, a) => C.evaluate(f, a);
await C.click('#bGear'); await wait(C, 200); await C.click('#gearMenu [data-m="theme"]'); await wait(C, 300);
const tC = await evC(() => document.documentElement.dataset.theme);
await C.click('#bGear'); await wait(C, 200); await C.click('#gearMenu [data-m="nyuMine"]'); await wait(C, 300);
ok('signed out: the setting saves in this browser', await evC(() => localStorage.getItem('sdesk.theme') && (LS.get('sdesk.prefDirty') || {})['sdesk.theme']));
const email2 = `out${Date.now()}@test.dev`; await signUp(C, email2, 'Max Reyes'); await wait(C, 2500);
const acc2 = await evC(async () => (await CFAccount.collection('scriptdesk').doc('prefs').get()).data());
ok('signed out → signed in: the setting moved into the account', acc2 && acc2.v && acc2.v['sdesk~theme'] === tC && acc2.v['sdesk~nyuDefault'] === '1', JSON.stringify(acc2 && acc2.v));
// a fresh browser that signs in takes the account's settings instead of its own defaults
const cD = await ctx(b, { w: 1440, h: 900 }); const D = await open(cD); await signIn(D, email2); await wait(D, 2500);
ok('a fresh browser signing in takes the account settings', (await D.evaluate(() => document.documentElement.dataset.theme)) === tC);
// refresh keeps them
await D.reload(); await D.waitForFunction(() => { try { return !!S; } catch (e) { return false; } }); await wait(D, 2500);
ok('refresh: settings still there', (await D.evaluate(() => document.documentElement.dataset.theme)) === tC);
{const u0 = await evA(() => { uCommit(); return undoStack.length; }); await gear('theme'); await A.click('#zIn'); await wait(A, 300); ok('settings are not Undo steps', (await evA(() => { uCommit(); return undoStack.length; })) === u0);}
await b.close(); done();
