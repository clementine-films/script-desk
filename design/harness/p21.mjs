// Script Import Fixes (Dec 27): what a word is, read from its sentence (IM7); an intercut's halves (IM5); dashes in headings (IM3); CAMERA (IM6). Made-up words throughout.
import { browser, ctx, open, ok, done, wait } from './lib.mjs';
const b = await browser(), c = await ctx(b), p = await open(c); const ev = (f, a) => p.evaluate(f, a);
const imp = async (t, fmt) => { await ev(([t, fmt]) => { const r = parseText(t, fmt); makeScript(r, 'Made Up', false, fmt); }, [t, fmt || 'film']); await wait(p, 600); };
const all = () => ev(() => { SUGC = null; sugBuild(); return SC.flatMap((s, k) => sugScene(k).tags.map(o => s.num + ' ' + o.cat + ' ' + o.text)); });
// ---- 1. one sentence at a time
const S1 = [
  ['She slams the phone down and reaches for her coffee.', 'props phone, props coffee'], ['Ines tosses his car keys to the valet.', 'props car keys'], ['The KIDS chase a DOG across the yard.', 'extras KIDS, animals DOG'],
  ['He gives her a look. She takes a seat.', ''], ['She takes the stairs two at a time.', ''], ['He throws a punch. She ducks.', ''], ['She breaks the silence.', ''], ['He holds a finger to his lips.', ''], ['She drops the act and leaves.', ''],
  ['A POLICE SIREN wails.', 'sound POLICE SIREN'], ['SMOKE pours from under the door.', 'sfx SMOKE'], ['A FIRE ALARM goes off.', 'sound FIRE ALARM'], ['A GUNSHOT.', 'sound GUNSHOT'], ['The stove is on FIRE.', 'setdress stove, sfx FIRE'], ['Something in there RATTLES.', 'sound RATTLES'],
  ['Someone TACKLES Ines.', ''], ['The WAITERS bow.', 'extras WAITERS'], ['VIKTOR, silent, enormous, blocks the exit.', 'dayplayers VIKTOR'], ['A sign reads NO SWIMMING.', ''], ['She plays a song: "HARBOR LIGHTS" BY THE LOW TIDES.', 'sound HARBOR LIGHTS'],
  ['-- INT. LIBRARY - EVENING: Ines reads a map.', 'props map'], ['She hums. A DOCUMENTARY on herons plays.', ''], ['She carries a carved WOODEN HERON.', 'props WOODEN HERON'], ['"BOATHOUSE" is on the TOOLBOX in red paint.', 'props TOOLBOX'],
  ['Ines hands her a parking ticket.', 'props parking ticket'], ['Her satchel is still on.', 'props satchel'], ['She walks out, letter in hand.', 'props letter'], ['He beats the flames with a towel.', 'props towel'], ['She has a bowl of cherries.', 'props bowl of cherries'],
  ['A few logs of firewood by the wall.', 'setdress firewood'], ['She puts on red gloves.', 'wardrobe red gloves'], ['No bags under her eyes.', ''], ['The door opens. A window. A wall.', ''], ['Round wooden tables line the room.', 'setdress wooden tables'],
  ['INTERCUT - PHONE CALL', ''], ['SUPER: ONE YEAR LATER', ''],
  ['TACKLES CAMERA', ''], ['Something TACKLES CAMERA.', ''], ['Ines looks at CAMERA. CAMERA FALLS.', ''], ['HANDHELD CAMERA', ''], ['She shoves the CAMERA away.', ''], ['A SECURITY CAMERA blinks.', 'props SECURITY CAMERA']];
