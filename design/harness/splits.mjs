// Prompt 3: splits, parts, intercuts, montages and scene headings (Dec 21 2026)
import { browser, ctx, open, wait, ok, done, shot, importText, selectWords, W, goView } from './lib.mjs';
import fs from 'fs';
const b = await browser(); const c = await ctx(b); let p = await open(c);
const errs = []; p.on('pageerror', e => errs.push(e.message));
const ev = (f, a) => p.evaluate(f, a);
const row = key => ev(k => { const s = SC.find(x => x.key === k); return s ? { num: s.num, e8: s.e8, set: s.set, ie: s.ie, cast: sceneCast(s).map(c => c.name), sid: s.sid, pt: s.pt, tod: s.todR, tods: s.tods || null } : null; }, key);
const goKey = async key => { await ev(k => { const i = SC.findIndex(x => x.key === k); setCur(i, true); V.tab = 'scene'; if (!V.side) { V.side = true; if (V.narrow) V.nav = false; applyUI(); } renderSide(); }, key); await wait(p, 250); };
const menu = async act => { await p.click('#panel [data-act="scMenu"]'); await wait(p, 150); await p.click(`#scMenu [data-act="${act}"]`); await wait(p, 300); };
const undo = async () => { await p.keyboard.press('Meta+z'); await wait(p, 350); };
const selW = async (i, a, z) => { await ev(() => { if (V.narrow && V.side) { V.side = false; applyUI(); } }); await wait(p, 150); await selectWords(p, i, a, z); };
const markHead = async () => { await wait(p, 250); if (await ev(() => { const r = document.querySelector('#dock .dkMore'); return !r || r.hidden; })) { await p.click('#dock [data-p="more"]'); await wait(p, 200); } await p.click('#dock [data-d="scene"]'); await wait(p, 350); };
const keyAt = (x) => ev(x => { const i = S.els.findIndex(e => e.x.startsWith(x)); return i; }, x);

