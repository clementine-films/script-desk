// Prompt 1 · BD41 (Tab/Return), BD42 (panel fields keep focus), AS42 (draft review Escape), PE60 (⌘P), PE30 (rebuilds hold still)
import { browser, ctx, open, importText, wait, ok, done, shot, W, goView } from './lib.mjs';
import fs from 'fs';
const b = await browser(); const c = await ctx(b); const p = await open(c);
await importText(p, 'low-tide-motel.fountain', 'Low Tide Motel');
const ev = (f, a) => p.evaluate(f, a);
await ev(() => { V.tab = 'scene'; if (!V.side) { V.side = true; applyUI(); } setCur(3, true); renderSide(); }); await wait(p, 500);
// --- BD42: change a field, Tab moves on in reading order, the cursor never drops
for (const [id, val] of [['fSday', '2'], ['fLen', '1 2/8'], ['fNum', '4']]) {
  await p.click('#' + id); await p.keyboard.press('ControlOrMeta+a'); await p.keyboard.type(val); await p.keyboard.press('Tab'); await wait(p, 300);
  const r = await ev(id => { const ae = document.activeElement; const f = document.getElementById(id); return { inPanel: $('#panel').contains(ae) && ae !== document.body, after: !!(f && (f.compareDocumentPosition(ae) & Node.DOCUMENT_POSITION_FOLLOWING)), tag: ae.tagName + '#' + (ae.id || ae.dataset.act || ae.textContent.slice(0, 12)) }; }, id);
  ok(`BD42: after changing ${id}, Tab lands on the next control`, r.inPanel && r.after, JSON.stringify(r));
}
ok('BD42: the value took', await ev(() => (S.sc[SC[cur].key] || {}).sday === '2'));
// twice: change again, Tab again
await p.click('#fSday'); await p.keyboard.press('ControlOrMeta+a'); await p.keyboard.type('3'); await p.keyboard.press('Tab'); await wait(p, 300);
{const r=await ev(() => ({ae:document.activeElement.tagName+'#'+document.activeElement.id,inP:$('#panel').contains(document.activeElement),sday:(S.sc[SC[cur].key] || {}).sday,cur}));
ok('BD42: second change, focus still moves on', r.inP && r.sday === '3', JSON.stringify(r));}
// typing then Return in the synopsis box
await p.click('#fSyn'); await p.keyboard.type('June arrives at the motel'); await p.keyboard.press('Tab'); await wait(p, 300);
ok('BD42: synopsis saved and focus kept in the panel', await ev(() => SC[cur].syn === 'June arrives at the motel' && $('#panel').contains(document.activeElement)));
// --- BD43: a new scene opens at its top; the same scene keeps its scroll
await ev(() => { document.querySelectorAll('#panel details.sec').forEach(d => { d.open = true; secSet(d.dataset.sec, true); }); renderSide(); $('#panel').scrollTop = 400; }); const keep = await ev(() => { renderAll(true); return $('#panel').scrollTop; });
ok('BD43: a redraw of the same scene keeps the panel scroll', keep > 300, String(keep));
await ev(() => setCur(cur + 1, true)); await wait(p, 400);
ok('BD43: a new scene opens at its top', (await ev(() => $('#panel').scrollTop)) === 0);
await ev(() => { $('#panel').scrollTop = 300; }); await p.click('#tabs [data-t="notes"]'); await wait(p, 300);
ok('BD43: a new tab opens at its top', (await ev(() => $('#panel').scrollTop)) === 0);
await p.click('#tabs [data-t="scene"]'); await wait(p, 300);
// --- SV51: scrolling the script while typing in the panel never redraws the panel
await p.click('#fSyn'); await p.keyboard.type(' late'); const k0 = await ev(() => cur);
await p.mouse.move(Math.min(700, W / 2), 450); await p.mouse.wheel(0, 1500); await wait(p, 700);
ok('SV51: scrolling the script while typing keeps the field and the typing', await ev(() => document.activeElement.id === 'fSyn' && document.activeElement.value.endsWith(' late')));
await p.keyboard.press('Tab'); await wait(p, 400);
if (W >= 980) ok('SV51: once the field is left the panel catches up to the new scene', await ev(k0 => cur !== k0 && $('#panel').dataset.sk === 'scene|' + SC[cur].key, k0));
else console.log('n/a  SV51 catch-up: on a phone the panel covers the script, so the script can’t scroll under a field');
// --- BD41: rows and names reached with Tab, opened with Return
await ev(() => { setCur(3, true); }); await wait(p, 400);
const el = await ev(() => { const n = $('#panel span[data-el],#panel b[data-el]'); return n ? { tab: n.getAttribute('tabindex'), role: n.getAttribute('role') } : null; });
ok('BD41: element names on the Scene tab are focusable buttons', el && el.tab === '0' && el.role === 'button', JSON.stringify(el));
if (el) { await ev(() => $('#panel span[data-el],#panel b[data-el]').focus()); await p.keyboard.press('Enter'); await wait(p, 300); ok('BD41: Return on a character opens its menu, the first item ready', await ev(() => $('#chMenu').classList.contains('open') && document.activeElement.dataset.ch === 'open')); await p.keyboard.press('Enter'); await wait(p, 300); ok('BD41: Return opens it in Elements', await ev(() => V.tab === 'els' && !!$('#elName'))); await p.keyboard.press('Escape'); await wait(p, 200); }
await p.click('#tabs [data-t="els"]'); await wait(p, 300);
ok('BD41: Elements tab names are focusable', await ev(() => { const n = $('#panel [data-el]'); return !!n && (n.tagName === 'BUTTON' || n.getAttribute('tabindex') === '0'); }));
await p.click('#tabs [data-t="story"]'); await wait(p, 300);
ok('BD41: Story character rows are focusable', await ev(() => { const n = $('#panel tr[data-cgo]'); return !n || n.getAttribute('tabindex') === '0'; }));
await p.click('#tabs [data-t="scene"]'); await wait(p, 200);
await goView(p, 'report'); await wait(p, 400);
ok('B5: Breakdown rows are not a second way around', await ev(() => !document.querySelector('#reportWrap tr[role=button],#reportWrap tr[tabindex]')));
await ev(() => { $('#sceneList .sRow:nth-of-type(6) .sGo') ? 0 : 0; if (V.narrow) { V.nav = true; applyUI(); } document.querySelectorAll('#sceneList .sGo')[5].focus(); }); await p.keyboard.press('Enter'); await wait(p, 600);
ok('B5: Return on a scene in the list opens it in the script', await ev(() => V.view === 'script' && cur === +document.querySelectorAll('#sceneList .sRow')[5].dataset.k));
// --- PE60: ⌘P, ↑ ↓ through the rail, Return opens, ← → turn pages
await p.keyboard.press('Meta+p'); await wait(p, 1500);
ok('PE60: ⌘P opens Print & Export', await ev(() => $('#modal').classList.contains('open') && $('#modal').classList.contains('studio')));
await shot(p, 'print-export');
const on0 = await ev(() => $('#stRail .stI.on').dataset.st);
await p.keyboard.press('ArrowDown'); await p.keyboard.press('ArrowDown'); await wait(p, 100);
const f1 = await ev(() => document.activeElement && document.activeElement.dataset.st);
ok('PE60: ↓ moves through the rail', !!f1 && f1 !== on0, `${on0} → ${f1}`);
await p.keyboard.press('Enter'); await wait(p, 1500);
// a phone shows one thing at a time: the pane, once it's open
ok('PE60: Return opens the item', await ev(f1 => $('#stRail .stI.on').dataset.st === f1 && stCur === f1 && ($('#modalBox .stBack') && $('#modalBox .stBack').offsetParent || document.activeElement && document.activeElement.dataset.st === f1), f1).then(Boolean));
if (await ev(() => !!$('#modalBox .stBack').offsetParent)) { await p.click('#modalBox .stBack'); ok('the way back is the list, on the item I left', await ev(f1 => document.activeElement.dataset.st === f1, f1)); }
await p.keyboard.press('ArrowUp'); await p.keyboard.press('ArrowUp'); await p.keyboard.press('Enter'); await wait(p, 2500);
if (await ev(() => !!$('#modalBox [data-tb="v"]') && !!$('#modalBox [data-tb="v"]').offsetParent)) { await p.click('#modalBox [data-tb="v"]'); await wait(p, 600); }
const pg0 = await ev(() => $('#sdPg') ? $('#sdPg').textContent : '');
if (/of [2-9]|of \d\d/.test(pg0)) {
  await ev(() => document.activeElement.blur()); await p.keyboard.press('ArrowRight'); await wait(p, 1200);
  const pg1 = await ev(() => $('#sdPg').textContent); ok('PE60: → turns the preview page', /^Page 2/.test(pg1), `${pg0} → ${pg1}`);
  await p.keyboard.press('ArrowLeft'); await wait(p, 1200); ok('PE60: ← turns it back', /^Page 1/.test(await ev(() => $('#sdPg').textContent)));
} else ok('PE60: a preview with pages', false, pg0);
await p.keyboard.press('Meta+p'); await wait(p, 300); ok('⌘P again leaves it open', await ev(() => $('#modal').classList.contains('open')));
await p.keyboard.press('Escape'); await wait(p, 300); ok('Escape closes Print & Export', await ev(() => !$('#modal').classList.contains('open')));
// --- PE30: a rebuilt dialog keeps its scroll; the Shoot Day / sides dialog
await ev(() => openStudio('sides')); await wait(p, 1500);
const sc = await ev(() => { const mb = $('#modalBox'); const boxes = [mb, ...mb.querySelectorAll('*')].filter(n => n.scrollHeight > n.clientHeight + 30 && /auto|scroll/.test(getComputedStyle(n).overflowY)); return boxes.map(n => n.id || n.className).slice(0, 4); });
console.log('scroll boxes in sides dialog', JSON.stringify(sc));
const r30 = await ev(async () => { const mb = $('#modalBox'); const box = [mb, ...mb.querySelectorAll('*')].find(n => n.scrollHeight > n.clientHeight + 30 && /auto|scroll/.test(getComputedStyle(n).overflowY)); if (!box) return 'no box'; box.scrollTop = 120; const y = box.scrollTop;
  const t = [...mb.querySelectorAll('input[type=checkbox]')].find(c => !c.disabled); if (!t) return 'no tick'; t.click(); await new Promise(r => setTimeout(r, 900));
  const box2 = box.isConnected ? box : [mb, ...mb.querySelectorAll('*')].find(n => (n.id || n.className) === (box.id || box.className)); return { y, after: box2 ? box2.scrollTop : -1 }; });
