// Prompt 7 (Dec 23 2026): the import review step, files Script Desk can't read, and reading Fountain, FDX and PDF scripts. The samples come from gen7.py.
import { browser, ctx, open, ok, done, wait, shot, goView, goExport, isPhone, W, H, signUp, OUT } from './lib.mjs';
import fs from 'fs';
const S7 = f => 'samples/' + f;
const b = await browser(); const phone = W <= 640; const c = await ctx(b, phone ? { mobile: true, touch: true } : {}); const p = await open(c); const ev = (f, a) => p.evaluate(f, a);
const count = () => ev(() => Object.keys(LS.get('sdesk.index') || {}).length);
const lib = async () => { if (await ev(() => $('#bLib').offsetParent)) await p.click('#bLib'); else { await p.click('#bMore'); await wait(p, 150); await p.click('#phMenu [data-m="scripts"]'); } await wait(p, 300); };
const startImport = async () => { await ev(() => closeModal()); await lib(); await p.click('#libImport'); await wait(p, 200); };
const pick = async f => { const [fc] = await Promise.all([p.waitForEvent('filechooser'), p.click(await ev(() => !!$('#pickFile')) ? '#pickFile' : '#imChange')]); await fc.setFiles(f); await wait(p, /pdf$/.test(f) ? 1400 : 500); };
const review = () => ev(() => ({ t: $('#imTitle') && $('#imTitle').value, ep: $('#imEp') && $('#imEp').value, epT: $('#imEpT') && $('#imEpT').value, ct: $('#imCt') && $('#imCt').textContent, fn: $('.imFile .fn') && $('.imFile .fn').textContent, dis: $('#imGo') && $('#imGo').disabled }));
const toastOn = () => ev(() => $('#toast').classList.contains('show') ? $('#toast').textContent : '');
const e8 = () => ev(() => SC.map(s => s.num + ':' + s.e8).join(' '));
const cast = () => ev(() => [...new Set(SC.flatMap(s => sceneCast(s).map(x => x.name)))].sort().join('/'));
const types = t => ev(t => S.els.filter(e => e.t === t).map(e => e.x), t);
const imp = async (f, title) => { await startImport(); await pick(S7(f)); if (title) await p.fill('#imTitle', title); await p.click('#imGo'); await wait(p, 700); };