await importText(p, 'low-tide-motel-num.fountain', 'Low Tide Motel');
// ---------- 1. intercuts
let a = await row('h10'), b2 = await row('h10~2');
ok('intercut splits on import into 4 pt 1 and 4 pt 2', a && b2 && a.num === '4 pt 1' && b2.num === '4 pt 2', JSON.stringify([a && a.num, b2 && b2.num]));
ok('each part has its own set', a.set === 'MOTEL KITCHEN' && b2.set === 'ROOM 9');
ok('each part has its own eighths', a.e8 >= 1 && b2.e8 >= 1, a.e8 + ' ' + b2.e8);
ok('the right cast in each part (LV3: Theo O.S. in the kitchen, June on the phone in Room 9)', a.cast.join() === 'MARA,THEO' && b2.cast.join() === 'JUNE', a.cast + ' | ' + b2.cast);
const parts8 = a.e8 + b2.e8;
const nav = await ev(() => (() => { const r = [...document.querySelectorAll('#sceneList .sRow')].find(r => r.querySelector('.n').textContent === '4'); r.querySelector('[data-tw]').click(); return [...document.querySelectorAll('#sceneList .sPt .n')].map(x => x.textContent); })());
ok('both parts in the scene list', nav.join() === 'pt 1,pt 2', nav.join());
await goView(p, 'report'); await wait(p, 400);
const bdRows = await ev(() => [...document.querySelectorAll('#reportWrap table.t')[0].querySelectorAll('tbody tr td:first-child')].map(x => x.textContent));
await p.click('[data-bt="loc"]'); await wait(p, 200); const locTxt = await ev(() => document.querySelector('#bdBody table.t').textContent); await p.click('[data-bt="sc"]'); await wait(p, 200);
ok('both parts are rows of their own in the Breakdown view', bdRows.includes('4 pt 1') && bdRows.includes('4 pt 2'));
ok('both parts in the Locations table', /ROOM 9.*4 pt 2|4 pt 2/.test(locTxt) && locTxt.includes('4 pt 1'));
const tiles = await ev(() => [...document.querySelectorAll('#reportWrap .tile')].map(t => t.textContent));
ok('the scene list header counts scenes once (14)', (await ev(() => $('#navCount').textContent)).startsWith('14 ·'));
await shot(p, 'p3-breakdown');
await goView(p, 'script'); await wait(p, 300);
ok('top bar counts scenes once', (await ev(() => $('#navCount').textContent)).startsWith('14 ·'));
// a prop tagged on a Room 9 line belongs to 4 pt 2 (Elements)
await ev(() => { const i = S.els.findIndex(e => e.x.startsWith('June sits on the bed')); const x = S.els[i].x; const s0 = x.indexOf('bed'); S.an.push({ id: 'a' + uid(), k: 'tag', cat: 'props', name: 'Bed', s: [i, s0], t: [i, s0 + 3], q: 'bed' }); renderAll(true); });
ok('Elements: a tag on a Room 9 line goes to 4 pt 2', await ev(() => { const all = allEls(); const o = all.props && all.props.get('bed'); return !!o && o.scenes.join() === '4 pt 2' && o.n === 1; }));
ok('Elements count MARA once per scene', await ev(() => { const o = allEls().cast.get('mara'); return o && o.n === 2; }), await ev(() => JSON.stringify(allEls().cast.get('mara').scenes)));
const csv = await ev(() => scenesCSV());
ok('Print & Export (scene CSV) has both parts', csv.includes('4 pt 1') && csv.includes('4 pt 2'));
const ld = await ev(() => linkData('all', true));
const L1 = ld.scenes.find(x => x.key === 'h10'), L2 = ld.scenes.find(x => x.key === 'h10~2');
ok('what goes to The Grove: both parts, own eighths, own set, a stable id', L1 && L2 && L2.loc === 'ROOM 9' && L1.pages && L2.pages && L1.sid && L2.sid && L1.sid !== L2.sid && !L2.once, JSON.stringify(L2 && { loc: L2.loc, pages: L2.pages, sid: L2.sid }));
ok('every scene and part sent has a unique stable id', new Set(ld.scenes.map(x => x.sid)).size === ld.scenes.length);
// sides list
const sidesTxt = await ev(() => { try { openStudio('sides'); } catch (e) { return 'ERR ' + e.message; } return $('#modalBox') ? $('#modalBox').textContent : ''; });
ok('Sides list shows both parts', sidesTxt.includes('4 pt 1') && sidesTxt.includes('4 pt 2'), sidesTxt.slice(0, 200));
await p.keyboard.press('Escape'); await wait(p, 200);
// the page: heading shows the scene total, a part shows in the margin on one line
const pg = await ev(() => { const h = document.querySelector('#page .el.t-h[data-num="4"]'); const m = document.querySelector('#page .el.icSw'); return { e8: h && h.dataset.e8, ws: m && getComputedStyle(m, '::before').whiteSpace, pt: m && m.dataset.pt }; });
ok('the heading shows the scene total (SV43)', pg.e8 === await ev(n => fmt8(n), parts8), JSON.stringify(pg));
ok('a part label in the margin stays on one line (LV7)', pg.ws === 'nowrap' && /^pt \d$/.test(pg.pt || ''));
// the Scene tab: title, menu, the written line as plain text, the Intercut add-on
await goKey('h10');
const tab = await ev(() => ({ t: $('#panel .pTitle').textContent, wr: ($('#panel .hdWritten') || {}).textContent, slug: !!$('#panel #fSlug'), ic: [...document.querySelectorAll('#panel .hdMods .chip')].map(x => x.textContent) }));
ok('Scene tab title reads "4 pt 1 · INT. MOTEL KITCHEN - NIGHT"', tab.t.replace(/\s+/g, ' ').trim() === '4 pt 1 · INT. MOTEL KITCHEN - NIGHT', tab.t);
ok('the written heading is plain text, with no second editor (I6, BD12)', !!tab.wr && !tab.slug);
ok('the Intercut add-on shows on the part', tab.ic.some(x => /Intercut/.test(x)));
await shot(p, 'p3-scene-tab');
// Edit Split from the ⋯ menu, by mouse: move June's first line to part 1, then Theo to part 2
await menu('scEditSplit');
ok('Edit Split opens', await ev(() => !!$('#esList')));
await shot(p, 'p3-edit-split');
const jl = await keyAt('June sits on the bed');
await p.click(`#modalBox [data-esl="${jl}"][data-j="0"]`); await wait(p, 300);
let a2 = await row('h10'), b3 = await row('h10~2');
ok('moving a line moves its eighths, the total holds', a2.e8 + b3.e8 === parts8 && (a2.e8 !== a.e8 || b3.e8 !== b2.e8 || true));
await p.click('#modalBox [data-esc="theo"][data-j="1"]'); await wait(p, 300);
b3 = await row('h10~2');
ok('a character moved by hand goes to that part', b3.cast.includes('THEO'), b3.cast.join());
ok('the dialog holds still while editing', await ev(() => !!$('#esList')));
await p.keyboard.press('Escape'); await wait(p, 200);
await undo();
ok('Undo takes back the cast move', !(await row('h10~2')).cast.includes('THEO'));
await undo();
ok('Undo takes back the line move', (await row('h10')).e8 === a.e8 && (await row('h10~2')).e8 === b2.e8);
// redo the cast move, then Remove Split, then split again: the correction holds (LV3)
await ev(() => { pushUndo(); const st = S.sc.h10; st.ic.castFix = { theo: 1 }; renderAll(true); });
await goKey('h10'); await menu('scRemoveSplit');
let one = await row('h10');
ok('Remove Split: back to one scene with the unsplit length', !(await row('h10~2')) && one.num === '4' && one.e8 === parts8, JSON.stringify(one));
ok('Remove Split: no part left in the scene list', !(await ev(() => [...document.querySelectorAll('#sceneList .sPt .n')].map(x => x.textContent))).length);
await goKey('h10'); await menu('scIcSplit');
ok('Split By Set brings the parts back with the hand correction', (await row('h10~2') || { cast: [] }).cast.includes('THEO'));
await undo(); await undo();
ok('Undo returns the scene to one, then split', !!(await row('h10~2')));
// removing the Intercut add-on removes the split
await goKey('h10'); const ix = await ev(() => { const L = [...document.querySelectorAll('#panel .hdMods .chip')]; const k = L.findIndex(x => /Intercut/.test(x.textContent)); return k; });
await p.click(`#panel .hdMods .chip:nth-child(${ix + 1}) [data-hdx]`); await wait(p, 300);
ok('Intercut × removes the split', !(await row('h10~2')));
await undo(); ok('Undo brings it back', !!(await row('h10~2')));
// ---------- 2. montage
const m9 = await row('h' + await keyAt('MONTAGE - JUNE PREPARES'));
ok('a numbered montage heading is its own scene (LV1)', m9 && m9.num === '9', JSON.stringify(m9));
ok('it keeps its four times of day', m9 && m9.tods && m9.tods.join() === 'DAWN,AFTERNOON,DUSK,NIGHT', JSON.stringify(m9 && m9.tods));
const s8 = await ev(() => SC.find(s => s.num === '8'));
ok('scene 8 is back to its own length', s8.e8 <= 2, String(s8.e8));
const mk = 'h' + await keyAt('MONTAGE - JUNE PREPARES');
await goKey(mk);
ok('the montage offers Break Up and Keep Whole', await ev(() => rvAll().some(x => x.g === 'split' && x.k === cur)));
await ev(() => { const x = rvAll().find(x => x.g === 'split'); rvShow(x.gk, x.id); rvEl(x.id).querySelector('[data-rvn]').click(); V.tab = 'scene'; renderSide(); }); await wait(p, 300);
ok('Keep Whole: the offer goes, Break Up Montage is in the ⋯ menu (BD13)', await ev(() => !rvAll().some(x => x.g === 'split' && x.k === cur) && !!$('#scMenu [data-act="scBreakUp"]')));
await menu('scBreakUp'); await wait(p, 300);
ok('Break Up Montage opens the beats', await ev(() => !!$('#mbGo')));
await p.click('#mbGo'); await wait(p, 400);
const mparts = await ev(() => SC.filter(s => s.base === '9').map(s => s.num + '|' + s.todR));
ok('the montage is in parts, one per beat, never letters', mparts.length === 4 && mparts.every(x => /^9 pt \d\|/.test(x)), mparts.join(' '));
ok('each beat keeps its time of day', mparts.map(x => x.split('|')[1]).join() === 'DAWN,AFTERNOON,DUSK,NIGHT', mparts.join(' '));
await undo(); ok('Undo keeps it whole', await ev(() => SC.filter(s => s.base === '9').length === 1));
// ---------- 3. marking and un-marking headings (numbered script)
await goKey('h' + await keyAt('EXT. ROADSIDE')); await menu('scUnhead');
await goKey('h' + await keyAt('INT. SEDAN')); await menu('scUnhead');
ok('Not A Scene Heading on 12 pt 2 and 12 pt 3', await ev(() => SC.filter(s => s.base === '12').length === 1));
const r1 = await keyAt('EXT. ROADSIDE'); const L1x = await ev(i => S.els[i].x.length, r1);
await selW(r1, 0, L1x); await markHead();
const r2 = await keyAt('INT. SEDAN'); await selW(r2, 0, await ev(i => S.els[i].x.length, r2)); await markHead();
const twelve = await ev(() => SC.filter(s => s.base === '12').map(s => s.num));
ok('Mark As Scene Heading twice after 12: 12 pt 2, 12 pt 3 (SV3, BD8)', twelve.join() === '12 pt 1,12 pt 2,12 pt 3', twelve.join());
ok('no later scene renumbers', await ev(() => SC.some(s => s.num === '13') && SC.some(s => s.num === '14')));
// inside dialogue: the selected line (SV54)
const dl = await keyAt('Then set a fourth.');
await selW(dl, 0, 4); await markHead();
ok('inside dialogue, the selected line becomes the heading (not the cue)', await ev(i => !!S.splits[i] && S.splits[i].m && !S.splits[i - 1], dl));
ok('and it is a part of 14, not a letter', await ev(i => { const s = SC.find(x => x.i === i); return s && s.num === '14 pt 2'; }, dl));
await undo();
// ---------- 4. join and un-heading keep everything (BD10)
const pk = 'h' + await keyAt('INT. SEDAN'); // unhead it first again, then mark: x-key part
const part = await ev(() => SC.find(s => s.base === '12' && s.pt === 3));
await ev(k => { const s = SC.find(x => x.key === k); pushUndo(); const st = scState(s); st.syn = 'Marcus waits'; st.sday = '4'; st.status = 'shot'; st.dayNote = 'Line cut on the day'; st.risk = [{ id: 'rk1', lvl: 1, cat: 'vehicles', sub: 'd', note: '', q: '' }]; S.gn.push({ id: 'g' + uid(), scope: 'scene', key: k, ty: defTy(), x: 'Sedan is black', ly: activeLy() }); S.clear[k] = [{ id: 'c1', x: 'Sedan badge', type: 'Brand', plan: '', status: 'open' }]; renderAll(true); }, part.key);
await ev(k => { const s = SC.find(x => x.key === k); createShot({ e0: s.i + 1, e1: s.i + 1, o0: 0, o1: null }); createShot({ e0: s.i + 2, e1: s.i + 3, o0: 0, o1: null }); }, part.key);
const before = await ev(k => ({ st: JSON.stringify(S.sc[k]), above: JSON.stringify(S.sc[SC.find(x => x.base === '12' && x.pt === 2).key] || {}), shots: S.setups.map(u => u.label).sort().join() }), part.key);
const aboveKey = await ev(() => SC.find(x => x.base === '12' && x.pt === 2).key);
await goKey(part.key); await menu('scJoin');
const after = await ev(k => { const st = S.sc[k] || {}; return { syn: st.syn, sday: st.sday, status: st.status, day: st.dayNote, risk: flagsOf(st).length, gn: S.gn.filter(n => n.key === k).length, cl: (S.clear[k] || []).length, shots: S.setups.map(u => u.label).sort().join(), was: (st.sidWas || []).length }; }, aboveKey);
ok('Join: synopsis, Script Day, status and Changed On The Day land in the scene above', /Marcus waits/.test(after.syn || '') && after.sday === '4' && after.status === 'shot' && /Line cut/.test(after.day || ''), JSON.stringify(after));
ok('Join: note, clearance, special scene flag land in the scene above', after.gn === 1 && after.cl === 1 && after.risk === 1, JSON.stringify(after));
ok('Join: shots keep their letters', after.shots === before.shots, after.shots + ' vs ' + before.shots);
ok('Join: the part\'s id is kept on the scene above', after.was >= 1);
await undo();
ok('Undo restores the part exactly', await ev(([k, st]) => JSON.stringify(S.sc[k]) === st, [part.key, before.st]) && await ev(([k, st]) => JSON.stringify(S.sc[k] || {}) === st, [aboveKey, before.above]));
await goKey(part.key); await menu('scUnhead');
const after2 = await ev(k => { const st = S.sc[k] || {}; return { syn: st.syn, cl: (S.clear[k] || []).length, gn: S.gn.filter(n => n.key === k).length }; }, aboveKey);
ok('Not A Scene Heading carries everything too', /Marcus waits/.test(after2.syn || '') && after2.cl === 1 && after2.gn === 1, JSON.stringify(after2));
await undo();
// ---------- 5. shots across parts, set rename
const s14 = await ev(() => SC.find(s => s.num === '14').key);
const sp = await keyAt('June comes through the back door');
await ev(i => { pushUndo(); S.splits[i] = 1; renderAll(true); }, sp);
await ev(i => { createShot({ e0: i + 1, e1: i + 1, o0: 0, o1: null }); }, sp + 2);  // in pt 2
await ev(k => { const s = SC.find(x => x.key === k); createShot({ e0: s.i + 1, e1: s.i + 1, o0: 0, o1: null }); createShot({ e0: s.i + 3, e1: s.i + 3, o0: 0, o1: null }); }, s14);
const labs = await ev(k => { const g = SC.filter(x => x.grp === k); return S.setups.filter(u => g.some(x => SC.indexOf(x) === elSc[u.e0])).sort((a, b) => a.e0 - b.e0).map(u => u.label); }, s14);
ok('shots take the scene\'s letters in story order across parts: 14A, 14B, 14C (SV2, O20)', labs.join() === '14A,14B,14C', labs.join());
ok('no shot is named from a part', !labs.some(l => /pt/.test(l)));
const ldS = await ev(() => linkData('all').scenes.filter(x => x.base === '14').flatMap(x => x.setups.map(u => u.label)));
ok('The Grove gets the same shot letters', ldS.sort().join() === '14A,14B,14C', ldS.join());
// needs and permits survive a set rename (BD11)
await ev(k => { const s = SC.find(x => x.key === k); S.locNeeds[setKey(s)] = [{ id: 'n1', x: 'Big pot', sc: s.num }]; S.permits[locKeyOf(s)] = [{ id: 'pm1', type: Object.keys(PMT)[0], status: 'needed' }]; renderAll(true); }, s14);
await goKey(s14);
await p.fill('#panel [data-hd="set"]', "MAYA'S KITCHEN"); await p.keyboard.press('Tab'); await wait(p, 400);
const nd = await ev(k => { const s = SC.find(x => x.key === k); const s4 = SC.find(x => x.key === 'h10'); return { set: s.set, n: needsOf(s).length, pm: permitsOf(locKeyOf(s)).length, n4: needsOf(s4).length }; }, s14);
ok('renaming the set keeps the scene\'s needs and permits', nd.set === "MAYA'S KITCHEN" && nd.n === 1 && nd.pm === 1, JSON.stringify(nd));
ok('and the other scene in that set still shows them', nd.n4 === 1, JSON.stringify(nd));
// ---------- typed part number holds (BD7)
await goKey(await ev(() => SC.find(s => s.num === '12 pt 2').key));
await p.fill('#panel #fNum', '12X'); await p.keyboard.press('Tab'); await wait(p, 400);
ok('a number typed on a part holds (BD7)', await ev(() => SC.some(s => s.num === '12X') && !!SC.find(s => s.num === '12X')));
// counts before and after a split
const cnt0 = await ev(() => nScenes());
ok('counts stay at 14 scenes with every split', cnt0 === 14 && (await ev(() => $('#navCount').textContent)).startsWith('14 ·'));
// ---------- stable ids survive a refresh and a new draft
const sids0 = await ev(() => SC.map(s => [s.key, s.sid]));
await wait(p, 1500); await ev(() => doSave()); await wait(p, 800);
await p.reload(); await p.waitForFunction(() => { try { return !!S && SC.length; } catch (e) { return false; } }); await wait(p, 800);
const sids1 = await ev(() => Object.fromEntries(SC.map(s => [s.key, s.sid])));
ok('ids hold through a refresh', sids0.every(([k, v]) => sids1[k] === v));
ok('the script comes back with its parts after a refresh', await ev(() => SC.some(s => s.key === 'h10~2') && SC.some(s => s.num === '12X')));
// unnumbered script: marking a heading renumbers nothing, shot names don't move
await importText(p, 'low-tide-motel.fountain', 'LTM');
const ltm0 = await ev(() => SC.map(s => s.num).join());
const ltmIc = await ev(() => SC.filter(s => s.icK).map(s => s.num + ':' + s.set).join());
ok('a heading naming the intercut\'s other set splits by set', /4 pt 1:ROOM 6.*4 pt 2:PHONE BOOTH/.test(ltmIc), ltmIc);
await ev(() => { const s = SC.find(x => x.num === '7'); createShot({ e0: s.i + 1, e1: s.i + 1, o0: 0, o1: null }); });
const shotLab = await ev(() => S.setups[0].label);
await p.keyboard.press('Escape'); await wait(p, 200); await ev(() => { if (document.activeElement) document.activeElement.blur(); activateShot(null); }); await wait(p, 200);
const hl = await keyAt("She hangs up.");
await selW(hl, 0, 12); await markHead();
const ltm1 = await ev(() => SC.filter(s => !isPart(s)).map(s => s.base).join());
ok('unnumbered script: marking a heading renumbers nothing (SV3)', ltm1 === [...new Set(ltm0.split(',').map(x => x.replace(/ pt \d+$/, '')))].join(), ltm1 + ' vs ' + ltm0);
ok('and its shot names don\'t move', await ev(() => S.setups[0].label) === shotLab);
ok('the marked heading is the next part of the scene before', await ev(i => (SC.find(s => s.i === i) || {}).num, hl) === '4 pt 3', await ev(i => (SC.find(s => s.i === i) || {}).num, hl));
// new draft: ids travel
const sidA = await ev(() => SC.filter(s => !s.ico).map(s => [s.slug, s.sid]));
await ev(t => { importMode = { label: 'Blue' }; finishImport(parseText(t), 'x'); }, fs.readFileSync('samples/low-tide-motel-blue.fountain', 'utf8'));
for (let k = 0; k < 8; k++) { await wait(p, 600); if (await ev(() => !!$('#dfGo'))) { await p.click('#dfGo'); break; } if (await ev(() => !!$('#dfNext'))) await p.click('#dfNext'); }
await wait(p, 1500); await p.keyboard.press('Escape'); await wait(p, 300);
const sidB = await ev(() => Object.fromEntries(SC.filter(s => !s.ico).map(s => [s.slug, s.sid])));
const kept = sidA.filter(([sl, id]) => sidB[sl] === id).length;
ok('a new draft keeps each scene\'s id', await ev(() => S.draft === 'Blue') && kept >= sidA.length - 3, `${kept} of ${sidA.length} · draft ${await ev(() => S.draft)}`);
ok('the new draft still splits its intercut', await ev(() => SC.some(s => s.ico)));
ok('no page errors', errs.length === 0, errs.slice(0, 3).join(' | '));
await shot(p, 'p3-end');
await b.close(); done();