ok('PE30: a tick that rebuilds the dialog keeps its scroll', r30 && r30.after === r30.y, JSON.stringify(r30));
await p.keyboard.press('Escape'); await wait(p, 300);
// --- AS42: the draft review: Escape steps back, never throws work away; Cancel closes
const blue = fs.readFileSync(new URL('./samples/low-tide-motel-blue.fountain', import.meta.url), 'utf8');
await ev(t => { importMode = { label: 'Blue Draft' }; finishImport(parseText(t), 'Blue'); }, blue); await wait(p, 2500);
const hasSteps = await ev(() => !!$('#modalBox .dfSteps'));
ok('AS42: the draft review opens', hasSteps);
if (hasSteps) {
  await shot(p, 'draft-review');
  const steps = await ev(() => $('#modalBox .dfSteps').children.length);
  await p.click('#dfNext'); await wait(p, 400); ok('AS42: Next goes to step 2', await ev(() => $('#modalBox .dfSteps .on').dataset.step === '1'));
  await p.keyboard.press('Escape'); await wait(p, 300); ok('AS42: Escape steps back one step', await ev(() => $('#modal').classList.contains('open') && $('#modalBox .dfSteps .on').dataset.step === '0'));
  await p.keyboard.press('Escape'); await wait(p, 300); ok('AS42: Escape on the first step keeps the review open', await ev(() => $('#modal').classList.contains('open') && !!$('#modalBox .dfSteps')));
  await p.mouse.click(5, 5); await wait(p, 300); ok('AS42: a click outside never closes it', await ev(() => $('#modal').classList.contains('open') && !!$('#modalBox .dfSteps')));
  await p.click('#dfCancel'); await wait(p, 300); ok('AS42: Cancel closes it and imports nothing', await ev(() => !$('#modal').classList.contains('open') && !S.rev));
}
await b.close(); done();
