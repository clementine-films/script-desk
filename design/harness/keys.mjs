// Prompt 1 · the key set, from every kind of control. Mouse first, then keys.
import { browser, ctx, open, importText, wait, ok, done, shot, OUT, goView } from './lib.mjs';
import fs from 'fs';
const b = await browser(); const c = await ctx(b); const p = await open(c);
await importText(p, 'low-tide-motel.fountain', 'Low Tide Motel');
const ev = (f, a) => p.evaluate(f, a);
const an = () => ev(() => S.an.length);
const hls = () => ev(() => S.an.filter(a => a.k === 'hl').map(a => a.c));
// find an action paragraph with a long word to double-click
const act = await ev(() => { const out = []; S.els.forEach((e, i) => { if (e.t === 'a' && e.x.length > 60) out.push(i); }); return out; });
async function dbl(i, nth = 2) {
  await ev(i => { elNode[i].scrollIntoView({ block: 'center' }); }, i); await wait(p, 200);
  const pt = await ev(([i, nth]) => { const n = elNode[i]; const w = document.createTreeWalker(n, NodeFilter.SHOW_TEXT); const t = w.nextNode(); const m = [...t.nodeValue.matchAll(/[A-Za-z]{4,}/g)][nth]; const r = document.createRange(); r.setStart(t, m.index + 1); r.setEnd(t, m.index + 2); const q = r.getBoundingClientRect(); return { x: q.left + 1, y: q.top + q.height / 2 }; }, [i, nth]);
  await p.mouse.dblclick(pt.x, pt.y); await wait(p, 450);
}
const dockSel = () => ev(() => dockMode === 'sel' && !!curSel && !$('#dock').hidden);
const clearSel = async () => { await ev(() => { getSelection().removeAllRanges(); hideDock(); }); await wait(p, 300); };