// ---------- 1. the review step
const id0 = await ev(() => S.id), n0 = await count();
await startImport(); await shot(p, 'p7-import'); ok('AS22: Continue waits for text', await ev(() => $('#pasteGo').disabled));
await pick(S7('low-tide-motel.fdx')); let r = await review(); await shot(p, 'p7-review-film');
ok('U1: a file opens the review step', r.t === 'Low Tide Motel' && r.fn === 'low-tide-motel.fdx', JSON.stringify(r));
ok('AS22: pages, scenes and characters found', /^4 pages · 14 scenes · \d characters$/.test(r.ct), r.ct);
ok('AS22: no episode boxes on a film', r.ep == null && r.epT == null);
ok('AS22: nothing is made yet', await ev(i => S.id === i, id0) && await count() === n0);
await p.click('#modalBox [data-close]'); await wait(p, 300); ok('AS22: Cancel makes nothing', await ev(i => S.id === i, id0) && await count() === n0 && await ev(() => !$('#modal').classList.contains('open')));
await startImport(); await pick(S7('low-tide-motel.fdx')); await p.keyboard.press('Escape'); await wait(p, 200); ok('Escape makes nothing', await ev(i => S.id === i, id0) && await count() === n0);
await startImport(); await pick(S7('low-tide-motel.fdx')); await pick(S7('harbor-line-101.fountain')); r = await review(); ok('Change File reads the new one', r.t === 'HARBOR LINE' && r.ep === '101' && r.epT === 'Pilot', JSON.stringify(r)); await shot(p, 'p7-review-tv');
{ const v0 = await ev(() => IMP.nyu); await p.click('#imNyu'); const v1 = await ev(() => IMP.nyu && $('#imNyu').classList.contains('on')); await p.click('#imNyu'); const v2 = await ev(() => IMP.nyu); ok('NYU Tisch switch flips both ways', v1 === !v0 && v2 === v0); }
await p.fill('#imTitle', ''); ok('Import waits for a title', await ev(() => $('#imGo').disabled)); await p.fill('#imTitle', 'Harbor Line'); await p.fill('#imEpT', 'The Pilot'); await p.click('#imNyu'); await p.focus('#imTitle'); await p.keyboard.press('Enter'); await wait(p, 900);
ok('Import makes it, as typed', await ev(() => S.title === 'Harbor Line' && S.ep === '101' && S.epT === 'The Pilot' && NYU())); ok('AS22: no notice after', !(await toastOn()), await toastOn());
await wait(p, 1500); await p.reload(); await wait(p, 1500); ok('the episode is kept after a refresh', await ev(() => S.title === 'Harbor Line' && S.ep === '101' && S.epT === 'The Pilot' && S.tp && /Ines Okafor/.test(S.tp.author || '')));
// pasted text
await startImport(); await p.fill('#pasteIn', 'INT. BARN - DAY\n\nHay everywhere.\n\nMOLLY\nWho did this?'); await p.click('#pasteGo'); await wait(p, 200); r = await review();
ok('AS22: a pasted script asks for its title', r.t === '' && r.dis && r.fn === 'Pasted Text' && /^1 page · 1 scene · 1 character$/.test(r.ct), JSON.stringify(r)); ok('its title box is ready to type in', await ev(() => document.activeElement.id === 'imTitle')); await shot(p, 'p7-review-paste');
await p.click('#imChange'); await wait(p, 150); ok('Change Text keeps what was pasted', await ev(() => /MOLLY/.test($('#pasteIn').value))); await p.click('#pasteGo'); await wait(p, 150); await p.keyboard.type('Barn'); await p.click('#imGo'); await wait(p, 600); ok('the pasted script is made with its typed title', await ev(() => S.title === 'Barn' && SC.length === 1));

// ---------- 2. files it can't read
{ await wait(p, 2500); const id = await ev(() => S.id), n = await count(); fs.mkdirSync('tmp7', { recursive: true });
  for (const f of ['script.docx', 'script.pages', 'script.highland', 'script.celtx', 'script.rtf', 'script']) { fs.writeFileSync('tmp7/' + f, 'PK\u0003\u0004 not a script INT. ROOM - DAY'); await startImport(); await pick('tmp7/' + f); const t = await ev(() => $('#impErr') && $('#impErr').innerText);
    ok('AS25: ' + f + ' refused, naming what it reads', !!t && /PDF, Final Draft \(\.fdx\), Fountain/.test(t) && await ev(() => !$('#imGo')) && (f === 'script' || t.includes('.' + f.split('.')[1])), t); if (f === 'script.docx') await shot(p, 'p7-refused'); }
  fs.writeFileSync('tmp7/fake.txt', 'PK\u0003\u0004\u0000\u0000binary'); await pick('tmp7/fake.txt'); ok('a Word file renamed .txt is refused', await ev(() => /Can’t Read/.test($('#impErr').innerText)));
  fs.writeFileSync('tmp7/broken.fdx', '<nope/>'); await pick('tmp7/broken.fdx'); ok('a broken .fdx is refused', await ev(() => /Not A Final Draft/.test($('#impErr').innerText)));
  fs.writeFileSync('tmp7/notes.json', '{"a":1}'); await pick('tmp7/notes.json'); ok('any other .json is refused', await ev(() => /Not A Script Desk Backup/.test($('#impErr').innerText)));
  await pick(S7('low-tide-motel.fountain')); ok('a good file after a refused one works', !!(await review()).t); await ev(() => closeModal());
  ok('AS25: nothing was made', await ev(i => S.id === i, id) && await count() === n);
  // dropped, not picked
  await startImport(); await ev(() => { const dt = new DataTransfer(); dt.items.add(new File(['x'], 'draft.pages')); $('#drop').dispatchEvent(new DragEvent('drop', { bubbles: true, cancelable: true, dataTransfer: dt })); }); await wait(p, 200); ok('a dropped .pages file is refused too', await ev(() => /\.pages/.test($('#impErr').innerText))); await ev(() => closeModal()); }

