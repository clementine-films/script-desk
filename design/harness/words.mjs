// Prompt 2 audit: Title Case, helper sentences, gray or faded text, in light and dark, on every panel, dialog, menu and export.
import { browser, ctx, open, importText, wait, ok, done, shot, selectWords, OUT } from './lib.mjs';
import fs from 'fs';
const b = await browser();
const report = { tc: new Map(), sub: new Map(), gray: new Map(), more: [] };
const KEEP = new Set(['pgs', 'pt', 'p.', 'x', 'vs', 'sc', 'pp', 'of', 'e.g.']);
async function audit(p, where) {
  const r = await p.evaluate(() => {
    const vis = e => { const s = getComputedStyle(e); if (s.display === 'none' || s.visibility === 'hidden') return false; const b = e.getBoundingClientRect(); return b.width > 0 && b.height > 0 && e.closest('[hidden]') === null; };
    const own = e => [...e.childNodes].filter(n => n.nodeType === 3).map(n => n.nodeValue).join(' ').replace(/\s+/g, ' ').trim();
    const sel = 'h1,h2,h3,h4,h5,th,button,label,summary,.mh,.pTitle,.tile small,.stH,.stI,legend,.secHead span,[role=tab],.spotLbl,.lyLbl,.wmBox>b,.dayHd b,.cvLH span,.f>label,.kv span:first-child,.stoBox h4,.tabs button,.seg button,.menu button,.cat h4,.rh';
    const skip = e => e.closest('#page,#sceneList,.chip,.chips,.sRow,.eRow b,.scGo,#lines,.nItem,.libRow b,.shWho b,.lyChip,#title,.bRow b,.clRow b,.pmRow b,#welcome .wl-art,.tl,.cpRow b,.csvPv td,.rvT,.sKids,.rvQ,.rwH,#cmR .sc');
    const tc = [], sub = [], gray = [];
    document.querySelectorAll(sel).forEach(e => { if (!vis(e) || skip(e)) return; const t = own(e); if (!t) return; tc.push(t); });
    document.querySelectorAll('.pSub,.pSub *,p,small,.tlKey,.wmNote,.snIntro,.tile span').forEach(e => { if (!vis(e) || e.closest('#page,#welcome .wl-art,.helpSecs')) return; const t = own(e); if (t && t.split(' ').length >= 4) sub.push(t); });
    const lum = c => { const m = c.match(/\d+(\.\d+)?/g).map(Number); return m; };
    document.querySelectorAll('body *').forEach(e => { if (!vis(e) || e.closest('#page .lnTag,#ink,#lines')) return; const t = own(e); if (!t || t.length < 2) return; const s = getComputedStyle(e);
      let op = 1, x = e; while (x && x !== document.body) { op *= +getComputedStyle(x).opacity; x = x.parentElement; } if (op < 0.98) { gray.push('faded ' + op.toFixed(2) + ': ' + t.slice(0, 40)); return; }
      const [r, g, bb, a] = lum(s.color); if (a !== undefined && a < 0.95) { gray.push('alpha: ' + t.slice(0, 40)); return; }
      const mx = Math.max(r, g, bb), mn = Math.min(r, g, bb); const dark = document.documentElement.dataset.theme === 'dark';
      if (mx - mn < 24 && (dark ? mx < 215 && mx > 60 : mx > 70 && mx < 200)) gray.push(`gray ${s.color}: ${t.slice(0, 40)} [${e.className || e.tagName}]`); });
    return { tc, sub, gray };
  });
  const bad = t => t.replace(/\$\{[^}]*\}/g, '').split(/[\s·/(),:–—-]+/).filter(Boolean).some(w => /^[“"‘(]?[a-z]/.test(w) && !KEEP.has(w.replace(/[“"‘(]/g, '')));
  r.tc.filter(bad).forEach(t => report.tc.set(t, where));
  r.sub.forEach(t => report.sub.set(t, where));
  r.gray.forEach(t => report.gray.set(t, where));
}
async function run(theme, w, h) {
  const c = await ctx(b, { w, h }); await c.addInitScript(t => { try { localStorage.setItem('sdesk.theme', t); } catch (e) { } }, theme);
  const p = await open(c);
  const tag = theme + w;
  await audit(p, tag + ' example');
  await importText(p, 'low-tide-motel.fountain', 'Low Tide Motel');
  await p.evaluate(() => { V.side = true; V.nav = true; applyUI(); });
  for (const t of ['scene', 'notes', 'els', 'story']) { await p.evaluate(t => { V.tab = t; renderSide(); }, t); await wait(p, 250); await audit(p, tag + ' tab ' + t); await shot(p, `${theme}-tab-${t}`); }
  // scene 4, the intercut, on the Scene tab
  await p.evaluate(() => { setCur(3, true); V.tab = 'scene'; renderSide(); }); await wait(p, 300); await audit(p, tag + ' scene 4');
  for (const m of ['scriptMenu', 'acctMenu', 'phMenu']) { await p.evaluate(m => { const b = document.querySelector(`[data-menu="${m}"]`); if (b) b.click(); }, m); await wait(p, 200); await p.evaluate(() => document.querySelectorAll('#phMenu details').forEach(d => d.open = true)); await audit(p, tag + ' menu ' + m); await p.keyboard.press('Escape'); await wait(p, 150); await p.evaluate(() => document.body.click()); }
  const acts = ['drafts', 'lockT', 'trend', 'shotHist', 'share', 'cats', 'ntypes', 'layers', 'help', 'importNew', 'newDraft'];
  for (const m of acts) { await p.evaluate(m => { try { menuAct(m); } catch (e) { console.log('act ' + m + ' ' + e.message); } }, m); await wait(p, 700); await audit(p, tag + ' act ' + m); if (m === 'help' || m === 'cats') await shot(p, `${theme}-${m}`); await p.evaluate(() => { try { closeModal(); hideWelcome(); } catch (e) { } }); await wait(p, 150); }
  for (const id of ['annotated', 'notes', 'report', 'trend', 'bdPDF', 'locs', 'clearances', 'permits', 'csvSetups', 'csvScenes', 'csvEls', 'sheetCopy', 'sides', 'dayLined', 'link', 'editor']) {
    await p.evaluate(id => { try { openStudio(id); } catch (e) { console.log('studio ' + id + ' ' + e.message); } }, id); await wait(p, 900); await audit(p, tag + ' export ' + id); if (['sheetCopy', 'report', 'sides'].includes(id)) await shot(p, `${theme}-export-${id}`); }
  await p.evaluate(() => closeModal());
  await p.evaluate(() => openStorage()); await wait(p, 700); await audit(p, tag + ' storage'); await shot(p, `${theme}-storage`); await p.evaluate(() => closeModal());
  await p.evaluate(() => openImport()); await wait(p, 300); await p.evaluate(() => impErr('Script Desk Can’t Read .docx Files', 'It Reads ' + READS)); await audit(p, tag + ' import'); await shot(p, `${theme}-import`);
  await p.evaluate(() => { const r = parseText('Title: Harbor Line\nEpisode: 101 "Pilot"\n\n>ACT ONE<\n\nINT. A - DAY\n\nHi.'); openReview(r, 'harbor-line-101.fountain'); }); await wait(p, 300); await audit(p, tag + ' import review'); await shot(p, `${theme}-review`); await p.evaluate(() => closeModal());
  await p.evaluate(() => openLibrary()); await wait(p, 900); await audit(p, tag + ' library'); await shot(p, `${theme}-library`); await p.evaluate(() => closeModal());
  await p.evaluate(() => { const o = allEls(); const k = [...o.cast.keys()][0]; openElement('cast|' + k); }); await wait(p, 300); await audit(p, tag + ' element');
  await p.evaluate(() => { const o = allEls(); const c = Object.keys(o).find(c => c !== 'cast' && o[c].size); if (c) openElement(c + '|' + [...o[c].keys()][0]); }); await wait(p, 300); await audit(p, tag + ' element2'); await p.evaluate(() => { V.tab = 'scene'; renderSide(); document.querySelectorAll('#panel details').forEach(d => d.open = true); }); await wait(p, 200); await audit(p, tag + ' scene sections');
  await p.evaluate(() => { document.querySelector('[data-act="addRisk"]')?.click(); }); await wait(p, 300); await audit(p, tag + ' risk'); await shot(p, `${theme}-risk`); await p.evaluate(() => closeModal());
  await p.evaluate(() => { beatDialog(null, SC[2].i); }); await wait(p, 200); await audit(p, tag + ' beat'); await p.evaluate(() => closeModal());
  // breakdown view
  await p.evaluate(() => { document.querySelector('.vseg [data-v="report"]').click(); }); await wait(p, 600); await audit(p, tag + ' breakdown view'); for (const t of ['loc', 'els', 'shoot', 'sc']) { await p.evaluate(t => document.querySelector(`[data-bt="${t}"]`).click(), t); await wait(p, 200); await audit(p, tag + ' breakdown ' + t); } await shot(p, `${theme}-breakdown`);
  await p.evaluate(() => { document.querySelector('.vseg [data-v="script"]').click(); }); await wait(p, 400);
  // selection pop-up and an unmatched tag name
  const i = await p.evaluate(() => S.els.findIndex(e => e.t === 'a' && e.x.length > 30));
  await p.evaluate(() => { if (V.narrow) { V.side = false; V.nav = false; applyUI(); } }); await wait(p, 200);
  await selectWords(p, i, 0, 8); await audit(p, tag + ' popup');
  for (const q of ['more', 'hl', 'tag']) { await p.click(`#dock [data-p="${q}"]`); await wait(p, 200); await audit(p, tag + ' popup ' + q); }
  await p.evaluate(() => { const t = $('#dkTag'); if (t) { t.focus(); t.value = 'zzqx'; t.dispatchEvent(new Event('input', { bubbles: true })); } }); await wait(p, 200);
  const nm = await p.evaluate(() => ($('#dkTagList') || {}).innerText || ''); ok(`${tag} unmatched tag offers Add As A Category`, /Add “Zzqx” As A Category/.test(nm), nm);
  await p.evaluate(() => { const b = $('#dkTagList [data-d="tagNew"]'); if (b) b.click(); }); await wait(p, 400);
  ok(`${tag} new category made and tagged`, await p.evaluate(() => CATS.some(c => c[1] === 'Zzqx') && S.an.some(a => a.k === 'tag' && CAT[a.cat] && CAT[a.cat].name === 'Zzqx')));
  // more dialogs: a shot and its takes, coverage, clearance, permit, safety (NYU off), montage, layers
  await selectWords(p, i, 0, 12); await p.keyboard.press('l'); await wait(p, 500);
  const su = await p.evaluate(() => S.setups.length ? S.setups[S.setups.length - 1].id : null);
  ok(`${tag} a shot is made from the page`, !!su);
  await p.evaluate(() => { document.activeElement && document.activeElement.blur(); }); await p.mouse.click(5, 300); await wait(p, 200);
  await p.evaluate(su => { const u = S.setups.find(x => x.id === su); setupDialog(u); }, su); await wait(p, 300); await audit(p, tag + ' setup'); await shot(p, `${theme}-setup`); await p.evaluate(() => closeModal());
  await p.evaluate(() => { const k = elSc[S.setups[S.setups.length - 1].e0]; openCoverage(k); }); await wait(p, 400); await audit(p, tag + ' coverage'); await p.evaluate(() => closeModal());
  await p.evaluate(() => { const s = SC[3]; clDialog(s, { id: 'x', x: 'Radio', type: 'Music', plan: 'Clear it', status: 'Open', note: '' }); }); await wait(p, 300); await audit(p, tag + ' clearance'); await p.evaluate(() => closeModal());
  await p.evaluate(() => { try { pmDialog(locKeyOf(SC[3]), null, 'street'); } catch (e) { console.log('pm ' + e.message); } }); await wait(p, 300); await audit(p, tag + ' permit'); await p.evaluate(() => closeModal());
  await p.evaluate(() => { S.nyu = false; renderAll(true); safeDialog(SC[3], null, null); }); await wait(p, 300); await audit(p, tag + ' safety'); await p.evaluate(() => { closeModal(); V.tab = 'scene'; renderSide(); }); await wait(p, 200); await audit(p, tag + ' scene NYU off'); await p.evaluate(() => { S.nyu = true; renderAll(true); });
  await p.evaluate(() => { const s = SC.find(x => /MONTAGE/i.test(x.slug)) || SC[8]; try { monDialog(s); } catch (e) { console.log('mon ' + e.message); } }); await wait(p, 300); await audit(p, tag + ' montage'); await p.evaluate(() => closeModal());
  // Prompt 3: the scene's ⋯ menu and Edit Split, on an intercut's part and on a scene split into parts
  await p.evaluate(() => { const k = SC.findIndex(x => x.icK); setCur(k, true); V.tab = 'scene'; if (!V.side) { V.side = true; if (V.narrow) V.nav = false; applyUI(); } renderSide(); }); await wait(p, 300);
  await p.click('#panel [data-act="scMenu"]'); await wait(p, 200); await audit(p, tag + ' scene menu');
  await p.click('#scMenu [data-act="scEditSplit"]'); await wait(p, 300); await audit(p, tag + ' edit split (intercut)'); await shot(p, `${theme}-editsplit`); await p.evaluate(() => closeModal());
  await p.evaluate(() => { const s = SC.find(x => x.num === '9'); const i = s.i + 1; pushUndo(); S.splits[i] = 1; renderAll(true); lineSplitDialog(SC.find(x => x.num === '9 pt 1').grp); }); await wait(p, 300); await audit(p, tag + ' edit split (parts)'); await p.evaluate(() => closeModal());
  await p.evaluate(() => $('#bLayers').click()); await wait(p, 300); await audit(p, tag + ' layers popover'); await shot(p, `${theme}-layers`); await p.evaluate(() => $('#bLayers').click());
  await shot(p, `${theme}-page`);
  await c.close();
}

