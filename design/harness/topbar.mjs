import { browser, ctx, open, importText, wait, ok, done, W } from './lib.mjs';
const b = await browser(); const c = await ctx(b, { mobile: W < 520, touch: W < 520 }); const p = await open(c);
await importText(p, 'low-tide-motel.fountain', 'Low Tide Motel'); await p.evaluate(() => { pushUndo(); scState(SC[0]).syn = 'x'; renderAll(true); }); await wait(p, 400);
const r = await p.evaluate(() => { const u = $('#bUndo').getBoundingClientRect(); const t = $('#top').getBoundingClientRect(); return { vis: u.width > 0 && getComputedStyle($('#bUndo')).display !== 'none', inside: u.right <= t.right + 1, over: topOver($('#top')), redo: getComputedStyle($('#bRedo')).display }; });
ok('O24: Undo is visible in the top bar at this size', r.vis && r.inside && !r.over, JSON.stringify(r));
await p.screenshot({ path: `out${W}/topbar-${W}.png`, clip: { x: 0, y: 0, width: W, height: 60 } });
await b.close(); done();
