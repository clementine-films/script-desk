// Synopses (Dec 27): Import Synopses, the pair in Review, No Match, and the action rules. Made-up words throughout. Mouse first, then keys.
import fs from 'fs'; import { browser, ctx, open, ok, done, wait, shot, W, signUp, goView } from './lib.mjs';
const b = await browser(), PH = W <= 640, NAR = W < 980, c = await ctx(b, PH ? { touch: true, mobile: true } : {}), p = await open(c), ev = (f, a) => p.evaluate(f, a); const out = [], errs = [];
p.on('request', r => { if (!/127\.0\.0\.1|localhost|^data:|^blob:|fonts\.g/.test(r.url())) out.push(r.url()); }); p.on('pageerror', e => errs.push(e.message));
// ---- 1. the rules, one line at a time. A wrong name is a failed build
const A = [['Ines tackles Tomas.', 'Ines tackles Tomas.'], ['Ines watches. She tackles Tomas.', 'Ines tackles Tomas.'], ['Ines and Tomas wait. She tackles him.', ''], ['Ines sits with Vera. She tackles Tomas.', ''], ['Someone runs in. She tackles Tomas.', ''], ['She tackles Tomas.', ''],
  ['Ines spots someone. She tackles the person.', ''], ['Ines almost tackles Tomas.', ''], ['Ines tries to tackle Tomas.', ''], ["Ines doesn't tackle Tomas.", ''], ['Vera watches as Tomas stands and hands Ines the bag.', ''], ['Tomas stands and hands Ines the bag.', 'Tomas hands Ines the bag.'],
  ['Tomas throws a party.', ''], ['Tomas throws Ines a look.', ''], ['Tomas throws his arm over Ines.', ''], ['Tomas throws a bottle at Ines.', 'Tomas throws a bottle at Ines.'], ['Tomas throws a bottle at her.', ''], ['Tomas throws on a jacket.', ''], ["Tomas's hands shake.", ''], ['Tomas hands her the map.', ''],
  ['Ines waits. Tomas hands her the map.', 'Tomas hands Ines the map.'], ['Vera and Ines wait. Tomas hands her the map.', ''], ['The kitchen is on fire.', 'The kitchen is on fire.'], ['Ines is on fire tonight.', ''], ['The crowd explodes.', ''], ['The room explodes in laughter.', ''], ['The stage is on fire with energy.', ''],
  ['The car explodes.', 'The car explodes.'], ["Tomas's car explodes.", ''], ['A lamp flies across the room.', 'A lamp flies across the room.'], ['A pigeon flies out of the window.', ''], ['The window shatters.', 'The window shatters.'], ['Her heart shatters.', ''], ['Ines, drunk, shoves Tomas into the wall.', 'Ines shoves Tomas into the wall.'],
  ['Ines, with Tomas behind her, shoves Vera.', ''], ['Ines slaps Tomas on the back.', ''], ['Ines shoots Tomas a look.', ''], ['Ines hits the lights.', ''], ['Ines punches the elevator button.', ''], ['Ines gives Tomas a hug.', ''], ['Ines gives Tomas the keys.', 'Ines gives Tomas the keys.'], ['Ines dreams that Tomas tackles Vera.', ''],
  ['Suddenly, Ines punches Tomas in the face.', 'Ines punches Tomas in the face.'], ['Ines turns. Tomas turns. He punches Vera.', ''], ['Behind Ines, Tomas punches Vera.', ''], ['A STRANGER punches Tomas.', 'A stranger punches Tomas.'], ['Ines passes Tomas on the stairs.', ''], ['Ines hands the ring to Tomas.', 'Ines hands the ring to Tomas.'],
  ['Ines hands it to Tomas.', ''], ['Ines kicks Tomas out.', ''], ['Ines kicks her shoes off.', ''], ['Ines sits and Tomas throws a plate.', ''], ['Ines tosses the letter into the fire.', 'Ines tosses the letter into the fire.'], ['Ines throws her head back.', ''], ['Ines throws herself on the bed.', ''], ['Ines strikes Tomas as odd.', ''],
  ['On TV, Ines tackles Tomas.', ''], ['On screen, a car explodes.', ''], ['A photograph: Ines punches Tomas.', ''], ['Ines remembers: Tomas shoves Vera.', ''], ['Something tackles CAMERA.', 'Something tackles CAMERA.'], ['Ines sits. Ines stands. Ines looks at the door.', ''], ['A dark room. A bed. A lamp.', '']];
