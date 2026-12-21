// the pen at iPad size: strokes draw, undo and redo redraw only the changed stroke, zoom moves them (SV50, K8)
import { browser, ctx, open, importText, wait, ok, done, shot } from './lib.mjs';
const b = await browser(); const c = await ctx(b, { w: 1024, h: 1366, touch: true }); const p = await open(c);
await importText(p, 'low-tide-motel.fountain', 'Low Tide Motel');
const ev = (f, a) => p.evaluate(f, a);
await p.keyboard.press('p'); await wait(p, 200); ok('P turns the pen on', await ev(() => !!V.pen));
const box = await ev(() => { const n = elNode[10]; n.scrollIntoView({ block: 'center' }); const r = n.getBoundingClientRect(); return { x: r.left + 20, y: r.top + 4, w: r.width }; }); await wait(p, 300);
async function stroke(dy) { await p.mouse.move(box.x, box.y + dy); await p.mouse.down(); for (let i = 1; i < 12; i++) await p.mouse.move(box.x + i * 15, box.y + dy + Math.sin(i) * 4); await p.mouse.up(); await wait(p, 300); }
await stroke(0); await stroke(14);
ok('two strokes drawn', (await ev(() => S.ink.length)) === 2 && (await ev(() => document.querySelectorAll('#ink > path').length)) === 2);
const firstEl = await ev(() => { window.__p0 = document.querySelectorAll('#ink > path')[0]; return true; });
await p.keyboard.press('Escape'); await p.keyboard.press('Meta+z'); await wait(p, 300);
ok('Undo removes the last stroke only', (await ev(() => document.querySelectorAll('#ink > path').length)) === 1 && await ev(() => document.querySelectorAll('#ink > path')[0] === window.__p0));
await p.keyboard.press('Meta+Shift+z'); await wait(p, 300); ok('Redo brings it back', (await ev(() => document.querySelectorAll('#ink > path').length)) === 2);
const d0 = await ev(() => document.querySelectorAll('#ink > path')[0].getAttribute('d'));
await p.click('#zIn'); await wait(p, 400); const d1 = await ev(() => document.querySelectorAll('#ink > path')[0].getAttribute('d'));
ok('larger text redraws the strokes in place', d0 !== d1);
await p.click('#zOut'); await wait(p, 400); ok('and back', (await ev(() => document.querySelectorAll('#ink > path')[0].getAttribute('d'))) === d0);
await ev(() => { S.lyHidden[S.ink[0].ly] = 1; renderAll(true); }); ok('hiding the layer hides its strokes', (await ev(() => document.querySelectorAll('#ink > path').length)) === 0);
await ev(() => { delete S.lyHidden[S.ink[0].ly]; renderAll(true); }); ok('showing it brings them back', (await ev(() => document.querySelectorAll('#ink > path').length)) === 2);
await shot(p, 'ipad-ink');
await p.click('#views [data-v="report"]'); await wait(p, 300); await p.keyboard.press('p'); ok('P in Breakdown does nothing', await ev(() => V.view === 'report'));
await b.close(); done();
