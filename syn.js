/* SYNOPSES · read in the browser, with no outside service (agreed with Arsh Dhillon, Dec 27 2026).
   Syn.act(lines, o)  one clear physical action in a scene, as {x, i, at:[from, to]}, or null. Fire first, then a tackle or a blow, then something thrown,
     flying or smashed, then something handed over (not in a scene that is mostly talk). It needs spot.js for what words are.
     lines [{t:'a' action | 'c' a name | 'p' in parentheses | 'd' dialogue, x, i, who}] · o {cast: full names in capitals, names: other names the action
     uses, first(name): how the action writes it, apart: the two sides of an intercut, where he or she could be someone on the other side}
     A WRONG NAME IS A FAULT. The doer is the name the sentence starts with, or whoever speaks the line in parentheses. "He" and "she" count only when
     taking out the people named in the sentence leaves one person in the whole scene. Anything else offers nothing: nearly, tries to, as if, a possessive,
     a name in between, on TV.
   Syn.parse(text, scenes)  a pasted list, one line per scene, matched by scene number. scenes [{num, base, slug, act}]
     → {hit:[{k:[places in scenes], x}], miss:[lines that match no scene, whole]}. A line for a scene in parts goes to each part; "17 pt 1" to that one.
     A second line for the same scene is a miss, so nothing is lost. */