const R = await ev(A => { const out = []; for (const [x] of A) { makeScript(parseText('INT. HALL - DAY\n\nInes. Tomas. Vera.\n\nINES\nHi.\n\nTOMAS\nHi.\n\nVERA\nHi.\n\nINT. SHED - DAY\n\n' + x), 'Made Up'); const r = synAct(SC[1]); out.push(r ? r.x : ''); } return out; }, A);
A.forEach(([x, w], i) => ok((w ? 'offers: ' : 'nothing: ') + x, R[i] === w, `${R[i]} / ${w}`));
const imp = async (t, fmt) => { await ev(([t, fmt]) => makeScript(parseText(t, fmt), 'Made Up', false, fmt), [t, fmt || 'film']); await wait(p, 500); };
await imp(`INT. HALL - DAY

INES and TOMAS argue.

INES
(throwing a shoe)
Out!

INT. OFFICE - DAY

Ines sits. She hands Tomas the report.

TOMAS
You wrote all of this in one night, and nobody asked you to, and I will never understand why you do it.

INES
Neither will I, if I am honest with you, and I would rather not be asked again.

INT. PORCH - DAY

Ines answers.

INES
Yes?

VERA (V.O.)
It's me.

Tomas hands her the map.

MONTAGE - SPRING

-- INT. SHED - DAY: Ines tackles Tomas.
-- INT. BARN - NIGHT: Tomas tackles Ines.

END OF MONTAGE

INT. GARAGE - DAY

TOMAS
Go.
`);
const rule = () => ev(() => SC.map(s => (synAct(s) || {}).x || ''));
let r = await rule(); ok('in parentheses, whoever speaks the line', r[0] === 'Ines throws a shoe.', r.join('|')); ok('handed over, in a scene that is mostly talk: nothing', r[1] === '', r[1]); ok('a voice on the phone isn’t “her”', r[2] === '', r[2]); ok('a montage with several beats: nothing', r[3] === '', r[3]); ok('no action: nothing, never “speaks”', r[4] === '', r[4]);
ok('the automatic synopsis is gone', await ev(() => typeof synSug === 'undefined'));
// ---- 2. import, in every format
const S0 = f => fs.readFileSync(new URL('./samples/' + f, import.meta.url), 'utf8');
await signUp(p, `p22-${W}-${Date.now()}@t.co`, 'Arsh Dhillon');
const wide = async () => { if (NAR) { await ev(() => { V.side = false; V.nav = false; applyUI(); }); } };
const dlg = async t => { await wide(); await p.click('#bScript'); await wait(p, 150); await p.click('#scriptMenu [data-m="syns"]'); await wait(p, 200); if (t != null) await p.fill('#synIn', t); };
const row = async (num, sel) => { await ev(n => { const x = rvAll().find(x => x.syn && SC[x.k].num === n); V.rvOpen[x.gk] = true; renderSide(); panIn(rvEl(x.id)); }, num); await wait(p, 100); const h = await p.evaluateHandle(([n, sel]) => rvEl(rvAll().find(x => x.syn && SC[x.k].num === n).id).querySelector(sel), [num, sel]); await h.asElement().click(); await wait(p, 260); };
const syn = n => ev(n => (SC.find(s => s.num === n) || {}).syn, n), wait1 = n => ev(n => { const x = rvAll().find(x => x.syn && SC[x.k].num === n); return x ? [x.x, x.cur || ''] : null; }, n), miss = () => ev(() => rvAll().filter(x => x.nm).map(x => x.x)), key = k => p.keyboard.press(k).then(() => wait(p, 260));
for (const [f, fmt, n1, n2, n3, extra] of [['low-tide-motel-num.fountain', 'film', '1', '4 pt 1', '4 pt 2', '4'], ['harbor-line-101.fountain', 'tv', '1', '2', '3', null], ['lighthouse-keepers.txt', 'stage', 'I.1', 'I.2', 'II.1', null]]) {
  const T = fmt + ': '; await imp(S0(f), fmt); await goView(p, 'script'); const none = await ev(() => rvAll().filter(x => x.g === 'syn').length); ok(T + 'nearly nothing is offered by itself', none <= 1, none);
  await ev(n => { pushUndo(); const s = SC.find(s => s.num === n); scState(s).syn = 'Mine, typed before.'; renderAll(true); scheduleSave(); }, n1); await wait(p, 200);
  await dlg(); ok(T + 'Import waits for words', await p.isDisabled('#synGo')); await p.keyboard.press('Escape'); await wait(p, 200); ok(T + 'Escape closes it', await ev(() => !$('#modal').classList.contains('open')));
  const list = extra ? [`${n1}. The new one.`, `${extra}. Both halves of the call.`, 'Scene 7: Seven.', '99. Nobody has this.', 'No number at all.'] : fmt === 'stage' ? ['Act One, Scene 1: The new one.', '1.2 - Two happens.', 'II.1. Three happens.', '99. Nobody has this.', 'No number at all.'] : [`${n1}. The new one.`, `| ${n2} | Two happens. |`, `${n3}\tThree happens.`, '99. Nobody has this.', 'No number at all.'];
  await dlg(list.join('\n')); if (fmt === 'film') await shot(p, 'p22-import'); await p.click('#synGo'); await wait(p, 500); if (fmt === 'film') await shot(p, 'p22-review');
  ok(T + 'Review opens on Synopses', await ev(() => V.tab === 'review' && V.side && V.rvF === 'syn')); ok(T + 'the scene’s own stays, both are shown', await syn(n1) === 'Mine, typed before.' && (await wait1(n1)).join('|') === 'The new one.|Mine, typed before.', JSON.stringify(await wait1(n1)));
  ok(T + 'a blank scene has one waiting', (await wait1(n2))[1] === '' && await syn(n2) === ''); if (extra) ok(T + 'one line for a scene in parts goes to every part', (await wait1(n2))[0] === 'Both halves of the call.' && (await wait1(n3))[0] === 'Both halves of the call.'); else ok(T + 'matched by number', (await wait1(n2))[0] === 'Two happens.' && (await wait1(n3))[0] === 'Three happens.');
  ok(T + 'lines that match nothing are shown, whole', (await miss()).join('|') === '99. Nobody has this.|No number at all.', (await miss()).join('|'));
  ok(T + 'nothing goes to The Grove or Shot Plot until it is accepted', fmt === 'stage' || await ev(() => { const j = JSON.stringify(linkData('all', true)); return !/The new one|happens|Both halves|Nobody has/.test(j) && /Mine, typed before/.test(j); }));
  await key('Meta+z'); ok(T + 'one ⌘Z takes the whole import back', await ev(() => !rvAll().some(x => x.syn && !x.at || x.nm))); await key('Shift+Meta+z'); ok(T + '⇧⌘Z brings it back', (await miss()).length === 2 && !!await wait1(n1));
  // refresh, with everything still waiting
  await ev(() => doSave()); await wait(p, 900); await p.reload(); await p.waitForFunction(() => typeof S !== 'undefined' && S && S.title === 'Made Up' && ACCT_UID, null, { timeout: 20000 }); await wait(p, 1500); ok(T + 'a refresh keeps what waits', (await miss()).length === 2 && (await wait1(n1)).join('|') === 'The new one.|Mine, typed before.');
  await wide(); await ev(() => { V.side = true; V.tab = 'review'; applyUI(); rvEnter(); V.rvF = 'syn'; renderSide(); }); await wait(p, 250);
  const nb = await ev(() => rvAll().filter(x => x.syn && !x.cur).length); ok(T + 'Accept All counts only the blank scenes', await ev(() => ($('#panel [data-rvsyn]') || { textContent: '' }).textContent) === (nb > 1 ? `Accept All ${nb} Synopses` : ''));
  // dismiss keeps mine
  await row(n1, '[data-rvn]'); ok(T + '× keeps mine', await syn(n1) === 'Mine, typed before.' && !await wait1(n1)); await key('Meta+z'); ok(T + 'undone', !!await wait1(n1));
  await row(n1, '[data-rvy]'); ok(T + '✓ takes the new one', await syn(n1) === 'The new one.' && !await wait1(n1)); await key('Meta+z'); ok(T + '⌘Z gives mine back', await syn(n1) === 'Mine, typed before.' && !!await wait1(n1));
  // change first
  await row(n2, '[data-rvt]'); await p.click('#panel [data-rvsx]'); await p.keyboard.press('Meta+a').catch(() => { }); await p.fill('#panel [data-rvsx]', ''); await p.type('#panel [data-rvsx]', 'Changed by hand', { delay: 25 }); await wait(p, 250); ok(T + 'typing isn’t cut short, and the row follows', await ev(() => document.activeElement.value === 'Changed by hand' && $('#panel .rvR.on [data-sx]').textContent === 'Changed by hand')); if (fmt === 'film') await shot(p, 'p22-change');
  await row(n2, '[data-rvy]'); ok(T + 'the changed words are the ones accepted', await syn(n2) === 'Changed by hand', await syn(n2));
  // no match: choose its scene
  await ev(() => { V.rvF = 'syn'; V.rvOpen._ = true; renderSide(); $('#panel').scrollTop = 0; }); await wait(p, 150); const to = await ev(() => SC.find(s => !s.syn && !(S.sc[s.key] || {}).synIn)) || null; const tk = to ? to.key : await ev(n => SC.find(s => s.num === n).key, n3), tn = to ? to.num : n3;
  await p.selectOption('#panel [data-rvnm]', tk); await wait(p, 300); ok(T + 'a scene chosen: it waits there, without its number', (await wait1(tn))[0] === 'Nobody has this.' && (await miss()).filter(x => /^99/.test(x)).length === 0, JSON.stringify([await wait1(tn), await miss()])); if (!to) ok(T + 'the one it replaced isn’t lost', (await miss()).some(x => /happens/.test(x)), (await miss()).join('|'));
  await ev(() => { V.rvF = 'syn'; renderSide(); }); while ((await miss()).length) { const k = (await miss()).length; await ev(() => { V.rvOpen._ = true; renderSide(); const n = $('#panel .rvNm').closest('.rvR'); n.querySelector('[data-rvn]').click(); }); await wait(p, 250); if ((await miss()).length === k) break; } ok(T + '× drops a line, one at a time', !(await miss()).length);
  if (await ev(() => rvAll().filter(x => x.syn && !x.cur).length) > 1) { await ev(() => { V.rvF = 'syn'; renderSide(); }); await p.click('#panel [data-rvsyn]'); await wait(p, 300); ok(T + 'Accept All fills the blanks and leaves the pair', await syn(n1) === 'Mine, typed before.' && !!await wait1(n1) && !await ev(() => rvAll().some(x => x.syn && !x.cur))); }
  // the same list again
  await dlg(`${n2}. Changed by hand`); await p.click('#synGo'); await wait(p, 300); ok(T + 'the same words again: nothing new', !await wait1(n2) && await ev(() => $('#toast').textContent === 'No New Synopses'));
  // with keys only
  await dlg(`${n2}. By the keys.`); await p.focus('#synIn'); await key('Meta+Enter'); ok(T + '⌘Return imports', (await wait1(n2) || [])[0] === 'By the keys.');
  // a second import takes the place of the one waiting
  await dlg(`${n2}. Third try.`); await p.click('#synGo'); await wait(p, 300); ok(T + 'a newer list replaces the one waiting', (await wait1(n2))[0] === 'Third try.');
  // a new draft: what waits goes with its scene, and one whose scene is cut isn't lost
  await dlg(`${n3}. Waiting for a scene that goes.`); await p.click('#synGo'); await wait(p, 300); const cut = await ev(n => { const s = SC.find(s => s.num === n); return { a: s.i, b: s.end }; }, n3); if (fmt !== 'film') { await ev(({ a, b }) => { const res = { els: S.els.filter((e, i) => i < a || i > b).map(e => Object.assign({}, e)), pages: 3, R: S.R }; const N = buildDraft(res, 'Draft 2'); ['_km', '_cut', '_A', '_B', '_ma', '_mb', '_suLost', '_tagLost'].forEach(k => delete N[k]); setScript(N, false); }, cut); await wait(p, 500);
    ok(T + 'new draft: accepted and waiting both come along', await syn(n1) === 'Mine, typed before.' && (await wait1(n1))[0] === 'The new one.' && (await wait1(n2))[0] === 'Third try.'); ok(T + 'one waiting for a scene that was cut is under No Match', (await miss()).join() === `${n3}. Waiting for a scene that goes.`, (await miss()).join()); }
}
// ---- 3. a rule in Review
await imp('INT. KITCHEN - DAY\n\nInes cooks. The curtains catch fire. She runs.\n\nINES\nHelp!\n\nINT. HALL - DAY\n\nInes waits.\n\nINES\nWell?\n'); await wide(); await ev(() => rvShow(rvGk(0))); await wait(p, 250);
ok('the rule waits in Review, and shows its line', (await wait1('1'))[0] === 'The curtains catch fire.'); await row('1', '[data-rvt]'); ok('with the sentence it came from', await ev(() => $('#panel .rvD .rvQ mark').textContent === 'The curtains catch fire.')); await shot(p, 'p22-rule');
await row('1', '[data-rvn]'); ok('dismissed, it stays away', !await wait1('1')); await key('Meta+z'); ok('undone', !!await wait1('1')); await dlg('1. Dinner burns.'); await p.click('#synGo'); await wait(p, 300); ok('an imported one takes its place', (await wait1('1'))[0] === 'Dinner burns.'); await row('1', '[data-rvn]'); ok('× on it doesn’t bring the rule’s up instead', !await wait1('1'));
await ev(() => { scState(SC[1]).syn = 'Ines waits in the hall for the longest minute of her whole life so far.'; renderAll(true); }); ok('the scene list ends a long synopsis at a word', await ev(() => $('#sceneList').textContent.includes('Ines waits in the hall for the longest minute of her whole…')));
await imp(''); await ev(() => menuAct('syns')); await wait(p, 200); ok('a script with no scenes: no box', await ev(() => !$('#modal').classList.contains('open')));
await ev(() => { cmdOpen && cmdOpen(); }).catch(() => { }); ok('nothing leaves the browser', !out.length, out.slice(0, 3).join()); ok('no page errors', !errs.length, errs.join());
done();
