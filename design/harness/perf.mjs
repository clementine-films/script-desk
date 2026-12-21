// SV50: time Undo, a highlight, a layer toggle and a heading edit on a 110-page script with heavy ink.
import { browser, ctx, open, importText, wait, ok, done } from './lib.mjs';
const b = await browser(); const c = await ctx(b); const p = await open(c);
await importText(p, 'long-haul.fountain', 'Long Haul');
const info = await p.evaluate(() => {
  // heavy ink: 30 strokes on every page, each 40 points, plus 400 highlights
  const pgFirst = {}; S.els.forEach((e, i) => { if (!(e.pg in pgFirst)) pgFirst[e.pg] = []; pgFirst[e.pg].push(i); });
  S.ink = []; let k = 0;
  Object.values(pgFirst).forEach(list => { for (let j = 0; j < 30; j++) { const e = list[j % list.length]; const pts = []; for (let q = 0; q < 40; q++)pts.push([1 + q * .2, .2 + Math.sin(q / 4) * .3]); S.ink.push({ id: 'kx' + (k++), tool: j % 3 ? 'pen' : 'hl', ly: LY[0][0], e, pts }); } });
  for (let j = 0; j < 400; j++) { const i = (j * 13) % S.els.length; if (S.els[i].x.length > 8) S.an.push({ id: 'ax' + j, k: 'hl', c: j % 4, s: [i, 0], t: [i, 6], q: S.els[i].x.slice(0, 6), ly: LY[0][0] }); }
  renderAll(true);
  return { pages: S.els[S.els.length - 1].pg, strokes: S.ink.length, marks: S.an.length };
});
console.log('script', JSON.stringify(info));
const t = async (name, f, n = 5) => {
  const ms = []; for (let r = 0; r < n; r++) { ms.push(await p.evaluate(f)); await wait(p, 150); }
  ms.sort((a, b) => a - b); const med = ms[Math.floor(n / 2)]; console.log(`TIME ${name}: median ${med.toFixed(1)} ms (${ms.map(x => x.toFixed(0)).join(', ')})`); return med;
};
const mem = await p.evaluate(() => { pushUndo(); addAnno({ k: 'hl', c: 1 }, { s: [30, 0], t: [30, 4], q: 'x' }); uCommit(); const j = typeof U_BASE!=='undefined' ? JSON.stringify(undoStack[undoStack.length - 1]).length : JSON.stringify(undoStack[undoStack.length - 1]).length; undo(); return j; });
console.log('UNDO STEP SIZE ' + mem + ' chars');
await t('highlight + undo', () => { const a0 = performance.now(); const i = 40; addAnno({ k: 'hl', c: 1 }, { s: [i, 0], t: [i, 4], q: 'x' }); const a1 = performance.now(); undo(); return (a1 - a0) + (performance.now() - a1); });
await t('undo alone', () => { const i = 60; addAnno({ k: 'hl', c: 2 }, { s: [i, 0], t: [i, 4], q: 'x' }); const a = performance.now(); undo(); return performance.now() - a; });
await t('layer toggle (renderAll)', () => { const a = performance.now(); S.tagsHidden = !S.tagsHidden; renderAll(true); return performance.now() - a; });
await t('heading edit (renderAll)', () => { const a = performance.now(); pushUndo(); const st = scState(SC[5]); st.syn = 'x' + Math.random(); renderAll(true); return performance.now() - a; });
await t('pushUndo', () => { const a = performance.now(); pushUndo(); return performance.now() - a; });
ok('ran', true); await b.close(); done();
