// Prompt 1 on a blank script (no scene headings, nothing marked) and on the built-in example
import { browser, ctx, open, wait, ok, done, shot, W } from './lib.mjs';
const b = await browser(); const c = await ctx(b); const p = await open(c);
const ev = (f, a) => p.evaluate(f, a);
const errs = []; p.on('pageerror', e => errs.push(e.message));
await ev(() => finishImport(parseText('Just some words on a page with no headings at all.\n\nAnother paragraph of plain text here.'), 'Blank')); await wait(p, 600);
ok('blank script open', await ev(() => S.els.length > 0 && SC.length === 0));
for (const k of ['Alt+ArrowDown', 'Alt+ArrowUp', 'Shift+N', 'p', 'p', 'Alt+k', 'Escape', 'h', 'Shift+H', 'Meta+z', 'Meta+Shift+z']) { await p.keyboard.press(k); await wait(p, 150); }
ok('every key on a blank script runs without an error', errs.length === 0, errs.join(' | '));
await p.click('#views [data-v="report"]'); await wait(p, 400); await p.keyboard.press('p'); await p.click('#views [data-v="script"]'); await wait(p, 300);
ok('Breakdown and back on a blank script', errs.length === 0 && await ev(() => V.view === 'script' && !V.pen));
for (const t of ['scene', 'notes', 'els', 'story']) { await ev(t => { V.tab = t; if (!V.side) { V.side = true; applyUI(); } renderSide(); }, t); await wait(p, 100); await ev(() => renderSide()); }
ok('every panel tab twice on a blank script', errs.length === 0);
await p.keyboard.press('Meta+p'); await wait(p, 1200); ok('⌘P on a blank script', errs.length === 0);
await p.keyboard.press('Escape'); await wait(p, 200);
await shot(p, 'blank');
// the example
await ev(() => loadSample()); await wait(p, 600);
for (const k of ['Alt+ArrowDown', 'Alt+ArrowDown', 'Shift+N', 'Shift+N', 'Meta+p']) { await p.keyboard.press(k); await wait(p, 300); }
await p.keyboard.press('ArrowDown'); await p.keyboard.press('Enter'); await wait(p, 1200); await p.keyboard.press('Escape');
ok('the example: keys run clean', errs.length === 0, errs.join(' | '));
await p.reload(); await p.waitForFunction(() => { try { return !!S; } catch (e) { return false; } }); await wait(p, 1000);
ok('refresh: clean start', errs.length === 0);
await b.close(); done();