(function(root){
const V={fight:['tackle','punch','slap','shove','stab','shoot','strangle','choke','attack','headbutt','kick','hit','strike','ambush'],throw:['throw','toss','hurl','fling','lob','chuck'],smash:['smash'],hand:['hand','give','pass']};
const third=v=>/(s|sh|ch|x|z|ss)$/.test(v)?v+'es':v+'s',ing=v=>v==='hit'?'hitting':v==='stab'?'stabbing':v==='lob'?'lobbing':/e$/.test(v)?v.slice(0,-1)+'ing':v+'ing';
const F={},G={};for(const k of ['fight','throw','smash','hand'])V[k].forEach(v=>{F[third(v)]=[k,v];G[ing(v)]=[k,v];});
const DET=/^(a|an|the|his|her|their|its|my|another|some|one|two|three|this|that)$/i,ADV=/^(suddenly|quickly|then|abruptly|violently|angrily|accidentally|playfully|\w+ly)$/i;
const NOTADV=/^(nearly|barely|supposedly|hardly|finally|family|only)$/i;
const w=x=>x.replace(/^[^\w#]+|[^\w#.]+$/g,'').replace(/\.$/,'');
/* o: {cast:[full names, capitals], names:Set of other names (lower), first(name) -> how the action writes it} */
function act(lines,o){const N=root.Spot.noun,one=root.Spot.one;
  const tokOf=new Map(),clash=new Set();o.cast.forEach(c=>c.split(/[^A-Z0-9#'’]+/).forEach(p=>{if(p.length<2||/^(THE|OF|AND|MR|MRS|MS|DR|VOICE|MAN|WOMAN)$/.test(p))return;if(tokOf.has(p)&&tokOf.get(p)!==c)clash.add(p);tokOf.set(p,c);}));
  const isCap=x=>/^[A-Z]/.test(x);
  // a name at token i: {c, n (how many words), t (as written)}
  const nameAt=(T,i)=>{if(!T[i]||!isCap(T[i].w))return null;let j=i;while(T[j]&&/^(Mr|Mrs|Ms|Dr|MR|MRS|MS|DR)$/.test(T[j].w))j++;const c0=T[j]&&tokOf.get(T[j].w.toUpperCase());if(!c0||T[j].ps)return null;let e=j+1;while(T[e]&&!T[e-1].end&&isCap(T[e].w)&&tokOf.get(T[e].w.toUpperCase())===c0&&!T[e].ps)e++;const ws=T.slice(j,e).map(t=>t.w.toUpperCase());if(ws.every(x=>clash.has(x)))return null;return {c:c0,n:e-i,t:T.slice(i,e).map(t=>t.w).join(' ')};};
  const toks=x=>{const T=[];const re=/[^\s]+/g;let m;while((m=re.exec(x))){const r=m[0].replace(/--+.*$/,''),ww=w(r);if(!ww){if(T.length)T[T.length-1].end=1;continue;}const ps=/['’]s$/i.test(ww);T.push({w:ps?ww.slice(0,-2):ww,ps,end:/[,;:.!?)"”]$|--/.test(m[0])&&!/^(Mr|Mrs|Ms|Dr|MR|MRS|MS|DR)\.$/.test(m[0]),com:/,$/.test(m[0]),s:m.index,e:m.index+m[0].length});}return T;};
  // everyone in the scene: whoever speaks, whoever the action names, and anyone else it mentions
  const people=new Set(),L=lines.filter(l=>l.x&&l.x.trim());let others=0;
  L.forEach(l=>{if(l.who)people.add(l.who);if(l.t!=='a')return;const T=toks(l.x);for(let i=0;i<T.length;i++){const t=T[i],n=nameAt(T,i)||t.ps&&nameAt(T.map((z,k)=>k===i?Object.assign({},z,{ps:false}):z),i);if(n){people.add(n.c);i+=n.n-1;continue;}const lo=t.w.toLowerCase();if(/^(someone|somebody|person|people|figure|stranger|crowd|group|others|everyone|voice|man|woman|men|women|boy|girl|kid|kids|student|students|senior|seniors|guest|guests|blur|table)$/.test(lo)&&!(lo==='table')||/^[PG]/.test(N(lo)||'')&&!/^(english|few|beats?|more|most|less|who|far|white|same|does|sets|lets|closer|following|forward|dead|lost|burns|peels|new|super|other|first|last|next|left|right|old|young|kind|back|head|star|match|will|may|mark|bright|cold|quiet|open|little|big|small)$/.test(lo)||o.names.has(lo)&&isCap(t.w))others++;}});
  const seen=new Set();const only=(not)=>{if(others||o.apart)return null;const r=[...people].filter(c=>!not.has(c));return r.length===1&&seen.has(r[0])?r[0]:null;};
  const show=c=>o.first(c);
  // the person at i: a name, or a pronoun when only one person is left that it can be
  const who=(T,i,not)=>{const n=nameAt(T,i);if(n)return Object.assign(n,{x:n.t});const t=T[i];if(!t||t.ps||!/^(he|she|him|her)$/i.test(t.w))return null;const c=only(not);return c?{c,n:1,x:show(c),pro:1}:null;};
  const isPerson=x=>/^[PG]/.test(N(x)||'');
  // a thing, from its determiner to its noun
  const thing=(T,i)=>{let j=i;if(!T[j])return null;const det=DET.test(T[j].w)||T[j].ps;while(T[j]&&(DET.test(T[j].w)||T[j].ps)&&!T[j].end)j++;let h=-1;for(let k=j;T[k]&&k<j+5;k++){const lo=T[k].w.toLowerCase();if(/^(at|to|in|on|into|onto|over|from|for|with|and|out|off|of|through|across|back|down|away|is|are|as|toward|towards|by|up|under|under)$/.test(lo))break;if(N(lo))h=k;if(T[k].end)break;if(h>=0&&F[lo]&&k>h)break;}if(h<0)return null;const k=N(T[h].w.toLowerCase())||'';return {n:h+1-i,h,k,det,x:T.slice(i,h+1)};};
  const BODY=/^(look|glance|smile|punch|fit|party|kiss|wink|nod|head|arm|arms|hand|hands|leg|legs|hair|finger|fingers|body|voice|weight|shade|tantrum|hug|shrug|five|break|chance|ride|name|time|thumbs?|side-eye|salt|signal|wave|elbow|fist|shot|laugh)$/i;
  const obj=g=>g&&/^[OCF]|^N.*O|^B.*O/.test(g.k)&&!BODY.test(g.x[g.x.length-1].w);
  const out=[];let base=0,till=0;const put=(r,s,l)=>{s=s.replace(/\s+/g,' ').trim().replace(/[,;:\-–—.!?]+$/,'');out.push({r,x:s[0].toUpperCase()+s.slice(1)+'.',i:l,at:[base,till]});};
  const cut=(raw,T,a,keep)=>{// the words of this action only: to the end of its clause
    let k=keep;while(T[k]&&!T[k-1].end&&!/^(and|as|while|but|then|before|after|until|so|because|who|which|when)$/i.test(T[k].w))k++;return raw.slice(T[a].s,T[k-1].e);};
  const doer=(l,raw,T,vi,S,kv)=>{const [k,v]=kv,not=new Set(S&&S.c?[S.c]:[]),sub=S.x,V3=third(v);let a=vi+1;if(!T[a]||T[vi].end)return;
    const resolve=(P,after)=>P?`${P.x}${after}`:'';
    if(k==='fight'){let P=null;if(T[a].w==='CAMERA'&&!T[a].ps&&/^(tackle|punch|shove|kick|hit)$/.test(v))P={x:'CAMERA',n:1};else P=who(T,a,S.c?not:new Set(['?']));if(!P||!S.c&&P.pro||P.c&&P.c===S.c)return;if(/^(her|him)$/i.test(T[a].w)&&T[a+1]&&!T[a].end&&/^[A-Z]?[a-z]+$/.test(T[a+1].w)&&N(T[a+1].w.toLowerCase())&&!/^(in|on|to|into|with|from|down|back)$/.test(T[a+1].w))return;
      const b=T[a+P.n],nx=T[a+P.n-1].end?'':b&&b.w.toLowerCase()||'';if(/^(a|an|the|as|out|up)$/.test(nx)||/\b(back|shoulder|arm|buttons)\b/.test(raw.slice(T[a].e).split(/[.,;]/)[0]))return;
      const end=cut(raw,T,a,a+P.n);put(4,`${sub} ${V3} ${P.x}${end.slice(T[a+P.n-1].e-T[a].s-(T[a+P.n-1].end?1:0))}`,l);return;}
    if(k==='throw'||k==='smash'){let P=null,b=a;if(!DET.test(T[a].w)&&!T[a].ps||/^her$/i.test(T[a].w)&&T[a+1]&&DET.test(T[a+1].w)){P=who(T,a,not);if(P)b=a+P.n;else if(/^(he|she|him|her|them|it)$/i.test(T[a].w))return;}
      if(k==='throw'&&T[b]&&/^punch(es)?$/.test((T[b+1]||{}).w||'')){return;}
      const g=thing(T,b);if(!obj(g))return;if(/^(him|her|them|it|his|their|he|she|they)$/i.test((T[b+g.n]||{}).w||''))return;const end=cut(raw,T,b,b+g.n);if(/\b(him|her|them|he|she|they)\b/i.test(end.replace(/\b(his|her)\s+(?=\w)/gi,(m,p)=>/^her/i.test(m)?'':m)))return;
      put(3,`${sub} ${V3} ${P?P.x+' ':''}${end}`,l);return;}
    if(k==='hand'){let b=a,ov='';if(T[a].w==='over'){ov='over ';b++;}else if(T[a].w==='back')return;
      let P=ov?null:who(T,b,not);if(!P&&!ov&&/^(him|her|them|he|she|it)$/i.test(T[b].w)&&!(/^her$/i.test(T[b].w)&&T[b+1]&&N(T[b+1].w.toLowerCase())))return;
      if(P){const g=thing(T,b+P.n);if(T[b+P.n-1].end||!obj(g))return;const mine=/^(his|her|their)$/i.test(T[b+P.n].w);if(mine&&P.pro)return;put(1,`${sub} ${V3} ${P.x} ${cut(raw,T,b+P.n,b+P.n+g.n)}`,l);return;}
      const g=thing(T,b);if(!obj(g))return;const t=T[b+g.n];if(!ov){if(!t||T[b+g.n-1].end||!/^(to|over)$/.test(t.w))return;if(t.w==='to'){const Q=who(T,b+g.n+1,not);if(!Q)return;put(1,`${sub} ${V3} ${raw.slice(T[b].s,t.e)} ${Q.x}`,l);return;}}
      put(1,`${sub} ${V3} ${ov}${raw.slice(T[b].s,T[b+g.n-1].e)}${ov?'':' over'}`,l);return;}};
  L.forEach((l,li)=>{
    if(l.t==='c'){if(!/\((?:[^)]*\b)?(V\.?O|O\.?S|O\.?C|OFF|PHONE|RADIO|TV)\b/i.test(l.x))seen.add(l.who);return;}
    if(l.t==='p'){base=0;till=l.x.length;const raw=l.x.replace(/^\(|\)$/g,'');const T=toks(raw);if(l.who&&T[0]&&G[T[0].w.toLowerCase()])doer(l.i,raw,T,0,{c:l.who,x:show(l.who)},G[T[0].w.toLowerCase()]);return;}
    if(l.t!=='a')return;let at=0;
    const Ss=l.x.replace(/^\(([\s\S]*)\)$/,'$1').replace(/\b(Mr|Mrs|Ms|Dr)\./gi,'$1\u2024').match(/[^.!?]+[.!?]*["”’)]*/g)||[];
    Ss.forEach(raw0=>{const raw=raw0.replace(/\u2024/g,'.').trim(),T=toks(raw);base=l.x.indexOf(raw,at);if(base<0)base=at;till=base+raw.length;at=till;if(!T.length)return;let i=0;while(T[i]&&ADV.test(T[i].w)&&!NOTADV.test(T[i].w)&&T[i].com)i++;
      const mark=()=>{for(let z=0;z<T.length;z++){const n=nameAt(T,z)||T[z].ps&&nameAt([Object.assign({},T[z],{ps:false})],0);if(n)seen.add(n.c);}};
      if(/\b(almost|nearly|as if|like a|pretend|imagin|dream|about to|tries|trying|wants?|would|could|not|never|no one|n['’]t)\b/i.test(raw)){mark();return;}
      // ---- fire and breakage: a thing is the subject
      {const m=raw.match(/^(?:Suddenly,?\s+)?((?:A|An|The|His|Her|Their)\s+[\w'’ -]{2,40}?)\s+(is on fire|are on fire|catch(?:es)? fire|bursts? into flames?|goes up in flames?|explodes|shatters|(?:flies|sails|hurtles|crashes)\s+(?:out|through|into|across|over|past)\b[^,;.!?]*)/i);
        if(m){const Z=toks(m[1]),h=(Z[Z.length-1]||{}).w||'',k=N(h.toLowerCase())||'',poss=/^(his|her|their)/i.test(m[1]),last=Z[Z.length-1];const own=Z.some((z,q)=>nameAt(Z,q));const act=m[2].toLowerCase();
          const okS=!own&&!poss&&!Z.some(z=>/^(who|that|and|of|with|on|in|at)$/i.test(z.w))&&!isPerson(h.toLowerCase());
          const fire=/fire|flame|explodes/.test(act);if(okS&&(fire?/^[OFVCLN]/.test(k):/^[OCFV]/.test(k))&&!/\b(him|her|them)\b(?!\s+\w)/i.test(m[2])&&!/^(room|crowd|audience|class|place|table)$/i.test(h)&&!/(explodes|on fire|catch\w* fire)\s+(in|with|into|for)\b/i.test(raw))put(fire?5:3,m[1]+' '+m[2],l.i);}}
      // ---- someone does it
      let S=null,vi=-1;const n=nameAt(T,i)||/^The$/.test(T[i]&&T[i].w)&&nameAt(T,i+1)&&Object.assign({},nameAt(T,i+1),{the:1});
      if(n){let j=i+n.n+(n.the?1:0);S={c:n.c,x:(n.the?'The ':'')+n.t};
        if(T[j-1].com){let k=j;while(T[k]&&!F[T[k].w.toLowerCase()]&&k-j<14)k++;if(T[k]&&T[k-1].com&&!T.slice(j,k).some((z,q)=>nameAt(T,j+q)||/^(he|she|as|while|when|who)$/i.test(z.w)))vi=k;}
        else if(!T[j-1].end)vi=j;}
      else if(/^(He|She)$/.test((T[i]||{}).w)&&!T[i].ps){S={pro:1};vi=i+1;}
      else if(/^(A|An|Something|Someone|Somebody)$/.test((T[i]||{}).w)){let k=i+1;if(/^An?$/.test(T[i].w)){while(T[k]&&!T[k].end&&!F[T[k].w.toLowerCase()]&&k<i+4)k++;}if(k>i+1||!/^An?$/.test(T[i].w)){S={c:null,x:T.slice(i,k).map(z=>z.w).join(' ')};vi=k;}}
      if(S&&vi>=0){while(T[vi]&&ADV.test(T[vi].w)&&!NOTADV.test(T[vi].w)&&!T[vi].end)vi++;
        const go=j=>{const kv=T[j]&&!T[j].ps&&F[T[j].w.toLowerCase()];if(!kv)return;let U=S;if(S.pro){// he or she: whoever is left once the person it is done to is taken out
              const not=new Set();for(let z=j+1;z<T.length;z++){const q=nameAt(T,z);if(q)not.add(q.c);}const c=only(not);if(!c)return;U={c,x:show(c)};}
            doer(l.i,raw,T,j,U,kv);};
        go(vi);for(let j=vi+1;j<T.length-1;j++){if(T[j].w==='and'&&F[(T[j+1]||{}).w&&T[j+1].w.toLowerCase()]){if(!T.slice(vi,j).some((z,q)=>nameAt(T,vi+q)||/^(he|she|they|as|while|when|who|that|someone|him|them|her)$/i.test(z.w)||z.ps||isPerson(z.w.toLowerCase())))go(j+1);break;}}}
      mark();});});
  // something handed over says little about a scene that is mostly talk
  const n=f=>L.reduce((t,l)=>t+(f(l)?l.x.split(/\s+/).length:0),0);if(n(l=>l.t==='d')>n(l=>l.t==='a'))for(let i=out.length-1;i>=0;i--)if(out[i].r===1)out.splice(i,1);
  return out.sort((a,b)=>b.r-a.r)[0]||null;}
/* ---- a pasted list ---- */
const ROM=['','I','II','III','IV','V','VI','VII','VIII','IX','X'],WNUM='zero one two three four five six seven eight nine ten eleven twelve'.split(' ');
const num=w=>{const q=String(w).toLowerCase(),n=WNUM.indexOf(q);if(n>0)return n;const r=ROM.indexOf(q.toUpperCase());return r>0?r:/^\d+$/.test(q)?+q:0;};
function parse(text,scenes){const lab=new Map(),put=(l,k)=>{l=l.toUpperCase().replace(/\s+/g,' ').trim();if(!l)return;const a=lab.get(l)||[];if(!a.includes(k))a.push(k);lab.set(l,a);};
  scenes.forEach((s,k)=>{const n=String(s.num||''),b=String(s.base||'');put(n,k);const m=n.match(/^(.*) pt (\d+)$/i);if(m){put(m[1]+' part '+m[2],k);put(m[1]+'pt'+m[2],k);put(m[1]+' pt. '+m[2],k);}if(b&&b!==n)put(b,k);
    // a play: II.1 is also 2.1, Act Two, Scene One
    const p=n.match(/^([IVX]+)\.(\w+)$/);if(p){const a=ROM.indexOf(p[1]);if(a>0)put(a+'.'+p[2],k);}});
  const L=[...lab.keys()].sort((a,b)=>b.length-a.length),used=new Set(),hit=[],miss=[],A=[];
  String(text||'').split(/\r?\n/).forEach(raw=>{const line=raw.replace(/\u00a0/g,' ').trim();if(!line||/^[|\s:=_*-]+$/.test(line))return;// blank, or a rule across a table
    let x=line.replace(/\*\*|__/g,'').replace(/^\|\s*/,'').replace(/\s*\|$/,'').replace(/^(?:[•*]|[-–—](?=\s))\s*/,'').replace(/^["“]?\s*#\s*(?=\w)/,'').trim();
    const pl=x.match(/^act\s+(\w+)\s*[,.:·-]*\s*(?:scene|sc\.?)\s+(\w+)/i);if(pl&&num(pl[1])&&num(pl[2]))x=ROM[num(pl[1])]+'.'+num(pl[2])+x.slice(pl[0].length);
    x=x.replace(/^(?:scenes?|sc\.?)\s+(?=[\dA-Z])/i,'');const up=x.toUpperCase();let k=null,rest='';
    for(const l of L){if(!up.startsWith(l))continue;const r=x.slice(l.length);
      // what stands between the number and the words: a mark, a tab, or only a space before a capital
      const m=r.match(/^(?:\s*[.:)\]|\t–—]+(?!\d)[\s|.:–—-]*|\s+[-–—]+\s*|\t\s*|\s+(?=["“'‘(]?[A-Z]))/);if(!m)continue;if(/^\s+(?:PT|PART)\b/i.test(r))continue;k=lab.get(l);rest=r.slice(m[0].length).trim();break;}
    // the heading typed again before the words
    if(k){const h=String(scenes[k[0]].slug||'').replace(/\s*\([^)]*\)$/,'').toUpperCase();if(h&&rest.toUpperCase().startsWith(h)){const r=rest.slice(h.length).replace(/^[\s.:|–—-]+/,'');rest=r;}
      rest=rest.replace(/\s*\t\s*/g,' ').replace(/^["“](.*)["”]$/,'$1').replace(/\s+/g,' ').trim();}
    A.push({k,x:rest,line:line.replace(/\s+/g,' ')});});
  // a line for one part first; a line for the whole scene goes to the parts left
  A.slice().sort((a,b)=>(a.k?a.k.length:0)-(b.k?b.k.length:0)).forEach(a=>{const to=a.k&&a.x?a.k.filter(q=>!used.has(q)):[];a.to=to;to.forEach(q=>used.add(q));});
  A.forEach(a=>{if(a.to.length)hit.push({k:a.to,x:a.x});else miss.push(a.line);});
  return {hit,miss};}
// the words of a line that matched nothing, without the number it began with
const bare=x=>{const r=String(x).replace(/^\|\s*/,'').replace(/\s*\|$/,'').replace(/^\W*(?:act\s+\w+\W+)?(?:scenes?\s+|sc\.?\s+)?(?:\d+[A-Z]{0,2}|[A-Z]{1,2}\d+|[IVX]+\.\d+)(?:\s*(?:pt|part)\.?\s*\d+)?\s*[.:)|–—-]+\s*/i,'').trim();return r||String(x);};
root.Syn={act,parse,bare};
if(typeof module!=='undefined')module.exports=root.Syn;
})(typeof window!=='undefined'?window:globalThis);