const R = await ev(L => { const C = Spot.ctx([], new Set(['INES'])); return L.map(([x]) => Spot.read(x, C).map(g => g.cat + ' ' + g.text).join(', ')); }, S1);
S1.forEach(([x, w], i) => ok(x, R[i] === w, `${R[i]} / ${w}`));
// ---- 2. a whole script
const T = `INT. BOAT SHED - DAY

INES sits on the green couch beside a workbench. A lantern hangs over the duffel bags. Her bag is at her feet. Her brother pulls a wool coat out of a crate and drops it.

INES
Put it back.

TOMAS
(throwing an oar)
Catch.

She lifts a compass off the workbench. She drops her bag.

INT. KITCHEN--NIGHT

Ines opens a letter. She reads it. Tomas wears a yellow raincoat. The compass is on the shelf.

TOMAS
Well?

INT. BOAT SHED—DAY

Ines lights the lantern. She pulls the raincoat off a nail. She drops onto the couch. A BUCKET tips over.

INES
Nothing.

EXT. PIER - DUSK

Tomas kicks the BUCKET. He drops a letter in the water. The BUCKET sinks.

TOMAS
Gone.
`;
await imp(T); let a = await all(); const has = x => a.includes(x);
ok('IM3: a double and a long dash read as the set and the time', await ev(() => SC.map(s => s.set + '|' + s.tod).join()) === 'BOAT SHED|DAY,KITCHEN|NIGHT,BOAT SHED|DAY,PIER|DUSK', await ev(() => SC.map(s => s.set + '|' + s.tod).join()));
ok('in parentheses under a name', has('1 props oar'), a.join()); ok('duffel bags nobody touches are Set Dressing, though another bag is handled', has('1 setdress duffel bags') && has('1 props bag'), a.join()); ok('handled in 3, so a prop in 1 too', has('1 props lantern') && has('3 props lantern')); ok('clothing nobody wears is a prop', has('1 props wool coat')); ok('clothing someone wears is Wardrobe, taken off a nail too', has('2 wardrobe yellow raincoat') && has('3 wardrobe raincoat'));
ok('the couch is offered once for its set', a.filter(x => /couch/.test(x)).join() === '1 setdress green couch', a.join());
const item = x => ev(x => { const o = rvAll().find(o => o.o && o.x === x); return o ? { id: o.id, sub: o.sub, cat: o.cat } : null; }, x), act = async (x, sel, cat) => { await ev(([x, sel, cat]) => { const o = rvAll().find(o => o.o && o.x === x); rvShow(o.gk, o.id); if (cat) { const q = rvEl(o.id).querySelector('[data-rvcat]'); q.value = cat; q.dispatchEvent(new Event('change', { bubbles: true })); } rvEl(o.id).querySelector(sel).click(); }, [x, sel, cat]); await wait(p, 350); };
ok('Review says which scenes', (await item('green couch')).sub === 'Scenes 1, 3', JSON.stringify(await item('green couch')));
const couch = () => ev(() => SC.filter(s => sceneEls(s, 'setdress').some(o => /couch/i.test(o.name))).map(s => s.num).join());
for (let i = 0; i < 2; i++) { await act('green couch', '[data-rvy]'); ok('accepted once, on both scenes, one name ' + i, await couch() === '1,3' && await ev(() => allEls().setdress.size) === 1, await couch()); if (!i) { await ev(() => document.activeElement.blur()); await p.keyboard.press('Meta+z'); await wait(p, 300); ok('one ⌘Z takes both off', await couch() === '' && !!await item('green couch')); } }
// answers hold through the script
const n = async w => (await all()).filter(x => x.endsWith(' ' + w)).length; ok('BUCKET waits in 3 and 4', await n('BUCKET') === 2, await n('BUCKET')); await act('BUCKET', '[data-rvn]'); ok('turned down once, turned down everywhere', await n('BUCKET') === 0); await ev(() => document.activeElement.blur()); await p.keyboard.press('Meta+z'); await wait(p, 300); ok('⌘Z brings it back', await n('BUCKET') === 2);
await act('BUCKET', '[data-rvy]', 'setdress'); a = await all(); ok('moved once, moved everywhere', a.filter(x => /BUCKET/.test(x)).every(x => / setdress /.test(x)) && a.some(x => /^4 setdress BUCKET/.test(x)), a.join());
await act('letter', '[data-rvn]'); a = await all(); ok('a word in small letters too', !a.some(x => /letter/.test(x)), a.join()); const k0 = (await all()).join(); await ev(() => doSave()); await wait(p, 600); await p.reload(); await p.waitForFunction(() => typeof S !== 'undefined' && S && S.title === 'Made Up', null, { timeout: 20000 }); await wait(p, 800); ok('a refresh keeps every answer', (await all()).join() === k0);
ok('no word is dashed twice', await ev(() => [...document.querySelectorAll('#page .sug')].every(x => !x.querySelector('.sug')) && document.querySelectorAll('#page .sug').length > 3));
// ---- 3. an intercut called under the second heading
const IC = `INT. LIGHT ROOM - NIGHT

Ines wakes. Her phone RINGS.

INES
Hello?

INT. BAKERY - NIGHT

RUTH, 50s, rolls dough at the counter, the phone on speaker.

INTERCUT - PHONE CALL

RUTH
You never call.

Ines sits up.

INES
You never sleep.

Ruth dusts a cake pan.

RUTH
Who sleeps?

INES
(rubbing her eyes)
Me. I did.

Ruth hangs up.
`;
for (const f of ['film', 'tv']) { await imp(IC, f); const g = await ev(() => SC.map(s => ({ n: s.num, set: s.set, cast: sceneEls(s, 'cast').map(o => o.name).sort().join(), e8: s.e8, x: s.L.map(i => S.els[i].x).join('/') })));
  ok(f + ': IM5: a part per set', g.length === 3 && g[1].set === 'BAKERY' && g[2].set === 'LIGHT ROOM', JSON.stringify(g)); ok(f + ': each voice in her own set', g[1].cast === 'RUTH' && g[2].cast === 'INES', g[1].cast + ' / ' + g[2].cast);
  ok(f + ': each one’s lines and action with her', /You never call/.test(g[1].x) && /Ruth hangs up/.test(g[1].x) && /You never sleep/.test(g[2].x) && /Ines sits up/.test(g[2].x) && !/Ruth|call/.test(g[2].x), JSON.stringify(g)); ok(f + ': each set has its share', g[1].e8 >= 1 && g[2].e8 >= 1); ok(f + ': PHONE CALL is never offered', !(await all()).some(x => /PHONE CALL/.test(x))); }
// ---- 4. plays: the same reader, and nothing the old filter kept out
await imp('ACT ONE\n\nSCENE 1\n\n(A kitchen. NELL dusts the shelf, then slides a tin box under the table. LIGHTS SHIFT. She LAUGHS. The CLOCK STOPS.)\n\nNELL.\nNobody saw.\n\n(OWEN enters with a cane.)\n\nOWEN.\n(removing his hat)\nI did.\n\n(BUZZER. A TEAPOT falls.)\n\nNELL.\nGo.\n\nOWEN.\nGone.\n\n(BLACKOUT.)\n', 'stage');
a = await all(); ok('a play: its props, its costume, its sound', a.map(x => x.replace(/^\S+ /, '')).sort().join() === ['props cane', 'props TEAPOT', 'props tin box', 'sound BUZZER', 'wardrobe hat'].sort().join(), a.join());
await b.close(); done();
