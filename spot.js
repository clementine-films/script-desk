/* SPOTTING · what a word in the action is doing, read from its sentence. Works on one line at a time, in the browser, with no outside service.
   Spot.read(line, ctx) -> [{s, t, text, cat, why}] in order. Only an object someone holds, uses, carries or hands over is a prop; what can't be told is left out.
   What words are comes from spot-words.js (WordNet). ctx: {cast, names, heads, play}; see Spot.ctx. */
(function(root){
const W=root.SPOT_WORDS,set=s=>new Set(s.split(' '));
const DET=set('a an the this that these those his her their its my your our some another each every both all two three four five six seven eight nine ten several few dozen no one any');
const POS=set('his her their its my your our');
const PRON=set('he she they it we you i him them me us who whom which someone somebody everyone everybody anyone nobody nothing something anything everything himself herself themselves itself each other');
const PREP=set('in on at by for from with without into onto of to toward towards through across over under underneath beneath behind beside between against around about above below after before during inside outside near past along off up down out like as per until since among beyond next');
const CONJ=set('and or but nor so yet while as when then if because though although until where that than');
const AUX=set('is are was were be been being am has have had do does did can could will would shall should may might must isnt arent wasnt werent doesnt dont didnt cant couldnt wont');
const PART=set('up out down off away over back on around open closed together forward aside apart through');
const ADV=set('again now then still just almost never always once twice suddenly slowly quickly already too very only even finally soon also here there not later maybe perhaps quite really half somewhat');
const MEAS=set('pair piece pieces handful bunch couple lot lots few set number type kind sort bit touch hint part rest edge side top bottom end corner middle back front sheet scrap slice pile stack row line heap armful tangle');
const DULL=set('small big large tiny fat huge little old new second first third last other same whole entire long short tall thin thick heavy light lumpy nice good bad beautiful ugly own single great giant enormous massive half-empty empty full open closed bulging standing few more extra nearby familiar strange final next only quick smooth beautiful loud soft fresh round square');
const MADE=set('wooden toy plastic rubber paper stuffed plush ceramic glass porcelain metal clay carved knitted fake inflatable tin stone bronze golden gold silver origami model chocolate gingerbread wind-up mechanical');
// what hands do. Base forms; the object that follows is what is handled
const HANDLE=set('fish offer buy slap bang wheel share hold carry pick grab take get set put place lay hand give pass offer bring fetch pull push slide lift raise lower drop toss throw fling hurl catch snatch steal swipe open close unwrap wrap tie untie fold unfold stack shuffle deal peel chop slice cut pour drink sip gulp eat bite chew lick swallow swig light smoke puff strike read write scribble sign type dial answer hang play strum load cock aim point fire brandish wield swing wave shake stir spray dab spritz rub wipe polish clean dry sharpen use operate press flip turn crumple tear rip shred burn smash break fill refill empty unpack pack zip unzip unscrew screw twist uncork stuff shove tuck stick slip clutch grip grasp clasp cradle hug kiss sort count check search rummage dig examine inspect study trace knock kick juggle balance drag haul lug roll unroll unlock lock pocket plug unplug wind iron sew knit mix whisk crack butter spread serve sweep mop hammer nail saw produce retrieve return remove attach pin tape staple glue hook cover uncover reach scoop collect gather finger fiddle squeeze pinch tap crush pop paint draw photograph hide bury adjust arrange tip upend spill deliver receive accept present reveal flash display show buckle unbuckle work crank ring scan swipe tighten loosen inject swallow pluck thumb leaf hoist heave plant plop plunk slam drain nurse finish find shift snap squash fan flap unfurl');
const WEAR=set('wear don button unbutton lace unlace sport model doff');
const GIVE=set('hand give pass offer bring toss throw show slide fetch deliver buy pour serve sell lend feed');
const IRR={held:'hold',took:'take',taken:'take',got:'get',gave:'give',given:'give',brought:'bring',threw:'throw',thrown:'throw',caught:'catch',stole:'steal',stolen:'steal',hung:'hang',tore:'tear',torn:'tear',broke:'break',broken:'break',wore:'wear',worn:'wear',wrote:'write',written:'write',drew:'draw',drawn:'draw',ate:'eat',eaten:'eat',drank:'drink',lit:'light',struck:'strike',swung:'swing',shook:'shake',laid:'lay',hid:'hide',hidden:'hide',stuck:'stick',wound:'wind',dug:'dig',flung:'fling',swept:'sweep',bit:'bite',lying:'lie',tying:'tie',dying:'die'};
const FX=/^(fires?|flames?|smoke|steam|rain|rainstorm|downpour|snow|snowfall|fog|mist|haze|wind|gust|explosions?|sparks?|lightning|fireworks?|embers?|blaze|inferno|hail|sleet|blizzard|storm|dust|ash|ashes|bubbles|confetti|pyro)$/;
const SND=/^(bang|boom|crash|thud|slam|thump|knock|knocks|knocking|ring|ringing|buzz|buzzing|beep|beeping|honk|honking|scream|screams|screaming|click|clatter|shatter|sirens?|gunshots?|gunfire|shots|thunder|thunderclap|whistle|pop|snap|creak|hum|rumble|splash|crack|howl|applause|laughter|footsteps|music|song|songs|tune|melody|alarms?|buzzer|bells?|chimes?|static|bam|wham|pow|smack|whack|thwack|ticking|tick|tock|feedback|drumroll|dialtone|ringtone|voicemail|singing|chanting|bark|barking|growl|shriek|roar|echo|jingle|clang|ding|dong|squeak|screech|wail|wailing|heartbeat|noise)$/;
const NOISE=set(W.s);['slam','shatter','crash','knock','wail','jangle','bark','honk','explode','shriek','blare','toll','splash','hiss'].forEach(w=>NOISE.add(w));['ripple','bubble','lap','pink','trump','drone','racket','din','slush','noise','sound','patter','tweet','drum'].forEach(w=>NOISE.delete(w));
const VB=set(W.v),ADJ=set(W.a);
// what comes with the building
const FIXED=/^(doors?|doorways?|windows?|walls?|floors?|ceilings?|wood|screens?|stairs|signs?|food|drinks?|glass)$/;
// CAMERA is the lens, whatever stands beside it, unless it is a camera someone could point at
const CAMS=/^(security|surveillance|cctv|video|film|movie|tv|television|web|digital|disposable|polaroid|instant|vintage|antique|toy|spy|nanny|body|dash|traffic|speed|doorbell|trail|news|hidden|super-8|8mm|16mm|35mm)$/;
const TITLES=/^(mr|mrs|ms|dr|prof|rev|sgt|capt|lt|det|st|jr|sr|officer|detective|judge|sister|father)$/;
function noun(w){if(!w)return '';w=w.toLowerCase().replace(/’/g,"'");const n=W.n;if(n[w])return n[w];
  if(/ies$/.test(w)&&n[w.slice(0,-3)+'y'])return n[w.slice(0,-3)+'y'];if(/ves$/.test(w)){const f=n[w.slice(0,-3)+'f']||n[w.slice(0,-3)+'fe'];if(f)return f;}
  if(/(s|x|z|ch|sh)es$/.test(w)&&n[w.slice(0,-2)])return n[w.slice(0,-2)];if(/[^s]s$/.test(w)&&n[w.slice(0,-1)])return n[w.slice(0,-1)];
  if(/men$/.test(w)&&n[w.slice(0,-3)+'man'])return n[w.slice(0,-3)+'man'];
  const h=w.split('-').pop();if(h!==w&&n[h])return n[h];
  // a closed compound is what its last word is: lunchbox, keyring
  for(let k=2;k<w.length-3;k++){const a=w.slice(0,k),b=w.slice(k);if(b.length>=3&&n[b]&&/[OCFV]/.test(n[b][0])&&(n[a]||VB.has(a)||ADJ.has(a))&&a.length>=3)return n[b];}
  return '';}
function base(w){w=w.toLowerCase();if(IRR[w])return IRR[w];if(VB.has(w))return w;const c=[];
  if(/ies$/.test(w))c.push(w.slice(0,-3)+'y');if(/es$/.test(w))c.push(w.slice(0,-1),w.slice(0,-2));else if(/s$/.test(w))c.push(w.slice(0,-1));
  if(/ied$/.test(w))c.push(w.slice(0,-3)+'y');if(/ed$/.test(w))c.push(w.slice(0,-1),w.slice(0,-2),w.slice(0,-3));if(/ing$/.test(w))c.push(w.slice(0,-3)+'e',w.slice(0,-3),w.slice(0,-4));
  return c.find(x=>VB.has(x)&&(HANDLE.has(x)||NOISE.has(x)))||c.find(x=>VB.has(x))||'';}
function toks(x){const T=[];const re=/[A-Za-z][A-Za-z’'-]*[A-Za-z]|[A-Za-z]|\d+|--+|[^\s\w]/g;let m;while((m=re.exec(x))){let w=m[0],q=0;const o={s:m.index,t:m.index+w.length,x:w};
    if(/^[A-Za-z]/.test(w)){const p=w.match(/^(.+?)(['’][sS])$/)||w.match(/^(.+s)()$/i)&&/^['’](\s|$)/.test(x.slice(o.t))&&[0,w,"'"];if(p&&p[2]){o.ps=p[2];w=p[1];}
      o.w=w.toLowerCase().replace(/’/g,"'");o.b=o.w.replace(/'/g,'');o.up=w.length>1&&w===w.toUpperCase();o.ti=!o.up&&/^[A-Z]/.test(w);}
    else o.pn=m[0];T.push(o);}
  return T;}
// one of them: horseshoes, a horseshoe
function one(w){const n=W.n;if(/ies$/.test(w)&&n[w.slice(0,-3)+'y'])return w.slice(0,-3)+'y';if(/(s|x|z|ch|sh)es$/.test(w)&&n[w.slice(0,-2)])return w.slice(0,-2);return /[^s]s$/.test(w)&&n[w.slice(0,-1)]&&!/^(glasses|scissors|keys|pants|jeans)$/.test(w)?w.slice(0,-1):w;}
const many=w=>one(w)!==w||/^(men|women|people|children|police|teeth|feet|twins|guests|boys|girls)$/.test(w)||/(men|women)$/.test(w);
const END=t=>!t||!!t.pn;
// is this word the verb here? what stands before it decides, then its form
function isV(T,i,C){const t=T[i];if(!t||t.pn||!t.w||t.ps&&t.ps.length>1||t.can)return '';const v=base(t.b);if(!v)return '';let j=i-1;while(T[j]&&!T[j].pn&&(ADV.has(T[j].b)||/ly$/.test(T[j].b)&&!noun(T[j].b)))j--;const p=T[j],nx=T[i+1];
  if(t.up&&NOISE.has(v)&&/s$/.test(t.b)&&!(T[i-1]&&!T[i-1].pn&&(DET.has(T[i-1].b)||ADJ.has(T[i-1].b))))return v;
  const ing=/ing$/.test(t.b)&&t.b!==v,ed=IRR[t.b]||/ed$/.test(t.b),es=/s$/.test(t.b)&&t.b!==v;
  if(!p||p.pn)return ing||ed||es&&nx&&(!END(nx))&&(DET.has(nx.b)||PRON.has(nx.b)||PREP.has(nx.b))?v:'';
  if(p.ps)return ing||ed&&!(nx&&noun(nx.b))?v:'';                  // "Ines's pulling", not "Ines's hands"
  if(DET.has(p.b)&&!(PRON.has(p.b)&&/^(each|both|that|her)$/.test(p.b)===false&&false))return '';
  if(ing)return PREP.has(p.b)&&!nx?'':v;
  if(AUX.has(p.b))return ed?v:/^(do|does|did|can|could|will|would|may|might|must|shall|should|doesnt|dont|didnt|cant|wont|couldnt)$/.test(p.b)?v:'';
  if(PREP.has(p.b)&&!(p.b==='to'&&v===t.b))return p.b==='as'||/^(up|down|out|off|over|away)$/.test(p.b)&&es?v:'';
  if(PRON.has(p.b)||CONJ.has(p.b)||C.who(p))return v;
  if(es&&many(p.b)&&noun(p.b)&&(END(nx)||PREP.has(nx.b)||DET.has(nx.b))&&!t.up)return noun(t.b)&&/^[OCF]/.test(noun(t.b))&&!HANDLE.has(v)&&v!=='play'?'':v;
  if(es)return !DULL.has(p.b)&&noun(p.b)&&!many(p.b)||!noun(p.b)&&!ADJ.has(p.b)?v:'';   // "the kettle screams"
  if(ed)return v;
  return many(p.b)&&noun(p.b)&&v===t.b?v:'';}                         // "sailors eat"
// "his car keys", "a jacket and keys": an s that is more of them, not a verb
function thing(T,k){const t=T[k],b=base(t.b);return !t.up&&/^[OC]/.test(noun(t.b))&&!NOISE.has(b)&&!HANDLE.has(b)&&!/^(leave|sink|dress|fire|park|book|plant)$/.test(b)&&(!T[k+1]||T[k+1].pn||PREP.has(T[k+1].b)||CONJ.has(T[k+1].b));}
// the noun phrase that starts at i: its words up to the noun it is about
function np(T,i,C){let j=i,det='',num=0;while(T[j]&&!T[j].pn&&(DET.has(T[j].b)&&!T[j].ps||T[j].ps||/^\d+$/.test(T[j].x))){det+=(det?' ':'')+(T[j].ps?'+':T[j].b);j++;if(T[j-1].ps&&isV(T,j,C))return null;}
  const a=j;let k=j;for(;T[k];k++){const t=T[k];if(t.pn){if(t.pn===','&&k>a&&T[k+1]&&!T[k+1].pn&&(DULL.has(T[k-1].b)||ADJ.has(T[k-1].b)&&!noun(T[k-1].b))&&T[k+2]&&!T[k+2].pn&&!DET.has(T[k+1].b))continue;break;}
    if(k>a&&T[k-1].up&&!t.up&&noun(T[k-1].b)&&!DULL.has(T[k-1].b)&&!ADJ.has(T[k-1].b))break;if(t.up!==T[a].up&&t.up&&k>a&&!ADJ.has(T[k-1].b)&&noun(T[k-1].b))break;
    if(PREP.has(t.b)||CONJ.has(t.b)||AUX.has(t.b)||DET.has(t.b)||PRON.has(t.b)||ADV.has(t.b))break;if(k>a&&C.who(t)&&!t.up)break;
    if(k>a&&/ly$/.test(t.b)&&!noun(t.b))break;if(k>a&&!T[k-1].pn&&isV(T,k,C)&&!(noun(t.b)&&noun(t.b)[0]!=='N'&&!/s$|ed$|ing$/.test(t.b)&&!many(T[k-1].b))&&!(/ing$/.test(t.b)&&!HANDLE.has(base(t.b))&&T[k+1]&&!T[k+1].pn&&/^[OCF]/.test(noun(T[k+1].b)))&&!thing(T,k))break;if(t.ps){k++;break;}}
  if(k<=a)return null;let h=k-1;while(h>a&&(T[h].pn||!noun(T[h].b)&&ADJ.has(T[h].b)))h--;if(T[h].pn)return null;
  const o={i:i,a,h,e:k,det,poss:/\+|\b(his|her|their|my|your|our)\b/.test(det)};
  // "bowl of cherries": the thing and what it holds. "a pair of gloves", "a few logs of driftwood": what it is a measure of
  if(T[k]&&T[k].b==='of'&&!T[k].pn){const n=np(T,k+1,C);if(n){if(MEAS.has(T[h].b)||T[h].b==='logs'){n.i=i;n.det=det||n.det;n.poss=n.poss||o.poss;return n;}if(/O/.test(noun(T[h].b))&&/^[ONB]/.test(noun(T[n.h].b)||'N')&&/^(bottle|bowl|box|bag|cup|glass|mug|plate|jar|can|carton|pack|packet|case|tray|basket|bucket|bouquet|tube|vial|tin|pitcher|jug|pot|deck|roll|book|bottle|bowls|boxe|glasse|glasses)s?$/.test(T[h].b)){o.of=n;o.e=n.e;}else o.ofw=T[n.h].b;}}
  return o;}
function start(T,o){let a=o.a;if(T[o.h].up){a=o.h;while(a>o.a&&T[a-1].up)a--;return a;}while(a<o.h&&(DULL.has(T[a].b)||T[a].pn||T[a].b.length>3&&/ly$/.test(T[a].b)))a++;return a;}
/* what a noun phrase is: O an object, C clothing, F furniture, V, A, P a person, S, W, L, N, '' unknown */
function kind(T,o){const h=T[o.h],n=noun(h.b);if(o.h>o.a&&MADE.has(T[o.h-1].b)&&/^[AVP]/.test(n))return 'O';if(o.h>o.a&&/^(door|window|wall|ceiling|floor)$/.test(T[o.h-1].b)&&/^O/.test(n))return 'F';return n;}
function read(x,C){x=String(x||'');const T=toks(x),out=[],Q=[];
  // words in quotation marks, and a heading typed inside a line ("-- INT. LIBRARY - EVENING:"), are read, not handled
  {let q=-1;T.forEach((t,i)=>{if(/^["“”]$/.test(t.pn||'')){if(q>=0){for(let j=q;j<=i;j++)T[j].q=1;q=-1;}else q=i;}});}
  {const m=x.match(/^\W*(?:INT|EXT|I\/E|EST)\b[^:]*(?::|$)/);if(m)T.forEach(t=>{if(t.s<m[0].length)t.q=2;});}
  if(/^\W*(INTERCUT|SPLIT ?SCREEN|SUPER|TITLE|CHYRON|CARD|END (OF )?|BEGIN |MONTAGE|SERIES OF|CUT TO|SMASH|MATCH|FADE|DISSOLVE|BACK TO)\b/.test(x))return [];
  T.forEach((t,i)=>{if(t.b==='can'&&i&&!T[i-1].pn&&(/ing$/.test(T[i-1].b)||/^(a|the|tin|beer|soda|trash|garbage|paint|gas|soup|spray|coffee|his|her|empty|another)$/.test(T[i-1].b)||T[i-1].ps)&&(!T[i+1]||T[i+1].pn||PREP.has(T[i+1].b)||CONJ.has(T[i+1].b))){t.can=1;t.b='jug';}});
  const got=[];const add=(o,cat,why,a,b,use)=>{const s=T[a==null?start(T,o):a].s,e=T[b==null?(o.of?o.of.h:o.h):b];const t=e.ps&&e.ps.length>1?e.t-e.ps.length:e.t;if(got.some(g=>g.s<t&&g.t>s))return;const r={s,t,text:x.slice(s,t),cat,why,use:use||'c',head:one(T[o?o.h:a].b),det:o.det||''};got.push(r);return r;};
  let last=null,held=-1;// the last object named: what "it" is
  const obj=o=>{if(!o||T[o.h].q)return '';const h=T[o.h],k=kind(T,o);if(h.b==='camera'&&(h.up&&o.h===o.a||/^(the )?$/.test(o.det+' ')||o.det==='the'))return '';
    if(C.heads.has(one(h.b))&&!/^[PG]/.test(k||''))return 'O';if(C.who(h)&&o.h===o.a&&!o.det)return '';if(!k)return o.det&&!h.ti&&!ADJ.has(h.b)&&!base(h.b)?'?':'';
    if(o.ofw&&/S/.test(k))return '';if(k[0]==='O'||k[0]==='C')return k[0];if(/^[NSMW]/.test(k)&&o.det&&!o.of) {if(/O/.test(k))return 'O';if(k.includes('C'))return 'C';}return '';};
  const take=(o,why,need,on)=>{const k=obj(o);if(!k||k==='?'&&!need)return;if(k==='C'&&/^(twist|screw|unscrew|pop|crack|uncork)$/.test(why))return;const c=k==='C'?'wardrobe':'props';if(add(o,c,why,null,null,k==='C'&&on?'w':'h')){last=o;held=o.h;}};
  const list=(o,f)=>{for(let g=0;o&&g<6;g++){f(o);let e=o.e;if(T[e]&&(T[e].pn===','||T[e].b==='and')){if(T[e].pn&&T[e+1]&&T[e+1].b==='and')e++;const t=T[e+1];if(!t||t.pn||isV(T,e+1,C)&&!thing(T,e+1)||!(DET.has(t.b)||t.ps||noun(t.b)&&!C.who(t)))break;const n=np(T,e+1,C);if(!n||T[n.e]&&!T[n.e].pn&&isV(T,n.e,C))break;o=n;}else break;}};
  for(let i=0;i<T.length;i++){const t=T[i];if(t.pn||t.q)continue;
    if(/^(it|them)$/.test(t.b))continue;
    const v=isV(T,i,C);
    if(v&&(HANDLE.has(v)||WEAR.has(v)||v==='have')||t.b==='has'){if(T[i-1]&&!T[i-1].pn&&!C.who(T[i-1])&&/^[OFCVLWN]/.test(noun(T[i-1].b))&&/s$|ed$/.test(t.b)&&!/^(have|cover)$/.test(v)&&v!=='has'&&!PRON.has(T[i-1].b)&&!ADV.has(T[i-1].b)&&!PREP.has(T[i-1].b)&&!CONJ.has(T[i-1].b))continue; // "a lantern hangs over the bags": a thing isn't someone
      const wear=WEAR.has(v)||0;let j=i+1,on=0,off=0;while(T[j]&&!T[j].pn&&(PART.has(T[j].b)||ADV.has(T[j].b)||/ly$/.test(T[j].b)&&!noun(T[j].b)||T[j].b==='at'&&/^(flap|dab)$/.test(v))){if(T[j].b==='on'||T[j].b==='off')on=1;j++;}
      if(T[j]&&/^(from|for|through|in)$/.test(T[j].b)&&/^(sip|drink|eat|search|dig|rummage|leaf|flip)$/.test(v))j++;
      if(v==='reach'&&(!T[j]||T[j].b!=='for'))continue;if(v==='reach')j++;
      if(T[j]&&T[j].b==='of'&&/^get|take$/.test(v))continue;
      let y=T[j];
      // "hands him a ticket", "hands Ines the map"
      if(y&&!y.pn&&!y.ps&&(PRON.has(y.b)||y.b==='her'||C.who(y))&&T[j+1]&&!T[j+1].pn&&(DET.has(T[j+1].b)||T[j+1].ps)&&GIVE.has(v)){j++;y=T[j];}
      if(y&&/^(it|them)$/.test(y.b)&&last&&!got.some(g=>g.o===last)&&HANDLE.has(v)){take(last,'handled as "it"');}
      const o=y&&!y.pn&&!PRON.has(y.b)&&np(T,j,C);
      if(o){const body=/^B/.test(kind(T,o)||''),K=kind(T,o)||'';
        list(o,q=>{const k=kind(T,q)||'';if(v==='have'||t.b==='has'){if(/^[OC]/.test(k)&&q.det&&!/^no\b/.test(q.det)&&obj(q))take(q,'has');}else take(q,v,1,wear||on||/^(button|zip|buckle|lace|adjust|tie|knot|remove|loosen|straighten)$/.test(v)||T[q.e]&&/^(on|off)$/.test(T[q.e].b)&&END(T[q.e+1]));});
        // "dips his hand into the bucket", "fills a crate with apples"
        const z=T[o.e];if(z&&!z.pn&&(body&&/^(into|inside|in|to)$/.test(z.b)&&/^(stick|put|dip|shove|push|slip|plunge)$/.test(v)||z.b==='with'&&/^(fill|stuff|wrap|cover|cut|hit|wipe|dry|open|clean|load|pack|smash|break|light|draw|write|dab)$/.test(v))||z&&/^wrapped$/.test(z.b)&&T[o.e+1]&&T[o.e+1].b==='in'){if(z.b==='wrapped')o.e++;const n=np(T,o.e+1,C);if(n)take(n,'used with it');}
        // "stuffs it into a duffel bag", "draws a map on a napkin": what it goes into or onto is handled too
        else if(z&&!z.pn&&/^(into|inside|in|on|onto)$/.test(z.b)&&o.h===o.e-1){const n=np(T,o.e+1,C);if(n&&n.det&&/^O/.test(kind(T,n)||'')&&T[n.h].b!=='camera')take(n,'goes in it');}}
      continue;}
    // worn: "in a raincoat"; used: "with a towel"
    if((t.b==='in'||t.b==='with')&&T[i-1]){const o=np(T,i+1,C);if(o&&!o.of||o&&t.b==='with'){const k=kind(T,o)||'';if(t.b==='in'&&/^C/.test(k)&&!/pocket/.test(T[o.h].b))take(o,'worn',0,1);else if(t.b==='with'&&/^O/.test(k)&&!T[i-1].pn&&(o.det||o.of||/^(fiddle|play|toy|juggle|fidget|mess)$/.test(base(T[i-1].b))))take(o,'used');}}
    // music "on a speaker", "from her phone"
    if((t.b==='on'||t.b==='from'||t.b==='through')&&/\b(plays?|playing|blares?|blasts?|listens?|sings?|singing|music|song)\b/i.test(x.slice(0,t.s))){const o=np(T,i+1,C);if(o&&o.det&&/^O/.test(kind(T,o)||'')&&/^(speakers?|phone|radio|stereo|boombox|laptop|computer|record|turntable|walkman|headphones|earbuds|ipod|tablet|cassette|guitar|piano|violin|harmonica|ukulele)$/.test(T[o.h].b))take(o,'plays the music');}
    // "her helmet's still on"
    if(t.b==='on'&&END(T[i+1])){let a=i-1;while(T[a]&&!T[a].pn&&(ADV.has(T[a].b)||/^(is|are|was)$/.test(T[a].b)))a--;const h=T[a];if(h&&!h.pn&&(a<i-1||h.ps)&&(h.ps||T[a+1]&&AUX.has(T[a+1].b))){let g=a;while(g>0&&!T[g-1].pn&&!DET.has(T[g-1].b))g--;const ps=h.ps;h.ps='';const o=T[g-1]&&POS.has(T[g-1].b)?np(T,g-1,C):null;h.ps=ps;if(o&&o.h===a&&/^[OC]/.test(kind(T,o)||''))take(o,'worn',0,1);}}
    // "letter in hand"
    if(t.b==='in'&&T[i+1]&&/^(hands?|his|her|their|one|both)$/.test(T[i+1].b)&&(/^hands?$/.test(T[i+1].b)||T[i+2]&&/^(hands?|arms|fist|lap)$/.test(T[i+2].b))){let a=i-1;while(a>0&&!T[a-1].pn&&!PREP.has(T[a-1].b)&&!CONJ.has(T[a-1].b)&&!DET.has(T[a-1].b)&&!isV(T,a-1,C)&&!T[a-1].ps)a--;if(!T[a].pn&&a<i){const o=np(T,a,C);if(o&&o.e===i)take(o,'in hand');}}
    if((DET.has(t.b)||t.ps)&&!(T[i-1]&&(DET.has(T[i-1].b)||T[i-1].ps))){const o=np(T,i,C);if(o){const k=kind(T,o)||'';if(/O/.test(k)&&!/^[PGLFB]/.test(k)&&T[o.h].b!=='camera'&&!(held>=0&&!T.slice(held,i).some(z=>/^[.!?]$/.test(z.pn||''))))last=o;
        const nx=T[o.e],nv=nx&&!nx.pn&&isV(T,o.e,C);
        if(nv&&NOISE.has(nv)&&/^O/.test(k)&&o.poss)take(o,'rings');
        // a fragment that shows it: "A small jar of buttons."
        const b4=T[i-1];if((!b4||/^[.!?:]$|^--/.test(b4.pn||''))&&/^(a|an|another|one|his|her)\b/.test(o.det)&&i>0&&k[0]==='O'&&nx&&/^[.,!]$/.test(nx.pn)){let e=o.e,f=0;while(T[e]&&!/^[.!?]$/.test(T[e].pn||'')){if(isV(T,e,C)||T[e].b&&AUX.has(T[e].b))f=1;e++;}if(!f)list(o,q=>{if(/^O/.test(kind(T,q)||''))take(q,'shown');});}}}
  }
  // the set: furniture, and objects that no one in this line touches
  if(!T.every(t=>t.pn||t.up))for(let i=0;i<T.length;i++){const t=T[i],b4=T[i-1];if(t.pn||t.q||b4&&!b4.pn&&(DET.has(b4.b)||b4.ps||(ADJ.has(b4.b)||DULL.has(b4.b))&&!PREP.has(b4.b)))continue;const o=np(T,i,C);if(!o)continue;const h=T[o.h],k=kind(T,o)||'',lone=o.a===o.h;
    if(h.up||h.q||lone&&h.ti&&!(k[0]==='F'&&(!b4||b4.pn)&&many(h.b))||h.b==='camera'||/^no\b/.test(o.det)||FIXED.test(h.b)&&!(o.h>o.a&&/^screens?$/.test(h.b)&&/^[NOF]/.test(noun(T[o.h-1].b))&&!DULL.has(T[o.h-1].b)&&!ADJ.has(T[o.h-1].b)))continue;
    if(!o.det&&(isV(T,o.a,C)||/ly$/.test(T[o.a].b)||base(h.b)&&/s$/.test(h.b)&&b4&&CONJ.has(b4.b)||lone&&!(b4&&PREP.has(b4.b)&&(many(h.b)||/^(tv|television|firewood)$/.test(h.b))||k[0]==='F'&&(!b4||b4.pn)&&many(h.b)&&!isV(T,o.h,C)))) continue;
    if(/^F/.test(k)||/^O/.test(k)&&!/S/.test(k)&&(o.det||/s$/.test(h.b)||h.b==='firewood'))add(o,'setdress',/^F/.test(k)?'part of the set':'no one touches it',null,null,'s');i=Math.max(i,o.h);}
  // words in capitals: the writer points at them, so what they are is enough, but they still have to be something
  const re=/[A-Z][A-Z0-9'’&-]*[A-Z0-9](?:\s+[A-Z][A-Z0-9'’&-]*[A-Z0-9])*/g;let m;
  while((m=re.exec(x))){const s=m.index;if(/[A-Za-z]/.test(x[s-1]||''))continue;let a=T.findIndex(t=>t.s>=s),b=T.length-1;while(b>=0&&T[b].t>s+m[0].length)b--;if(a<0||b<a)continue;
    let run=T.slice(a,b+1);if(run.some(t=>t.q)){ // a song in quotation marks, played or sung
      if(run.every(t=>t.q===1)&&/\b(music|song|plays?|playing|sings?|singing|tune|album|record|speakers?|radio)\b/i.test(x.slice(0,s))&&!/\b(reads?|says?|sign|labell?ed|written)\b/i.test(x.slice(0,s))&&/["“”]\s*$/.test(x.slice(0,s)))add({h:b},'sound','a song',a,b);continue;}
    if(/["”]\s*BY\s*$|["”]\s*$/.test(x.slice(0,s))&&/^BY\b/.test(m[0]))continue;
    if(/\b(sign|board|screen|label|banner|plaque|neon|text|title|card|front|side|door)\b[^.]*(:|\breads?|\bsays?)\s*$/i.test(x.slice(0,s))||/^\s+(sign|banner)\b/.test(x.slice(s+m[0].length)))continue; // words on a sign
    // cut the run where it is not one thing: verbs, small words, a name
    let i=a;while(i<=b){const t=T[i];const v=isV(T,i,C);if(v&&!(DET.has((T[i-1]||{}).b))){if(NOISE.has(v)&&!C.who(T[i+1]||{}))add({h:i},'sound','a sound',i,i);i++;continue;}
      if(t.pn||DET.has(t.b)||PRON.has(t.b)||PREP.has(t.b)||CONJ.has(t.b)||AUX.has(t.b)||ADV.has(t.b)||C.cast.has(t.w.toUpperCase())||TITLES.test(t.b)&&T[i+1]&&T[i+1].pn==='.'){i++;continue;}
      let e=i;while(e<b&&!T[e+1].pn&&!T[e].ps&&!isV(T,e+1,C)&&!DET.has(T[e+1].b)&&!PREP.has(T[e+1].b)&&!CONJ.has(T[e+1].b)&&!AUX.has(T[e+1].b)&&!PRON.has(T[e+1].b)&&!C.cast.has(T[e+1].w.toUpperCase()))e++;
      let h=e;while(h>i&&!noun(T[h].b)&&ADJ.has(T[h].b))h--;const H=T[h],o={a:i,h,e:h+1,det:T[i-1]&&!T[i-1].pn?(T[i-1].ps?'+':DET.has(T[i-1].b)?T[i-1].b:''):''},k=kind(T,o)||'',w1=H.b,nx=T[h+1],pv=T[i-1];
      const next=()=>{i=e+1;};
      if(!o.det&&(i>a&&C.cast.has((T[i-1].w||'').toUpperCase())||e<b&&T[e+1].w&&C.cast.has(T[e+1].w.toUpperCase()))&&!base(w1)){next();continue;} // the rest of a character's name
      if(w1==='camera'&&!(h>i&&CAMS.test(T[h-1].b))){next();continue;}
      const subj=!nx||nx.pn===','||nx.pn==='('||nx&&!nx.pn&&(isV(T,h+1,C)||AUX.has(nx.b)||nx.b==='and'||PREP.has(nx.b));
      if(!o.det&&(C.names.has(w1)||!k&&!ADJ.has(w1)&&!base(w1))&&!(pv&&/^(of|at|in|by|the)$/.test(pv.b||''))&&subj&&!FX.test(w1)&&!SND.test(w1)){add(o,'dayplayers','a person with a name',i,h);next();continue;}
      if(SND.test(w1)&&!/O/.test(C.heads.has(one(w1))?'O':''))add(o,'sound','a sound',i,h);
      else if(FX.test(w1))add(o,'sfx','an effect',i,h);
      else if(/^(blood|bruises?|scars?|wounds?|wigs?|tattoos?|scabs?|makeup)$/.test(w1))add(o,'makeup','on the body',i,h);
      else if(k[0]==='P'||k[0]==='G'){if(!(pv&&/^(of|by|at)$/.test(pv.b||''))||k[0]==='P')add(o,'extras','people',i,h);}
      else if(k[0]==='V')add(o,'vehicles','a vehicle',i,h);
      else if(k[0]==='A')add(o,C.heads.has(one(w1))?'props':'animals',C.heads.has(one(w1))?'the same object':'an animal',i,h);
      else if(k[0]==='C')add(o,'wardrobe','clothing',i,h);
      else if(k[0]==='O'||C.heads.has(one(w1))||/O/.test(k)&&o.det&&!/^[LNB]/.test(k))add(o,'props','an object',i,h);
      else if(k[0]==='F'&&x!==x.toUpperCase())add(o,'setdress','part of the set',i,h);
      next();}
  }
  return got.sort((p,q)=>p.s-q.s);}
/* what the whole script tells: who is in it. lines = action and dialogue, cast = every word of a character's name, in capitals */
function ctx(lines,cast,play){const names=new Set(),seen={};lines.forEach(x=>{const re=/([a-z,;’'"]\s+)([A-Z][a-z]{2,})\b/g;let m;while((m=re.exec(x)))seen[m[2].toLowerCase()]=(seen[m[2].toLowerCase()]||0)+1;});
  Object.keys(seen).forEach(w=>{const n=noun(w);if(!/^[LGNOFVAC]/.test(n)||seen[w]>2)names.add(w);});
  const C={cast,names,heads:new Set(),play:!!play};C.who=t=>!!t&&!t.pn&&!!t.w&&((t.ti||t.up)&&(cast.has(t.w.toUpperCase())||names.has(t.b)&&t.ti)&&!DET.has(t.b));return C;}
/* The whole script, read twice: first what is handled and what is worn anywhere, then every line with that known. So an object that someone
   handles in one scene is a prop in all of them, and clothing taken out of a drawer is Wardrobe when someone wears it, else a prop.
   lines: [{x, ...}]; props: words already tagged as props. Gives a list per line. What was read is kept until the characters or names change. */
let KEY='',KEPT=new Map();
// what tells one thing from another of its kind: a tool box isn't the box, but an old lantern is the lantern
const core=x=>x.toLowerCase().split(/[\s-]+/).filter((w,i,L)=>i===L.length-1||!DULL.has(w)&&!ADJ.has(w)).map(one).join(' ');
function scan(lines,C,props){const sig=[...C.cast].sort().join()+'|'+[...C.names].sort().join();if(sig!==KEY||KEPT.size>20000){KEY=sig;KEPT=new Map();}
  const get=x=>{const k=C.sig+'|'+x;let r=KEPT.get(k);if(!r)KEPT.set(k,r=read(x,C));return r;};
  C.heads=new Set();C.sig='';const A=lines.map(l=>get(l.x)),held=new Set([...(props||[])].map(w=>one(w.toLowerCase().split(/[\s-]+/).pop()))),worn=new Set(),names=new Set([...(props||[])].map(core));
  A.forEach(R=>R.forEach(g=>{if(g.cat==='props'){held.add(g.head);names.add(core(g.text));}if(g.cat==='wardrobe'&&g.use!=='h')worn.add(g.head);}));
  // a wooden heron is a prop, so "the heron" is too: only words that mean something else on their own need a second reading
  const odd=[...held].filter(w=>w&&!/^[OCPGFL]/.test(noun(w)));if(odd.length){C.heads=new Set(odd);C.sig=odd.sort().join();const re=new RegExp('\\b('+odd.map(w=>w.replace(/[^a-z-]/g,'.')).join('|')+')s?\\b','i');lines.forEach((l,i)=>{if(re.test(l.x))A[i]=get(l.x);});}
  return A.map(R=>R.map(g=>g.cat==='setdress'&&g.use==='s'&&held.has(g.head)&&(names.has(core(g.text))||!/\s/.test(core(g.text)))&&g.why!=='part of the set'?Object.assign({},g,{cat:'props'}):g.cat==='wardrobe'&&g.use==='h'&&!worn.has(g.head)?Object.assign({},g,{cat:'props'}):g));}
root.Spot={read,scan,ctx,noun,base,one};
if(typeof module!=='undefined')module.exports=root.Spot;
})(typeof window!=='undefined'?window:globalThis);