// ---------- 3. reading
const out = {}; for (const x of ['fountain', 'fdx', 'pdf']) { await imp('harbor-line-101.' + x); out[x] = await e8(); ok(`AS32 ${x}: act lines are act lines`, (await types('act')).join('|') === 'TEASER|END OF TEASER|ACT ONE|END OF ACT ONE|ACT TWO|END OF ACT TWO|TAG|THE END', (await types('act')).join('|'));
  ok(`AS32 ${x}: none belongs to a scene`, await ev(() => S.els.every((e, i) => e.t !== 'act' || elSc[i] < 0) && SC.every(s => s.L.every(i => S.els[i].t !== 'act'))));
  ok(`AS33 ${x}: no act line is cast`, await cast() === 'INSPECTOR BELL/NADIA/WES', await cast()); ok(`AS26/AS30 ${x}: episode kept`, await ev(() => S.ep === '101' && S.epT === 'Pilot' && S.title === 'HARBOR LINE')); }
ok('AS32: the same eighths from all three files', out.fdx === out.pdf && out.fdx === '1:1 2:2 3:2 4:1 5:1 6:1', JSON.stringify(out)); await shot(p, 'p7-page-tv');
await imp('harbor-line-102.fountain'); ok('AS26: 102 "Manifest"', await ev(() => S.ep === '102' && S.epT === 'Manifest'));
{ await wait(p, 1800); const rows = () => ev(() => [...document.querySelectorAll('#libList .libRow:not(.libOld) b')].map(n => n.textContent)); await lib(); const r1 = await rows(); await shot(p, 'p7-library');
  ok('My Scripts tells two episodes apart', r1.includes('HARBOR LINE · 101 Pilot') && r1.includes('HARBOR LINE · 102 Manifest'), r1.join(' | ')); ok('a film shows its title alone', r1.includes('Barn'), r1.join(' | '));
  await p.fill('#libQ', 'manifest'); await wait(p, 200); ok('finding an episode by its title', (await rows()).join() === 'HARBOR LINE · 102 Manifest', (await rows()).join(' | ')); await p.fill('#libQ', ''); await wait(p, 150); ok('and the full list comes back', (await rows()).length === r1.length); await ev(() => closeModal()); await lib(); ok('the same after closing and reopening', (await rows()).join() === r1.join()); await ev(() => closeModal()); }
// what goes to The Grove holds no act line
ok('act lines stay out of what The Grove gets', await ev(() => { const L = linkData('all', true); return L.ep === '102' && L.scenes.length === 6 && L.scenes.every(s => !/ACT |TEASER|TAG\b|THE END/.test(s.text)); }));
for (const x of ['fountain', 'fdx', 'pdf']) { await imp('corner-booth.' + x); ok(`AS34 ${x}: characters found`, await cast() === 'DEV/MARGE/PATTY', await cast()); ok(`AS34 ${x}: (DAY 1) is the Script Day, the set clean`, await ev(() => SC.map(s => [s.set, s.tod, sdayOf(s)].join('|')).join(' ; ')) === "CORNER BOOTH DINER|DAY|1 ; CORNER BOOTH DINER|NIGHT|Night 1 ; DEV'S APARTMENT|DAY|2", await ev(() => SC.map(s => [s.set, s.tod, sdayOf(s)].join('|')).join(' ; ')));
  ok(`AS34 ${x}: SCENE A kept as a marker, in no scene`, (await types('sm')).join('|') === 'SCENE A|SCENE B|SCENE C' && await ev(() => S.els.every((e, i) => e.t !== 'sm' || elSc[i] < 0))); ok(`AS30 ${x}: the cast list is the scene's`, (await types('cl')).length === 3 && await ev(() => sceneCast(SC[0]).some(x => x.name === 'PATTY') && !sceneCast(SC[0]).some(x => /EXTRA/.test(x.name)))); ok(`numbered as before (letters wait)`, await ev(() => SC.map(s => s.num).join()) === '1,2,3'); }
