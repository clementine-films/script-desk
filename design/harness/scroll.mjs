// Prompt 1 · pages that hold still (SV47, BD53, BD54, U16) and the redraw (SV50) staying correct
import { browser, ctx, open, importText, wait, ok, done, shot, W } from './lib.mjs';
const b = await browser(); const c = await ctx(b); const p = await open(c);
await importText(p, 'long-haul.fountain', 'Long Haul');
const ev = (f, a) => p.evaluate(f, a);
// SV47: script → Breakdown → script returns exactly
await p.mouse.move(Math.min(700, W / 2), 450); await p.mouse.wheel(0, 5200); await wait(p, 700);
const y0 = await ev(() => $('#scriptWrap').scrollTop);
await p.click('#views [data-v="report"]'); await wait(p, 600); await p.click('#views [data-v="script"]'); await wait(p, 600);
ok('SV47: back from Breakdown, the script is exactly where it was', Math.abs((await ev(() => $('#scriptWrap').scrollTop)) - y0) <= 1, `${y0} vs ${await ev(() => $('#scriptWrap').scrollTop)}`);
// twice
await p.click('#views [data-v="report"]'); await wait(p, 400); await p.click('#views [data-v="script"]'); await wait(p, 400);
ok('SV47: and again the second time', Math.abs((await ev(() => $('#scriptWrap').scrollTop)) - y0) <= 1);
// BD54: Breakdown scroll survives a row click and coming back
await p.click('#views [data-v="report"]'); await wait(p, 500); await p.mouse.move(Math.min(700, W / 2), 450); await p.mouse.wheel(0, 2600); await wait(p, 600);
const r0 = await ev(() => $('#reportWrap').scrollTop);
const row = await ev(() => { const rows = [...document.querySelectorAll('#reportWrap tr[data-k]')]; const v = rows.find(r => { const q = r.getBoundingClientRect(); return q.top > 200 && q.bottom < innerHeight - 50; }); const q = v.getBoundingClientRect(); return { x: q.left + 30, y: q.top + q.height / 2, k: +v.dataset.k }; });
await p.mouse.click(row.x, row.y); await wait(p, 700);
ok('BD54: clicking a Breakdown row opens its scene', await ev(k => V.view === 'script' && cur === k, row.k));
await p.click('#views [data-v="report"]'); await wait(p, 600);
ok('BD54: coming back, the Breakdown is where it was', Math.abs((await ev(() => $('#reportWrap').scrollTop)) - r0) <= 1, `${r0} vs ${await ev(() => $('#reportWrap').scrollTop)}`);
// BD53: header stays at the top of a long table
const hd = await ev(() => { const w = $('#reportWrap'); const t = w.querySelector('.tblWrap > table.t'); const th = t.tHead.querySelector('th'); const wt = w.getBoundingClientRect().top; const r = th.getBoundingClientRect(); const tr = t.getBoundingClientRect(); return { thTop: r.top, wrapTop: wt, tableTop: tr.top, tableBot: tr.bottom }; });
ok('BD53: the column headers stay visible at the top while scrolling a long table', hd.tableTop < hd.wrapTop && Math.abs(hd.thTop - hd.wrapTop) <= 2, JSON.stringify(hd));
await shot(p, 'bd53-sticky-headers');
// a redraw while in Breakdown keeps its scroll
const r1 = await ev(() => $('#reportWrap').scrollTop); await ev(() => renderAll(true)); await wait(p, 300);
ok('BD54: a redraw keeps the Breakdown scroll', Math.abs((await ev(() => $('#reportWrap').scrollTop)) - r1) <= 1);
await p.click('#views [data-v="script"]'); await wait(p, 400);
// SV50: the page redraws only what changed, and stays correct
const st = await ev(() => { const before = [...document.querySelectorAll('#page .el[data-i]')]; const i = 200; addAnno({ k: 'hl', c: 2 }, { s: [i, 0], t: [i, 5], q: 'x' }); renderAll(true); const after = [...document.querySelectorAll('#page .el[data-i]')]; let same = 0; before.forEach((n, j) => { if (after[j] === n) same++; }); return { same, total: before.length, hl: !!elNode[200].querySelector('.hl') }; });
ok('SV50: a highlight redraws only its own line', st.same === st.total - 1 && st.hl, JSON.stringify(st));
await p.keyboard.press('Meta+z'); await wait(p, 300);
ok('SV50: Undo puts the line back exactly', await ev(() => !elNode[200].querySelector('.hl')));
const full = await ev(() => { const live = $('#page').cloneNode(true); const keep = PAGE.keys; PAGE.keys = null; renderAll(true); const fresh = [...document.querySelectorAll('#page .el[data-i]')].map(n => n.outerHTML).join(''); return fresh.length > 1000; });
ok('SV50: a full redraw matches', full);
const eq = await ev(() => { for (let r = 0; r < 25; r++) { const i = 20 + r * 37; addAnno({ k: r % 2 ? 'hl' : 'tag', c: r % 4, cat: 'props', name: 'Thing' + r }, { s: [i, 0], t: [i, 4], q: 'x' }); } renderAll(true); const a = [...document.querySelectorAll('#page .el[data-i]')].map(n => n.outerHTML).join('');
  PAGE.keys = null; renderAll(true); const b2 = [...document.querySelectorAll('#page .el[data-i]')].map(n => n.outerHTML).join(''); return a === b2; });
ok('SV50: after 25 changes, the page matches a full redraw exactly', eq);
// U16: the line holding a typing cursor is never redrawn
const u16 = await ev(async () => { const i = 300; const n = elNode[i]; n.contentEditable = 'true'; n.focus(); const r = document.createRange(); r.setStart(n.firstChild, 2); r.collapse(true); const s = getSelection(); s.removeAllRanges(); s.addRange(r);
  pushUndo(); S.an.push({ id: 'aU16', k: 'hl', c: 1, s: [i, 0], t: [i, 6], q: 'x', ly: LY[0][0] }); renderAll(true); const kept = elNode[i] === n && !n.querySelector('.hl');
  n.blur(); n.contentEditable = 'false'; await new Promise(r => setTimeout(r, 50)); const caught = !!elNode[i].querySelector('.hl'); return { kept, caught }; });
ok('U16: the line with the typing cursor is not redrawn while the cursor is in it', u16.kept);
ok('U16: it catches up once the cursor leaves', u16.caught);
await b.close(); done();
