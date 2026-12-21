// every control this build touched, clicked twice, left and re-entered, then refreshed
import { browser, ctx, open, importText, wait, ok, done, shot, W } from './lib.mjs';
import fs from 'fs';
const b = await browser(); const c = await ctx(b); const p = await open(c);
const errs = []; p.on('pageerror', e => errs.push(e.message));
await importText(p, 'low-tide-motel.fountain', 'Low Tide Motel');
const ev = (f, a) => p.evaluate(f, a);
const phone = W < 520;
// NYU For New Imports, twice, from the gear menu (laptop) or the Print & Export hub list (phone shows it there too)
if (!phone) {
  const g = async () => { await p.click('#bGear'); await wait(p, 150); await p.click('#gearMenu [data-m="nyuMine"]'); await wait(p, 200); };
  const v0 = await ev(() => nyuDefault()); await g(); ok('NYU For New Imports: first click', (await ev(() => nyuDefault())) === !v0); await g(); ok('NYU For New Imports: second click', (await ev(() => nyuDefault())) === v0);
  await p.click('#bGear'); await wait(p, 150); ok('the gear menu shows My Defaults', await ev(() => /My Defaults/.test($('#gearMenu').textContent) && /NYU For New Imports/.test($('#gearMenu').textContent))); await p.screenshot({ path: `out${W}/gear-menu-${W}.png` }); await p.keyboard.press('Escape');
}
// Layers twice, pin twice
for (let r = 0; r < 2; r++) { await p.click('#bLayers'); await wait(p, 200); ok(`Layers opens (${r + 1})`, await ev(() => !$('#lyPop').hidden)); await p.click('#bLayers'); await wait(p, 200); ok(`Layers closes (${r + 1})`, await ev(() => $('#lyPop').hidden)); }
// keyboard selection twice
if (!phone) for (let r = 0; r < 2; r++) { await p.keyboard.press('Alt+k'); await wait(p, 200); ok(`⌥K on (${r + 1})`, await ev(() => KB.on && !!$('#kbDone'))); await p.click('#kbDone'); await wait(p, 200); ok(`Done (${r + 1})`, await ev(() => !KB.on && !$('#kbHint'))); }
// Print & Export twice
for (let r = 0; r < 2; r++) { await p.click('#bExport'); await wait(p, 1200); ok(`Print & Export opens (${r + 1})`, await ev(() => $('#modal').classList.contains('studio'))); await p.keyboard.press('Escape'); await wait(p, 300); ok(`and closes (${r + 1})`, await ev(() => !$('#modal').classList.contains('open'))); }
// panel tabs twice each, leave and re-enter
await ev(() => { if (!V.side) { V.side = true; applyUI(); } });
for (const t of ['scene', 'notes', 'els', 'story', 'scene']) for (let r = 0; r < 2; r++) { await ev(t => { const btn = document.querySelector(`#tabs [data-t="${t}"]`); btn.click(); }, t); await wait(p, 150); ok(`tab ${t} (${r + 1})`, await ev(t => V.tab === t && $('#panel').textContent.length > 10 && $('#panel').scrollTop === 0, t)); }
// view switch twice with the panel open
for (let r = 0; r < 2; r++) { await p.click('#views [data-v="report"]'); await wait(p, 300); await p.click('#views [data-v="script"]'); await wait(p, 300); }
ok('views twice', await ev(() => V.view === 'script'));
// Undo button and Redo button by mouse, twice
await ev(() => { pushUndo(); scState(SC[0]).syn = 'one'; renderAll(true); }); await ev(() => { pushUndo(); scState(SC[0]).syn = 'two'; renderAll(true); });
await p.click('#bUndo'); await wait(p, 200); ok('Undo button (1)', await ev(() => SC[0].syn === 'one')); await p.click('#bUndo'); await wait(p, 200); ok('Undo button (2)', await ev(() => !SC[0].syn));
if (await p.isVisible('#bRedo')) { await p.click('#bRedo'); await wait(p, 200); await p.click('#bRedo'); } else { await p.keyboard.press('Meta+Shift+z'); await p.keyboard.press('Meta+Shift+z'); } await wait(p, 200); ok('Redo twice', await ev(() => SC[0].syn === 'two'));
// the draft review twice
const blue = fs.readFileSync(new URL('./samples/low-tide-motel-blue.fountain', import.meta.url), 'utf8');
for (let r = 0; r < 2; r++) { await ev(t => { importMode = { label: 'Blue Draft' }; finishImport(parseText(t), 'Blue'); }, blue); await wait(p, 2200); ok(`draft review opens (${r + 1})`, await ev(() => !!$('#modalBox .dfSteps'))); await p.keyboard.press('Escape'); await wait(p, 200); ok(`Escape keeps it (${r + 1})`, await ev(() => !!$('#modalBox .dfSteps'))); await p.click('#dfCancel'); await wait(p, 300); }
// refresh and every check still holds
await ev(() => doSave()); await wait(p, 800); await p.reload(); await p.waitForFunction(() => { try { return !!S && SC.length > 3; } catch (e) { return false; } }); await wait(p, 800);
ok('refresh: the script and its Undo-saved work are back', await ev(() => SC[0].syn === 'two'));
ok('refresh: Undo starts fresh', await ev(() => $('#bUndo').disabled));
await p.keyboard.press('Alt+ArrowDown'); await wait(p, 300); ok('refresh: keys still work', await ev(() => cur >= 1));
ok('no page errors', errs.length === 0, errs.join(' | '));
await b.close(); done();