await shot(p, 'p7-page-multicam');
await startImport(); await pick(S7('lighthouse-keepers.txt')); r = await review(); ok('AS35/LV12: the play\u2019s title and characters', r.t === 'THE LIGHTHOUSE KEEPERS' && /0 scenes · 3 characters$/.test(r.ct), JSON.stringify(r)); await shot(p, 'p7-review-play'); await p.click('#imGo'); await wait(p, 600);
ok('AS35: no message about INT. or EXT.', !(await toastOn())); ok('AS35: the character list is kept', await ev(() => S.chars.map(x => x.n).join('/')) === 'EDITH/THOMAS/THE INSPECTOR'); ok('AS35: cues are cues, only real ones', await ev(() => [...new Set(S.els.filter(e => e.t === 'c').map(e => e.x))].join('/')) === 'EDITH/THOMAS/THE INSPECTOR'); ok('AS35: directions are directions', (await types('dr')).length === 5, (await types('dr')).join('|')); ok('AS35: acts and scenes are markers', (await types('act')).length === 3 && (await types('sm')).length === 3); await shot(p, 'p7-page-play');
// marking a play's scene line as a heading still works
{ const i = await ev(() => S.els.findIndex(e => e.t === 'sm')); await ev(i => { S.splits[i] = { m: 1, slug: S.els[i].x }; renderAll(true); }, i); ok('a scene marker made a heading by hand is a scene', await ev(i => SC.length === 1 && elSc[i] === 0 && elSc[i + 1] === 0, i)); }
await imp('lighthouse-keepers.pdf'); ok('AS35 pdf: same reading', await ev(() => S.title === 'THE LIGHTHOUSE KEEPERS' && [...new Set(S.els.filter(e => e.t === 'c').map(e => e.x))].join('/') === 'EDITH/THOMAS' && S.els.some(e => e.t === 'dr') && S.chars.length === 2));

