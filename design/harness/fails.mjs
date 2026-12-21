// Prompt 2: failure messages read plainly and carry their action; Hide on the example holds; Length refuses junk; Commenters see plain values.
import { browser, ctx, open, importText, wait, ok, done, shot, signUp } from './lib.mjs';
const b = await browser();
const toastTxt = p => p.evaluate(() => ($('#toast').classList.contains('show') ? $('#toast').innerText : ''));
{ const c = await ctx(b); const p = await open(c);
  // the example banner: one line, Keep As My Own and Hide; Hide holds after reload
  const ex = await p.evaluate(() => $('#exBar').innerText.replace(/\s+/g, ' ').trim());
  ok('example banner is one short line with two buttons', /^Example Script Keep As My Own Hide$/.test(ex), ex);
  await p.click('#exHide'); await wait(p, 200); ok('Hide hides it', await p.evaluate(() => $('#exBar').hidden));
  await p.click('#exHide').catch(() => { }); 
  await p.reload(); await p.waitForFunction(() => { try { return !!S && !!document.querySelector('#page .el'); } catch (e) { return false; } }); await wait(p, 600);
  if (await p.evaluate(() => !$('#welcome').hidden)) { await p.click('#welcome [data-wl="skip"]'); await wait(p, 300); }
  ok('Hide holds after reload', await p.evaluate(() => $('#exBar').hidden && localStorage.getItem('sdesk.exHide') === '1'));
  ok('Hide is an account setting', await p.evaluate(() => PREF_RX.test('sdesk.exHide')));
  // How It Works sections: open, close, open again, leave and come back, refresh
  await p.evaluate(() => menuAct('help')); await wait(p, 300);
  const keys = 'details[data-sec="help.keys"] > summary';
  await p.click(keys); await wait(p, 100); await p.click(keys); await wait(p, 100); await p.click(keys); await wait(p, 150);
  ok('help section toggles on each click', await p.evaluate(() => $('details[data-sec="help.keys"]').open));
  await p.evaluate(() => closeModal()); await p.evaluate(() => menuAct('help')); await wait(p, 200);
  ok('help section stays open after leaving and coming back', await p.evaluate(() => $('details[data-sec="help.keys"]').open));
  ok('help has one Eighths section and no letters for parts', await p.evaluate(() => { const t = $("#modalBox").textContent; return (t.match(/Eighths/g) || []).length === 1 && !/4A and 4B|More →|Ctrl|Alt\+|setup/i.test(t) && /14 pt 1/.test(t); }));
  await p.evaluate(() => closeModal());
  await importText(p, 'low-tide-motel.fountain', 'Low Tide Motel');
  await p.evaluate(() => { V.side = true; applyUI(); setCur(1, true); V.tab = 'scene'; renderSide(); }); await wait(p, 300);
  // Length: label, refuse junk with no toast, Use Measured with the measured value inside it
  ok('Length label', await p.evaluate(() => $('label[for="fLen"]').textContent === 'Length'));
  const before = await p.evaluate(() => $('#fLen').value);
  await p.fill('#fLen','abc'); await p.keyboard.press('Tab'); await wait(p, 300);
  ok('junk length refused, field keeps its value, no toast', (await p.evaluate(() => $('#fLen').value)) === before && !(await toastTxt(p)), await p.evaluate(() => $('#fLen').value));
  await p.fill('#fLen','2'); await p.keyboard.press('Tab'); await wait(p, 300);
  const um = await p.evaluate(() => { const b = $('[data-act="resetLen"]'); return b ? b.innerText : ''; });
  ok('typed length shows Use Measured with the measured value', /^Use Measured \d/.test(um), um);
  await p.click('[data-act="resetLen"]'); await wait(p, 300); ok('Use Measured goes back', await p.evaluate(() => !$('[data-act="resetLen"]') && $('#fLen').value === fmt8(SC[cur].meas)));
  await shot(p, 'scene-length');
  // Commenter: controls they can't use are hidden, values are plain text
  await p.evaluate(() => { document.body.classList.add('pjRc'); renderSide(); }); await wait(p, 200);
  const rc = await p.evaluate(() => { const vis = e => e && getComputedStyle(e).display !== 'none'; const f = $('#fSyn'); const s = getComputedStyle(f);
    return { btn: vis($('#panel [data-act="unhead"]')), op: s.opacity, border: s.borderTopColor, bg: s.backgroundColor }; });
  ok('Commenter: buttons hidden, fields plain and full strength', !rc.btn && rc.op === '1' && /0\)$|transparent/.test(rc.bg), JSON.stringify(rc));
  await shot(p, 'commenter'); await p.evaluate(() => { document.body.classList.remove('pjRc'); renderSide(); });
  // save refused: plain words and a Backup button that downloads
  await signUp(p, 'p2fail' + Date.now() + '@test.dev', 'Arsh Dhillon');
  await p.evaluate(() => { window.__saved = []; const sf = saveFile; saveFile = (n, d) => { __saved.push(n); }; COL.doc = () => ({ set: () => Promise.reject({ code: 'permission-denied' }), get: () => Promise.reject({ code: 'permission-denied' }), delete: () => Promise.reject({ code: 'permission-denied' }) }); scheduleSave(); });
  await wait(p, 2200);
  const t1 = await toastTxt(p); ok('save refused reads "Couldn’t Save To Your Account" with Backup', /Couldn’t Save To Your Account/.test(t1) && /Backup/.test(t1), t1);
  await shot(p, 'save-refused');
  await p.click('#toast button'); await wait(p, 300); ok('Backup downloads the script', await p.evaluate(() => __saved.some(n => /\.scriptdesk\.json$/.test(n))));
  // share refused
  await p.evaluate(() => { CFAccount.shareSave = () => Promise.reject({ code: 'permission-denied' }); closeModal(); openShare(); }); await wait(p, 1200);
  await p.evaluate(() => $('#shGo') && $('#shGo').click()); await wait(p, 800);
  const t2 = await toastTxt(p); ok('share refused reads "Couldn’t Create The Link"', /^Couldn’t Create The Link$/.test(t2.trim()), t2);
  // delete refused, from My Scripts
  await p.evaluate(() => { closeModal(); openLibrary(); }); await wait(p, 1500);
  const del = await p.$('.libRow [data-del]'); if (del) { await del.click(); await wait(p, 150); const tx = await del.innerText(); ok('Delete asks "Delete For Good?"', tx === 'Delete For Good?', tx); await del.click(); await wait(p, 1500); }
  const t3 = await toastTxt(p); ok('delete refused reads "Couldn’t Delete It"', /Couldn’t Delete It/.test(t3), t3);
  await c.close(); }
await b.close(); done();
