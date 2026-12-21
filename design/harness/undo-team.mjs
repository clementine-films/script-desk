// Prompt 1 · Undo is each person's own (O24, SV6): two signed-in teammates on one script.
import { browser, ctx, open, importText, wait, ok, done, signUp } from './lib.mjs';
const b = await browser();
const A = await open(await ctx(b, { w: 1440, h: 900 })); const B = await open(await ctx(b, { w: 1280, h: 800 }));
const eA = (f, a) => A.evaluate(f, a), eB = (f, a) => B.evaluate(f, a);
await signUp(A, `own${Date.now()}@test.dev`, 'Arsh Dhillon'); await signUp(B, `ed${Date.now()}@test.dev`, 'Max Reyes');
await importText(A, 'low-tide-motel.fountain', 'Low Tide Motel'); await wait(A, 1500);
const pid = await eA(async () => { await pjCreate(); return PJ.id; });
ok('a team project was made', !!pid);
const uidB = await eB(() => ACCT_UID); const emB = await eB(() => CFAccount.user().email);
// add Max as an Editor directly in the emulator (the invite e-mail step isn't what's tested here)
const url = `http://127.0.0.1:8080/v1/projects/clementine-films/databases/(default)/documents/projects/${pid}`;
const cur = await (await fetch(url, { headers: { Authorization: 'Bearer owner' } })).json();
const f = cur.fields; f.memberIds.arrayValue.values.push({ stringValue: uidB });
f.members.mapValue.fields[uidB] = { mapValue: { fields: { sd: { stringValue: 'e' }, sp: { stringValue: 'e' }, name: { stringValue: 'Max Reyes' }, email: { stringValue: emB }, sens: { mapValue: { fields: { rep: { stringValue: 'e' }, min: { stringValue: 'e' }, con: { stringValue: 'e' } } } } } } };
const r = await fetch(url + '?updateMask.fieldPaths=memberIds&updateMask.fieldPaths=members', { method: 'PATCH', headers: { Authorization: 'Bearer owner', 'Content-Type': 'application/json' }, body: JSON.stringify({ fields: { memberIds: f.memberIds, members: f.members } }) });
ok('Max joined as Editor', r.ok);
const opened = await eB(async pid => await pjOpen(pid), pid); await wait(B, 2500);
ok('Max opened the project', opened && await eB(() => inPJ() && SC.length > 5));
// Arsh: two changes of his own (synopsis on scene 2, a tag on scene 3)
await eA(() => { pushUndo(); scState(SC[1]).syn = 'Arsh synopsis'; renderAll(true); scheduleSave(); }); await wait(A, 300);
await eA(() => { pushUndo(); scState(SC[2]).syn = 'Arsh second'; renderAll(true); scheduleSave(); }); await wait(A, 4000);
ok('Max sees Arsh’s changes', await eB(() => (S.sc[SC[1].key] || {}).syn === 'Arsh synopsis' && (S.sc[SC[2].key] || {}).syn === 'Arsh second'));
// Max changes scene 5 (not touched by Arsh)
await eB(() => { pushUndo(); scState(SC[4]).syn = 'Max synopsis'; renderAll(true); scheduleSave(); }); await wait(B, 4500);
ok('Arsh sees Max’s change', await eA(() => (S.sc[SC[4].key] || {}).syn === 'Max synopsis'));
ok('SV6: Max’s change left Arsh’s Undo history alone', await eA(() => { uCommit(); return undoStack.length >= 2 && !$('#bUndo').disabled; }));
// Arsh undoes: his own last change goes, Max's stays
await A.keyboard.press('Meta+z'); await wait(A, 600);
ok('O24: ⌘Z undoes Arsh’s own last change', await eA(() => !(S.sc[SC[2].key] || {}).syn && (S.sc[SC[1].key] || {}).syn === 'Arsh synopsis'));
ok('O24: ⌘Z never undoes a teammate’s change', await eA(() => (S.sc[SC[4].key] || {}).syn === 'Max synopsis'));
await wait(A, 4500); ok('the Undo reached Max too, and his change is intact', await eB(() => !(S.sc[SC[2].key] || {}).syn && (S.sc[SC[4].key] || {}).syn === 'Max synopsis'));
// conflict: Max edits the synopsis Arsh wrote; Arsh's Undo of it is skipped, never applied over Max's work
await eB(() => { pushUndo(); scState(SC[1]).syn = 'Max rewrote it'; renderAll(true); scheduleSave(); }); await wait(B, 4500);
ok('Arsh sees Max’s rewrite', await eA(() => (S.sc[SC[1].key] || {}).syn === 'Max rewrote it'));
await A.keyboard.press('Meta+z'); await wait(A, 600);
ok('SV6: an Undo step a teammate’s later change made impossible is skipped', await eA(() => (S.sc[SC[1].key] || {}).syn === 'Max rewrote it'));
// Redo of Arsh's undone step still works
await eA(() => { redoStack.length; }); await A.keyboard.press('Meta+Shift+z'); await wait(A, 600);
ok('Redo brings back Arsh’s own step', await eA(() => (S.sc[SC[2].key] || {}).syn === 'Arsh second'));
// Max's own Undo works on his side
await B.keyboard.press('Meta+z'); await wait(B, 600);
ok('O24: Max’s ⌘Z undoes Max’s own last change', await eB(() => (S.sc[SC[1].key] || {}).syn === 'Arsh synopsis'));
await b.close(); done();
