// Stage Play 6: what a play's directions put in capitals, and a scene that starts when furniture is brought on in a long sentence. A film is as it was
import { browser, ctx, open, ok, done } from './lib.mjs'; import { load } from './mklib.mjs';
const b = await browser(), c = await ctx(b), p = await open(c); const L = () => p.evaluate(() => { SUGC = null; return SC.flatMap((s, k) => sugScene(k).tags.map(t => t.cat + ' ' + t.text)).sort().join(' | '); });
await load(p, 'greenhouse.txt', 'stage'); const g = await L(); ok('things are offered as props, sounds as Sound, nothing else', g === ['props LANTERN', 'props RAKE', 'props WATERING CAN', 'props jar', 'props parcel', 'sound BAM', 'sound BUZZER', 'sound SCHOOL BELL'].sort().join(' | '), g);
await p.evaluate(() => { V.tab = 'review'; renderSide(); }); ok('Review says the same', await p.evaluate(() => { const t = $('#panel').textContent; return /LANTERN/i.test(t) && !/APPLAUD|LAUGH|TRIPS|PURPLE/.test(t); }));
await load(p, 'greenhouse-plain.txt', 'stage'); const r = await p.evaluate(() => playBreaks().map(o => [S.els[o.to].x.slice(0, 14), o.sure])); ok('the furniture brought on is offered as a break, not made', JSON.stringify(r) === '[["(As Nell speak",0]]', JSON.stringify(r)); ok('in Review as New Scene', await p.evaluate(() => rvAll().some(x => x.g === 'brk')));
await b.close(); done();