// signed in: Share, the team panel, and the welcome screen
{ const c = await ctx(b, { w: 1440, h: 900 }); const p = await open(c);
  const { signUp } = await import('./lib.mjs');
  await audit(p, 'welcome-skip'); await importText(p, 'low-tide-motel.fountain', 'Low Tide Motel');
  await signUp(p, 'p2words' + Date.now() + '@test.dev', 'Arsh Dhillon');
  await p.evaluate(() => openStorage()); await wait(p, 900); await audit(p, 'signed storage'); await shot(p, 'signed-storage');
  await p.evaluate(() => closeModal()); await p.evaluate(() => openShare()); await wait(p, 1500); await audit(p, 'share links'); await shot(p, 'share-links');
  await p.evaluate(() => { try { openSharePanel('people'); } catch (e) { console.log(e.message); } }); await wait(p, 1500); await audit(p, 'share people'); await shot(p, 'share-people');
  const made = await p.evaluate(() => !!$('#shMake')); if (made) { await p.click('#shMake'); await wait(p, 6000); await audit(p, 'team people'); await shot(p, 'team-people');
    for (const t of ['activity', 'snaps']) { await p.evaluate(t => openSharePanel(t), t); await wait(p, 1500); await audit(p, 'team ' + t); } }
  await c.close(); }
for (const th of ['light', 'dark']) await run(th, +(process.env.W || 1440), +(process.env.HH || 900));
const dump = (m, t) => { const a = [...m.entries()]; fs.writeFileSync(`${OUT}/words-${t}.txt`, a.map(([k, v]) => `${v} :: ${k}`).join('\n')); return a.length; };
const ntc = dump(report.tc, 'tc'), nsub = dump(report.sub, 'sub'), ngr = dump(report.gray, 'gray');
ok('no lowercase words in titles, buttons, tabs and labels', ntc === 0, ntc + ' (see words-tc.txt)');
ok('no gray or faded text', ngr === 0, ngr + ' (see words-gray.txt)');
console.log('helper-text candidates for review:', nsub);
await b.close(); done();