// --- K1 H: last color (default yellow), replaces 1–4
await dbl(act[0]); ok('double-click opens the selection bar', await dockSel());
let n0 = await an(); await p.keyboard.press('1'); await wait(p, 300);
ok('LV16/SV1: 1 with words selected does nothing', (await an()) === n0);
await p.keyboard.press('h'); await wait(p, 300);
ok('K1: H highlights in the default color', JSON.stringify(await hls()) === '[0]', JSON.stringify(await hls()));
await p.keyboard.press('Meta+z'); await wait(p, 300); ok('K7: ⌘Z undoes it', (await hls()).length === 0);
await p.keyboard.press('Meta+Shift+z'); await wait(p, 300); ok('K6: ⇧⌘Z redoes it', (await hls()).length === 1);
await p.keyboard.press('Meta+z'); await wait(p, 300);
const redoBefore = await ev(() => redoStack.length); await p.keyboard.press('Meta+y'); await wait(p, 200);
ok('K6: ⌘Y does nothing', (await ev(() => redoStack.length)) === redoBefore && (await hls()).length === 0);
// mouse picks green, then H uses green
await dbl(act[1]); await p.click('#dock [data-p="hl"]'); await wait(p, 150); await p.click('#dock .dkDots [data-c="1"]'); await wait(p, 300);
ok('mouse: green highlight', (await hls()).includes(1));
await dbl(act[2]); await p.keyboard.press('h'); await wait(p, 300);
ok('K1: H now uses the last color used (green)', (await hls()).filter(x => x === 1).length === 2, JSON.stringify(await hls()));
await p.keyboard.press('h'); await wait(p, 200); // second press with nothing selected
ok('H with nothing selected does nothing', (await hls()).length === 2);
// --- K2 ⇧H
await dbl(act[3]); await p.keyboard.press('Shift+H'); await wait(p, 200);
ok('K2: ⇧H opens the color row', await ev(() => !!$('#dock .dkDots.pick') && $('#dock .dot.kb').dataset.c === '1'));
await shot(p, 'k2-color-row');
await p.keyboard.press('ArrowRight'); await p.keyboard.press('ArrowRight'); await wait(p, 100);
ok('K2: → moves along the row', await ev(() => $('#dock .dot.kb').dataset.c === '3'));
await p.keyboard.press('ArrowLeft'); ok('K2: ← moves back', await ev(() => $('#dock .dot.kb').dataset.c === '2'));
await p.keyboard.press('Escape'); await wait(p, 150);
ok('K2: Escape closes the row and keeps the selection bar', await ev(() => !$('#dock .dkDots.pick')) && await dockSel());
await p.keyboard.press('Shift+H'); await p.keyboard.press('ArrowRight'); await p.keyboard.press('Enter'); await wait(p, 300);
ok('K2: Return applies the picked color (pink after green)', (await hls()).includes(2), JSON.stringify(await hls()));
// --- K3 N L T
await dbl(act[4]); let su0 = await ev(() => S.setups.length); await p.keyboard.press('l'); await wait(p, 400);
ok('K3: L lines a shot', (await ev(() => S.setups.length)) === su0 + 1);
await clearSel(); await ev(() => { if (typeof clearShot === 'function') clearShot(); });
await dbl(act[5]); await p.keyboard.press('t'); await wait(p, 200);
ok('K3: T goes to the tag box', await ev(() => document.activeElement && document.activeElement.id === 'dkTag'));
n0 = await an(); await p.keyboard.type('hnlp'); await wait(p, 200);
ok('K12: letters typed in the tag box never act', (await an()) === n0 && !(await ev(() => V.pen)));
await p.keyboard.press('Escape'); await clearSel();
await dbl(act[6]); n0 = await an(); await p.keyboard.press('n'); await wait(p, 500);
ok('K3: N writes a note', (await an()) === n0 + 1 && await ev(() => S.an[S.an.length - 1].k === 'note'));
const inNote = await ev(() => { const a = document.activeElement; return !!(a && a.isContentEditable); });
if (inNote) { n0 = await an(); await p.keyboard.type('Hello Note'); await wait(p, 300); ok('K12/U17: typing H, N, L, P, T in a note never fires keys', (await an()) === n0 && !(await ev(() => V.pen))); }
else ok('K12: note editor has the typing cursor', false, 'no contenteditable focus');
await p.keyboard.press('Escape'); await wait(p, 200); await clearSel();
// --- M and Q are kept free
await dbl(act[7]); n0 = await an(); const su1 = await ev(() => S.setups.length);
await p.keyboard.press('m'); await p.keyboard.press('q'); await wait(p, 250);
ok('K10/K11: M and Q do nothing yet', (await an()) === n0 && (await ev(() => S.setups.length)) === su1);
await clearSel();
// --- Scene tab field: keys must not fire
await ev(() => { V.tab = 'scene'; if (!V.side) { V.side = true; applyUI(); } renderSide(); });
const fld = await ev(() => { const f = $('#panel input.in:not([type=checkbox]),#panel textarea'); if (!f) return null; f.id = f.id || 'tstFld'; return '#' + f.id; });
if (fld) { await p.click(fld); n0 = await an(); await p.keyboard.type('hnplt'); await wait(p, 200); ok('K12: letters in a Scene tab field never act', (await an()) === n0 && !(await ev(() => V.pen))); await p.keyboard.press('Escape'); }
else ok('scene tab has a field', false);
// --- dialog: ⌘Z must not fire
await dbl(act[8]); await p.keyboard.press('h'); await wait(p, 200); await clearSel(); const nh = (await hls()).length;
await ev(() => openHelp()); await wait(p, 200); await p.keyboard.press('Meta+z'); await wait(p, 200);
ok('K7: ⌘Z does nothing while a dialog is open', (await hls()).length === nh);
const helpTxt = await ev(() => $('#modalBox').textContent);
ok('SV1/SV36: How It Works lists the keys with no number keys', /⇧H/.test(helpTxt) && /⌥K/.test(helpTxt) && !/1–4|Alt\+K|Ctrl/.test(helpTxt));
await shot(p, 'help-keys');
await p.keyboard.press('Escape'); await wait(p, 200);
// --- tooltips
ok('SV25: tooltips read ⌘Z and ⇧⌘Z', await ev(() => $('#bUndo').title === 'Undo (⌘Z)' && $('#bRedo').title === 'Redo (⇧⌘Z)'));
// --- P in Script view, not in Breakdown (K8, BD69); ⌥K the same
await p.keyboard.press('p'); await wait(p, 200); ok('K8: P turns the pen on in the Script view', await ev(() => !!V.pen));
await p.keyboard.press('p'); await wait(p, 200); ok('K8: P turns it off again', await ev(() => !V.pen));
await goView(p, 'report'); await wait(p, 400);
await p.keyboard.press('p'); await wait(p, 200); ok('BD69: P does nothing in the Breakdown view', await ev(() => !V.pen));
await p.keyboard.press('Alt+k'); await wait(p, 200); ok('BD69: ⌥K does nothing in the Breakdown view', await ev(() => !KB.on));
await goView(p, 'script'); await wait(p, 400);
// --- K4 ⌥↑ ⌥↓
await ev(() => setCur(2, true)); await wait(p, 600);
await p.keyboard.press('Alt+ArrowDown'); await wait(p, 600); ok('K4: ⌥↓ goes to the next scene', (await ev(() => cur)) === 3, String(await ev(() => cur)));
await p.keyboard.press('Alt+ArrowUp'); await wait(p, 600); ok('K4: ⌥↑ goes to the previous scene', (await ev(() => cur)) === 2);
// --- K5 ⇧N
const na = await ev(() => !!V.notesAll); await p.keyboard.press('Shift+N'); await wait(p, 300);
ok('K5: ⇧N shows or hides all notes', (await ev(() => !!V.notesAll)) === !na);
await p.keyboard.press('Shift+N'); await wait(p, 300); ok('K5: ⇧N again switches back', (await ev(() => !!V.notesAll)) === na);
// --- keyboard selection: label + Done, placed clear of the ink bar and view bar (SV36)
await p.keyboard.press('Alt+k'); await wait(p, 300);
ok('SV36: ⌥K shows a short Keyboard Selection label with Done', await ev(() => KB.on && /^Keyboard Selection\s*Done$/.test($('#kbHint').textContent.trim())));
const ovf = () => ev(() => { const r = a => a && !a.hidden && a.offsetParent ? a.getBoundingClientRect() : null; const k = r($('#kbHint')); const z = r($('#zoom')); const ib = r($('#inkBar')); const dk = r($('#dock')); const hit = (a, b2) => a && b2 && !(a.right <= b2.left || b2.right <= a.left || a.bottom <= b2.top || b2.bottom <= a.top); return { zoom: hit(k, z), ink: hit(k, ib), dock: hit(k, dk) }; });
let ov = await ovf(); ok('SV36: the label never overlaps the view bar, the ink bar or the selection bar', !ov.zoom && !ov.ink && !ov.dock, JSON.stringify(ov));
await p.keyboard.press('ArrowRight'); await p.keyboard.press('Shift+ArrowRight'); await wait(p, 400); ov = await ovf();
ok('SV36: with words selected it moves above the selection bar', !ov.dock && !ov.zoom, JSON.stringify(ov)); await shot(p, 'kb-selection-words');
await shot(p, 'kb-selection');
await p.keyboard.press('ArrowRight'); await p.keyboard.press('Shift+ArrowRight'); await wait(p, 300);
await p.keyboard.press('h'); await wait(p, 300); ok('keyboard selection: H highlights', (await hls()).length === nh + 1);
if (!(await ev(() => KB.on))) { await p.keyboard.press('Alt+k'); await wait(p, 200); } await p.click('#kbDone'); await wait(p, 200); ok('SV36: Done ends keyboard selection', await ev(() => !KB.on));
await clearSel();
// --- the suggested-tag pop-up (SV14, K9)
await ev(() => { S.sugHidden = false; SUGC = null; renderAll(true); });
const sg = await ev(() => { const s = $('#page .sug'); if (!s) return null; s.scrollIntoView({ block: 'center' }); return s.dataset.sug; });
if (sg) {
  await wait(p, 300); const r = await ev(k => { const q = document.querySelector(`#page .sug[data-sug="${k}"]`).getBoundingClientRect(); return { x: q.left + 3, y: q.top + q.height / 2 }; }, sg);
  await p.mouse.click(r.x, r.y); await wait(p, 300); ok('mouse: clicking dashed words opens the pop-up', await ev(() => !$('#sugPop').hidden));
  const t0 = await ev(() => parseFloat($('#sugPop').style.top)); await ev(() => { $('#scriptWrap').scrollTop += 120; }); await wait(p, 300);
  const t1 = await ev(() => parseFloat($('#sugPop').style.top)); ok('SV14: the pop-up moves with its words as the page scrolls', Math.abs((t0 - t1) - 120) < 4, `${t0} → ${t1}`);
  await p.keyboard.press('Escape'); await wait(p, 200); ok('SV14/K9: Escape closes the pop-up', await ev(() => $('#sugPop').hidden));
} else ok('a suggestion to click', false, 'none on the sample');
// --- Layers popover (SV15, K9)
await p.click('#bLayers'); await wait(p, 300); ok('mouse: Layers opens', await ev(() => !$('#lyPop').hidden));
await p.keyboard.press('Escape'); await wait(p, 200); ok('K9: Escape closes Layers', await ev(() => $('#lyPop').hidden));
await p.click('#bLayers'); await wait(p, 300); const pin = await ev(() => !!$('#lyPop [data-lpin]'));
if (pin) {
  await p.click('#lyPop [data-lpin]'); await wait(p, 200); await p.mouse.click(700, 500); await wait(p, 300);
  ok('SV15: a pinned popover stays put on an outside click', await ev(() => !$('#lyPop').hidden));
  await p.keyboard.press('Escape'); await wait(p, 200); await p.mouse.click(700, 520); await wait(p, 300);
  ok('SV15: once closed, an unrelated click never reopens it', await ev(() => $('#lyPop').hidden));
  await p.click('#bLayers'); await wait(p, 200); await p.click('#lyPop [data-lpin]'); await wait(p, 200); await p.keyboard.press('Escape');
} else ok('Layers has a pin', false);
// --- welcome screen: Escape never skips sign-in for good (K9)
await ev(() => { localStorage.removeItem('sdesk.welcomed'); showWelcome(); }); await wait(p, 300);
await p.keyboard.press('Escape'); await wait(p, 300);
ok('K9: Escape on the welcome screen does nothing', await ev(() => !$('#welcome').hidden && !localStorage.getItem('sdesk.welcomed')));
await p.keyboard.press('h'); await p.keyboard.press('p'); ok('no letter keys act on the welcome screen', await ev(() => !V.pen));
await ev(() => hideWelcome());
fs.writeFileSync(OUT + '/keys-done.txt', 'ok');
await b.close(); done();