await imp('every-mark.fountain'); ok('AS26: title keys in any order, value on the lines below', await ev(() => S.title === 'THE LAST FERRY HOME' && S.tp.author === 'Clem Vane' && /212 555/.test(S.tp.contact)));
const all = await ev(() => S.els.map(e => e.x).join('\n')); ok('AS27: no marks left in the script', !/\[\[|\/\*|\*\/|===|^[#=>~@!.]|\*\*|_CANC/m.test(all), all.slice(0, 400)); ok('AS27: notes and boneyard are off the page', !/Check the board|cut\s+for now/.test(all));
ok('AS27: sections and synopses kept as structure', await ev(() => S.outl.some(o => /Two sisters/.test(o.x)) && S.els.filter(e => e.x === 'ACT ONE').length === 1)); ok('AS27: a lowercase heading is a heading', await ev(() => SC[0].slug === 'INT. FERRY TERMINAL - NIGHT')); ok('AS27: === starts a page', await ev(() => { const e = S.els[SC[2].i]; return e.pg === 2 && e.row === 0; }));
ok('AS27: emphasis shows as emphasis', await ev(() => { const n = elNode[S.els.findIndex(e => /RED SUITCASE/.test(e.x))]; return n.querySelector('.fm-b').textContent === 'RED SUITCASE' && n.querySelector('.fm-i').textContent === 'last' && n.querySelector('.fm-u').textContent === 'CANCELLED' && getComputedStyle(n.querySelector('.fm-b')).fontWeight === '700'; }) || await ev(() => $('#page').innerHTML.slice(0, 2000)) === '');
ok('AS27: centered text is centered', await ev(() => getComputedStyle(elNode[S.els.findIndex(e => /BOARD GOES DARK/.test(e.x))]).textAlign === 'center')); ok('AS27: lyrics', (await types('ly')).length === 2);
const side = () => ev(() => { const i = S.els.findIndex(e => ddOf(e) === 2), a = S.els.findIndex(e => ddOf(e) === 1); let z = i; while (ddOf(S.els[z + 1]) === 2) z++; const R = n => elNode[n].getBoundingClientRect(); return { level: Math.abs(R(i).top - R(a).top) < 1.5, apart: R(i).left > R(a).left + 40 && R(i + 1).left >= R(a + 1).right - 2, clear: R(z + 1).top >= Math.max(R(z).bottom, R(i - 1).bottom) }; });
let sd = await side(); ok('AS27: dual dialogue side by side', sd.level && sd.apart && sd.clear, JSON.stringify(sd)); ok('AS27: the ^ is gone and both are cast', await ev(() => ['ANA', 'BEA'].every(n => sceneCast(SC[0]).some(x => x.name === n)))); await shot(p, 'p7-page-marks');
if (!phone) { const z = await ev(() => $('#zIn').disabled ? ['#zOut', '#zIn'] : ['#zIn', '#zOut']); await p.click(z[0]); await wait(p, 300); sd = await side(); ok('dual dialogue holds when zoomed', sd.level && sd.apart && sd.clear, JSON.stringify(sd)); await p.click(z[1]); }
await goView(p, 'report'); await wait(p, 300); await goView(p, 'script'); await wait(p, 300); sd = await side(); ok('dual dialogue holds after leaving and coming back', sd.level && sd.apart && sd.clear, JSON.stringify(sd));
await wait(p, 1200); await p.reload(); await wait(p, 1500); sd = await side(); ok('dual dialogue and emphasis hold after a refresh', sd.level && await ev(() => !!document.querySelector('#page .fm-b')), JSON.stringify(sd));
for (const x of ['pdf', 'fdx']) { await imp('dual.' + x); ok(`AS29 ${x}: two cues, two speeches`, await cast() === 'JUNE/MARA' && await ev(() => S.els.filter(e => ddOf(e) === 1 && e.t === 'd').map(e => e.x)[0] === 'I told you to call him before the weekend and you said you had.' && S.els.filter(e => ddOf(e) === 2 && e.t === 'd').map(e => e.x)[0] === 'I did call him. He never picks up.'), await cast()); sd = await side(); ok(`AS29 ${x}: side by side`, sd.level && sd.apart && sd.clear, JSON.stringify(sd)); }
await imp('shooting-script.pdf'); ok('AS28: A12, 12A and 112AA are the scene numbers', await ev(() => SC.map(s => s.num).join(' ')) === '11 A12 12 12A 112AA 113', await ev(() => SC.map(s => s.num).join(' '))); ok('AS28: every CONTINUED and MORE line is gone', await ev(() => !S.els.some(e => /CONTINUED|\(MORE\)/.test(e.x)))); ok('AS28: a split speech keeps one character', await cast() === 'LENA/OSCAR');
ok('AS28: text forms too', await ev(() => ['12 CONTINUED: 12', '12 CONTINUED: (2) 12', 'CONTINUED:', '(CONTINUED)', 'A12 CONTINUED: A12', '(MORE)', "(CONT'D)", '(CONT’D)', '12A (CONTINUED) 12A'].every(x => JUNK.test(x)) && !JUNK.test('12 MONKEYS')));
await imp('types.fdx'); ok('AS30: every paragraph type has its place', await ev(() => S.els.map(e => e.t).join(' ')) === 'act h a sh c d ly tr act h cl a act a', await ev(() => S.els.map(e => e.t).join(' '))); ok('AS30: script notes and summaries stay off the page', await ev(() => !S.els.some(e => /private note|loses the tape/.test(e.x)) && S.outl.some(o => /loses the tape/.test(o.x)))); ok('AS30: title, episode number and title', await ev(() => S.title === 'BLUE HOUR' && S.ep === '6' && S.epT === 'Tape')); ok('AS30: Cast List names are the scene\u2019s characters', await ev(() => sceneCast(SC[1]).map(x => x.name).join('/')) === 'RAE/GUS');
// a full-length Final Draft file against its PDF
await imp('long-road.pdf'); const P = await ev(() => SC.map(s => [S.els[s.i].pg, s.e8])); await imp('long-road.fdx'); const F = await ev(() => SC.map(s => [S.els[s.i].pg, s.e8])); const dif = P.filter((x, i) => x[1] !== F[i][1]).length;
ok('AS31: every scene starts on the page the file stores', P.every((x, i) => x[0] === F[i][0])); ok('AS31: the same total, no scene more than 1/8 apart', P.every((x, i) => Math.abs(x[1] - F[i][1]) <= 1) && P.reduce((a, x) => a + x[1], 0) === F.reduce((a, x) => a + x[1], 0), dif + ' scenes'); console.log('     eighths differ in', dif, 'of', P.length);

// ---------- every reader of line types: a tag, a highlight, sides, lined and annotated prints, drafts
await imp('harbor-line-101.fdx');
{ const pdfs = await ev(async () => { await ensureJsPDF(); const o = {}; const keys = SC.map(s => s.key); const w = {}; for (const [n, f] of [['sides', () => sidesPDF({ label: 'Day 1', keys: keys.slice(1, 3) })], ['lined', () => linedPDF({ layers: {}, keys: new Set(keys.slice(1, 3)) })]]) { try { const d = f(); o[n] = d.blob.size; } catch (e) { o[n] = String(e.stack || e); } } return o; }); ok('sides and lined script print with act lines', typeof pdfs.sides === 'number' && typeof pdfs.lined === 'number', JSON.stringify(pdfs)); }
ok('an act line is not crossed out beside a scene being shot', await ev(() => { const i = S.els.findIndex(e => e.x === 'ACT ONE'); const k = new Set([SC[2].key]); return selNear(i, q => elSc[q] >= 0 && k.has(SC[elSc[q]].key)) === true; }));
// a new draft skips the review step and carries the episode
await ev(() => openNewDraft()); await wait(p, 200); { const [fc] = await Promise.all([p.waitForEvent('filechooser'), p.click('#ndPick')]); await fc.setFiles(S7('harbor-line-101.fountain')); } await wait(p, 2200);
ok('U1: a new draft skips the review step', await ev(() => !$('#imGo') && !!$('#modalBox .dfSteps'))); await ev(() => { const s = $('#modalBox .dfSteps').lastElementChild; s.click(); }); await wait(p, 200); await p.click('#dfGo'); await wait(p, 1200); await ev(() => closeModal()); ok('the new draft keeps its acts and episode', await ev(() => S.ep === '101' && S.epT === 'Pilot' && !!S.prev && S.els.filter(e => e.t === 'act').length === 8));
await ev(() => openNewDraft()); await wait(p, 200); { const [fc] = await Promise.all([p.waitForEvent('filechooser'), p.click('#ndPick')]); await fc.setFiles('tmp7/script.docx'); } await wait(p, 300); ok('AS25: a new draft refuses it too, in its own dialog', await ev(() => !!$('#ndPick') && /\.docx/.test($('#impErr').innerText))); await ev(() => closeModal());
// the blank and the example
await startImport(); await p.click('#useSample'); await wait(p, 400); ok('Open The Example still opens it', await ev(() => S.id === 'sample'));
// a film that ends on THE END, and one line of capitals, read as before
ok('a film\u2019s THE END stays in its last scene', await ev(() => { const r = parseText('INT. A - DAY\n\nHe waits.\n\nSILENCE\n\nNothing.\n\nTHE END\n'); return !r.els.some(isOut) && !r.els.some(e => e.t === 'c'); }));
ok('a film with no dialogue gains no characters', await ev(() => { const L = []; for (let i = 0; i < 12; i++) L.push('INT. ROOM ' + i + ' - DAY', '', ['A WAVE BREAKS', 'THE LIGHT GOES', 'SILENCE', 'DARK'][i % 4] + (i > 3 ? ' ' + i : ''), '', 'She turns away from it.', ''); return !parseText(L.join('\n')).els.some(e => e.t === 'c'); }));
await b.close(); done();
