import { browser, ctx, open, wait, ok, done, importText } from './lib.mjs';
const b = await browser(); const c = await ctx(b); const p = await open(c);
await importText(p, 'low-tide-motel-num.fountain', 'L');
await p.evaluate(()=>{const st=S.sc.h10;delete st.ic;st.icNo=1;renderAll(true);const k=SC.findIndex(x=>x.key==='h10');setCur(k,true);V.tab='scene';V.side=true;applyUI();renderSide();});await wait(p,300);
ok('an older No keeps the scene whole', await p.evaluate(()=>!SC.some(x=>x.key==='h10~2')));
await p.click('#panel [data-act="scMenu"]');await wait(p,150);await p.click('#scMenu [data-act="scIcSplit"]');await wait(p,300);
ok('Split By Set splits it', await p.evaluate(()=>SC.some(x=>x.key==='h10~2')));
await b.close();done();
