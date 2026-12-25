// Minors (Arsh Dhillon, Dec 21): a child is marked where they are tagged, on their chip or in Elements, as Cast, a Day Player or
// Background; each has a work permit of their own on every script, NYU or not, once per child and in every scene they are in.
import { browser, ctx, open, importText, wait, ok, done, shot, selectWords } from './lib.mjs';
const b = await browser(); const p = await open(await ctx(b)); const ev = (f, a) => p.evaluate(f, a);
await importText(p, 'day-player.fountain', 'The Long Shift');
const go = k => ev(k => { setCur(k, true); V.tab = 'scene'; V.side = true; V.nav = !V.narrow; applyUI(); renderSide(); }, k);
const tag = (w, cat) => ev(([w, cat]) => { const i = S.els.findIndex(e => e.t === 'a' && e.x.includes(w)), s = S.els[i].x.indexOf(w); pushUndo(); const id = 'x' + w.length + cat; S.an.push({ id, k: 'tag', cat, name: cat === 'extras' ? w : w.toUpperCase(), s: [i, s], t: [i, s + w.length], q: w }); renderAll(true); V.side = false; applyUI(); $(`#page [data-a~="${id}"]`).scrollIntoView({ block: 'center' }); openCard([id]); }, [w, cat]);
const min = '#dock [data-min]';
const rv = (re, b) => ev(([re, b]) => { const x = rvAll().find(x => new RegExp(re, 'i').test(x.lab + ': ' + x.x + ' ' + (x.word || ''))); if (!x) throw new Error('not in Review: ' + re); rvShow(x.gk, x.id); if (b) { const q = rvEl(x.id).querySelector(b); q.click(); } }, [re, b]);
const inRv = re => ev(re => rvAll().some(x => new RegExp(re, 'i').test(x.lab + ': ' + x.x + ' ' + (x.word || ''))), re);
for (const nyu of [false, true]) {
  await ev(n => { S.nyu = n; renderAll(true); }, nyu); const T = nyu ? 'NYU on: ' : 'NYU off: ';
  await tag('RAY', 'cast'); ok(T + 'a tag’s card has Minor (Under 18)', await p.isVisible(min)); await p.click(min); await wait(p, 250); ok(T + 'ticked, the child is a minor and the card stays', await ev(() => isMinor('RAY') && !$('#dock').hidden && document.querySelector('#dock [data-min]').checked)); if (!nyu) await shot(p, 'min-card');
  await go(0); const pac = '#panel [data-sec="sc.pac"]'; await ev(() => { secSet('sc.pac', true); renderSide(); document.querySelector('#panel [data-sec="sc.pac"]').scrollIntoView(); });
  ok(T + 'the chip says Minor', await ev(() => !!document.querySelector('#panel .chip .minTag'))); ok(T + 'their work permit is spotted, once', await ev(() => rvAll().filter(x => /Child Work Permit · RAY/.test(x.x)).length === 1));
  await rv('Child Work Permit · RAY', '[data-rvmore]'); await wait(p, 200); ok(T + 'the dialog names the child and has no type to pick', await ev(() => /Child Work Permit/.test($('#modalBox h3').textContent) && /RAY/.test($('#modalBox').textContent) && !$('#pmType'))); if (!nyu) await shot(p, 'min-dialog');
  await p.keyboard.press('Escape'); await wait(p, 150); ok(T + 'Cancel leaves it spotted', await inRv('Child Work Permit · RAY'));
  await rv('Child Work Permit · RAY', '[data-rvmore]'); await wait(p, 150); await p.selectOption('#pmStatus', 'Applied'); await p.click('#pmSave'); await wait(p, 250); await go(0); if (!nyu) { await ev(() => document.querySelector('#panel [data-sec="sc.pac"]').scrollIntoView()); await shot(p, 'min-permit'); }
  await go(4); ok(T + 'the same permit in another scene they are in, nothing spotted again', await ev(() => /Child Work Permit · RAY/.test(document.querySelector('#panel .pacRow').textContent) && !rvAll().some(x => /Child Work/.test(x.x))));
  await p.click(pac + ' .pacRow'); await p.selectOption('#pmStatus', 'Approved'); await p.click('#pmSave'); await wait(p, 200); await go(0); ok(T + 'one record: changed there, changed here', await ev(() => /Approved/.test(document.querySelector('#panel .pacRow').textContent) && Object.keys(S.permits).filter(isKidK).length === 1));
  ok(T + 'in the CSV once, by the child’s name', await ev(() => (pmCSV().match(/Child Work Permit/g) || []).length === 1 && /RAY.{0,40}Child Work Permit/.test(pmCSV())));
  await ev(() => { undo(); undo(); renderAll(true); }); ok(T + 'Undo takes the permit back', await ev(() => !pmKids().some(o => pmShown(o.key).length))); await ev(() => { redo(); redo(); });
  await go(0); await p.click('#panel .chip [data-el="cast|ray"]'); await wait(p, 150); await p.click('#chMenu [data-ch="minor"]'); await wait(p, 200); ok(T + 'unmarked from the chip: the permit goes from every list', await ev(() => !isMinor('RAY') && !document.querySelector('#panel .pacRow') && !/Child/.test(pmCSV())));
  await ev(() => { S.permits = {}; S.minors = {}; S.an = []; renderAll(true); });
}
// dismissed, then added by hand
await ev(() => { S.minors = { ray: true, waitress: true }; renderAll(true); }); await go(0); ok('two children, two permits', await ev(() => rvAll().filter(x => /Child Work/.test(x.x)).length === 2));
await rv('Child Work Permit · WAITRESS', '[data-rvn]'); await wait(p, 200); ok('dismissed for one child only, everywhere', await ev(() => rvAll().filter(x => /Child Work/.test(x.x)).map(x => x.x).join() === 'Child Work Permit · RAY'));
await go(0); await p.click('#panel [data-act="addPm"]'); await p.selectOption('#pmType', 'work:waitress'); await p.click('#pmSave'); await wait(p, 200); ok('still added by hand from Add A Permit Or Approval', await ev(() => pmShown('minor~waitress').length === 1 && permitsOf('minor~waitress').length === 1));
await p.click('#panel [data-act="addPm"]'); await p.selectOption('#pmType', 'police'); await p.click('#pmSave'); await wait(p, 200); ok('a location’s permit still goes to the location', await ev(() => pmShown(locKeyOf(SC[0])).map(x => x.type).join() === 'police'));
// names
await ev(() => { charMove('waitress', 'dayplayers'); renderAll(true); openElement('dayplayers|waitress'); }); await p.fill('#elName', 'Nina'); await p.keyboard.press('Tab'); await wait(p, 400); ok('renamed: still a minor, the permit goes with them', await ev(() => isMinor('NINA') && !isMinor('WAITRESS') && pmShown('minor~nina').length === 1 && !S.permits['minor~waitress']));
// Background
await ev(() => { V.tab = 'scene'; }); await tag('TWO HEAVIES', 'extras'); ok('a Background tag has Minor too', await p.isVisible(min)); await p.click(min); await wait(p, 200); await go(1); ok('its chip, the permit in Review and what goes to The Grove', await ev(() => !!document.querySelector('#panel .chip .minTag') && rvAll().some(x => /Child Work Permit · TWO HEAVIES/.test(x.x)) && minorsIn(SC[1]).includes('TWO HEAVIES')));
await p.click('#panel .chip [data-el="extras|two heavies"]'); await wait(p, 150); ok('a Background chip’s menu has Minor and no move', await ev(() => !!$('#chMenu [data-ch="minor"]') && !$('#chMenu [data-ch="move"]'))); await p.keyboard.press('Escape'); await ev(() => closeMenus());
await ev(() => openElement('extras|two heavies')); await wait(p, 150); await p.click('#elMinor'); await wait(p, 300); ok('and Elements unticks it', await ev(() => !isMinor('TWO HEAVIES')));
await tag('KETTLE', 'props'); ok('a prop has no Minor', !await p.isVisible(min)); await ev(() => hideDock());
// lists, PDFs, the next draft, a refresh
await ev(() => { openStudio('permits'); }); await wait(p, 900); ok('Print & Export lists the child', await ev(() => /NINA/.test($('#modalBox').textContent) && /Child Work Permit/.test($('#modalBox').textContent))); await shot(p, 'min-list'); ok('nothing scrolls sideways', await ev(() => document.documentElement.scrollWidth <= innerWidth)); await ev(() => closeModal());
ok('carried to the next draft', await ev(() => { const N = {}; dfCarry(N); return N.minors.nina && N.permits['minor~nina'].length === 1; }));
await wait(p, 1500); const n = await ev(() => S.id); await p.reload(); await wait(p, 2500); ok('kept after a refresh', await ev(i => { return S && S.id === i ? isMinor('NINA') && pmShown('minor~nina').length === 1 : 'closed'; }, n), await ev(() => S && S.id));
await b.close(); done();
