"""Builds spot-words.js: what common English words are (WordNet 3.1), for the spotting in spot.js. Run: npm i wordnet-db; pip install wordfreq; python3 genwords.py node_modules/wordnet-db/dict ../../spot-words.js"""
import sys,re,collections
from wordfreq import zipf_frequency as Z
D=sys.argv[1]
def data(pos):
  o={}
  for l in open(f'{D}/data.{pos}',encoding='latin1'):
    if l[0]==' ':continue
    f=l.split(' | ')[0].split();n=int(f[3],16);w=[f[4+2*i].lower() for i in range(n)];p=4+2*n;c=int(f[p]);h=[]
    for i in range(c):
      s,off,ps,_=f[p+1+4*i:p+5+4*i]
      if s in('@','@i') and ps==pos[0]:h.append(off)
    o[f[0]]=(int(f[1]),w,h)
  return o
def index(pos):
  o={}
  for l in open(f'{D}/index.{pos}',encoding='latin1'):
    if l[0]==' ':continue
    f=l.split();k=int(f[2]);o[f[0]]=(f[-k:],int(f[-k-1]))
  return o
N,NI,VB,VI=data('noun'),index('noun'),data('verb'),index('verb')
AI,RI=index('adj'),index('adv')
cnt={}
for l in open(f'{D}/index.sense',encoding='latin1'):
  f=l.split();k=f[0];w,r=k.split('%');cnt[(w,r[0],f[1])]=int(f[3])
def off(w,s=1):return NI[w][0][s-1]
def chain(o,seen=None):
  out=[];q=[o];S=set()
  while q:
    x=q.pop(0)
    if x in S:continue
    S.add(x);out.append(x);q+=N[x][2]
  return out
def root(*ws):
  r=set()
  for w in ws:
    w,s=(w.split('#')+['1'])[:2];r.add(off(w,int(s)))
  return r
def find(word,pred):
  for o in NI[word][0]:
    if pred(o):return o
import json
lex=lambda o:N[o][0] # 5 animal 6 artifact 8 body 13 food 14 group 15 location 18 person 19 phenomenon 20 plant 21 possession 27 substance 10 communication 17 object 11 event 4 act
def has(o,names):
  return any(any(w in names for w in N[x][1]) for x in chain(o))
CL={'clothing','footwear','headdress','eyeglasses','sunglasses','spectacles'}
JW={'jewelry','jewellery'}
VE={'vehicle','craft'}
PL={'structure','building','room','way','area','facility','excavation','establishment','housing','passage','passageway','opening','track'}
FU={'furniture','furnishing','floor_covering','floor_cover','plumbing_fixture','fixture','home_appliance','white_goods','window','screen','supporting_structure','partition','wall','curtain','blind','shutter','movable_barrier','barrier','door','heater','fireplace','board','display','sign','electronic_equipment#'}
SM={'container','tool','implement','device','instrument','equipment','weapon','toy','plaything','paper','sheet','card','decoration','covering','fabric','rod','stick','article','ware','commodity','consumer_goods','creation','drug','medicine'}
DO={'document','written_document','writing','book','publication','letter','missive','text','piece_of_writing','written_communication','card','ticket','list','photograph','photo','picture','newspaper','map','note','written_record','record'}
SO={'sound','noise','auditory_communication','sound_property'}
WX={'atmospheric_phenomenon','weather','fire','combustion','flame','smoke','precipitation','explosion','burning','lightning'}
MU={'music','musical_composition','song','show','movie','film','broadcast','program'}
def typ(o,w):
  L=lex(o)
  if L==18:return 'P'
  if L==14:return 'G' if has(o,{'people','gathering','assemblage','organization','social_group'}) else 'N'
  if L==5:return 'A' if not has(o,{'person'}) else 'P'
  if L==8:return 'B'
  if L==13:return 'O'
  if L==20:return 'O' if has(o,{'flower','fruit','vegetable','edible_fruit','herb','plant_organ','succulent'}) else 'N'
  if L==6 or L==17:
    if has(o,CL):return 'C'
    if has(o,JW):return 'O'
    if has(o,VE):return 'V'
    if L==17:
      return 'O' if has(o,{'fruit','seed','rock','stone','nut'}) else 'L'
    # furniture and what's fixed, before places
    if has(o,FU):return 'F'
    if has(o,PL):return 'L'
    if has(o,{'part','region','surface','line','level','block','layer','way','instrumentation#'}) and not has(o,SM):return 'N'
    return 'O' if has(o,SM|{'instrumentality'}) else 'N'
  if L==27:return 'O' if has(o,{'paper','beverage','drug','medicine','oil','perfume','fuel','wood','soap'}) else 'N'
  if L==21:return 'O' if has(o,{'currency','money','cash','coin'}) else 'N'
  if L==10:
    if has(o,MU):return 'M'
    if has(o,DO):return 'O'
    return 'S' if has(o,SO) else 'N'
  if L in(11,4,7,9,12):
    if has(o,SO):return 'S'
    if has(o,WX):return 'W'
    return 'N'
  if L==19:return 'W' if has(o,WX) else 'N'
  if L==15:return 'L'
  return 'N'
out={}
for w,(ss,_) in NI.items():
  if '_' in w or '-' in w or not re.fullmatch(r"[a-z][a-z'-]+",w) or len(w)<3 and w not in('tv',):continue
  if Z(w,'en')<2.35:continue
  c=[];
  for i,o in enumerate(ss[:8]):
    c.append((cnt.get((w,'1',o),0)+ (1.2 if i==0 else .4 if i==1 else .15),typ(o,w)))
  tot=sum(x for x,_ in c);t=collections.OrderedDict()
  for x,y in c:t[y]=t.get(y,0)+x
  first=max(t,key=t.get) if tot>4 else c[0][1]
  alt=''.join(k for k,v in t.items() if k!=first and k!='N' and (v/tot>=.12) and k in 'OCFVAPLSW')
  out[w]=first+alt
nv={}
for w,(ss,_) in VI.items():
  if '_' in w or not re.fullmatch(r"[a-z-]+",w) or Z(w,'en')<2.3:continue
  c=sum(cnt.get((w,'2',o),0) for o in ss);n=sum(cnt.get((w,'1',o),0) for o in NI.get(w,([],0))[0])
  nv[w]=(c,n,ss)
def vh(o,S=None):
  r=set(VB[o][1]);q=list(VB[o][2]);s=set()
  while q:
    x=q.pop()
    if x in s:continue
    s.add(x);r|=set(VB[x][1]);q+=VB[x][2]
  return r
snd=sorted(w for w,(c,n,ss) in nv.items() if any('sound' in vh(o)|set() and 'go' in vh(o) for o in ss[:3]))
vs=sorted(nv);
adj=sorted(w for w in AI if re.fullmatch(r'[a-z-]+',w) and Z(w,'en')>=2.6 and (w not in out or sum(cnt.get((w,x,o),0) for x in '35' for o in AI[w][0])>sum(cnt.get((w,'1',o),0) for o in NI[w][0])))
exc={}
d={'n':out,'v':vs,'a':adj,'s':snd};n=d['n']
# common props, garments and furniture whose first meaning in WordNet is something else
fix={'O':'food shaker package perfume radio stereo boombox kit envelope clipping bill bills change deck mug napkin coaster toaster rope sharpie peas pea kiwi rake lamp flashlight lunchbox thermos remote tray cards dice wallet purse briefcase backpack duffel nametag badge keycard microphone earbuds headphones earphones charger laptop tablet ipad binder clipboard notepad notebook folder tissue tissues lollipop popsicle burger sandwich pizza cereal soda beer wine whiskey vodka champagne cocktail drink syringe bandage crutch crutches wheelchair cane skateboard racket bat ball football basketball frisbee doll balloon balloons gift present wrench drill screwdriver pliers shovel broom mop bucket sponge matchbook matches ashtray vape joint blowtorch chainsaw crowbar walkie-talkie megaphone trophy medal ribbon stapler scissors stopwatch compass binoculars telescope map ticket passport receipt invoice check envelope postcard diary journal script poster flyer brochure menu blanket pillow towel suitcase luggage tote snack fries donut doughnut cupcake cake pie cookie cookies orange apple banana lemon onion succulent bouquet rose roses candle lantern pills pill inhaler thermometer stethoscope guitar violin ukulele harmonica bong pipe canteen leash collar muzzle urn casket ornament snowglobe',
'C':'crewneck sweatpants hoodie sweatshirt jersey tee t-shirt tank leggings joggers sneakers heels flip-flops beanie tuxedo gown robe pajamas slippers uniform apron poncho parka blazer sunglasses glasses hat cap helmet mask gloves mittens scarf tie bowtie suspenders bra underwear boxers socks tights corset cape costume wedding-dress',
'F':'tv shutter shutters counter counters bench benches table tables shade shades counter crate-stand trunk board piano elevator window windows television tv drawer couch sofa ottoman nightstand dresser bookcase bookshelf whiteboard chalkboard blackboard projector jukebox refrigerator fridge stove oven microwave dishwasher sink bathtub toilet mirror treadmill',
'N':'engine rail railing seawall lens jib crane reef reefs stand clothes clothing punch sleeve sleeves pocket pockets collar hand hands head lap page pages view game cover fire light lights lighting attention look stairs way step steps breath time turn power control place seat kiss smile laugh wave word words name button buttons zipper music water ring string strap silence call break chance shot aim label point back body bodies text'}
for k,v in fix.items():
  for w in v.split():
    if k=='N': n[w]='N'
    else: n[w]=k+''.join(c for c in n.get(w,'') if c not in k+'N' and c in 'OF' and k!='C')
n['arms']='B';n['arm']='B'
for w in 'can still change led act art return present original round felt led title simple safe daily writing internet forget limited product trump laws equipment royal fund budget edition helping produce software net shoot initial fuel joint mix live drama sub max fake falls literature serving spoke assembly aside register empty resolution weekly constitution panel roof paint license brief grab facing hanging wheel wheels monthly relief heading sharp circuit gear publication legend output index root trap spin satellite innovation cure bones listing footage arsenal treaty slide stopping franchise editing gather trigger alpha export transactions implement transit dose beta patent cancel vintage gospel chuck spirits casting timeline combine provisions chains import setup myth bud compact cheat nude starter adaptation crude spelling organs linux acoustic mandate portable brakes brake generator soundtrack sensor paragraph lineup headline settle add lower upper upstairs stocks dam barrier skid sash pave overall mac mini threads tails weeds slip stays tail technical electric launch sam carrier well will work must system law means history saw special club press drive review natural release pick die base mine specific gas cross positive link extra scene annual insurance basic pop protection fell cent target connection frank guide web mention flat express schedule pack twenty chain measure draft graph plot branch mess pattern creation secondary fantasy introduction lift criticism server covering plain inspiration reverse flood swing shake terminal bite estimate backing punk grid grain resolve lease yield scratch vertical tackle screening stake beam blank pile cam nutrition fixing concentrate cooling invention supplement resignation offset probe sequel correction float bloom dial confession zip scroll hook hooks windshield knuckles knuckle act acts trigger volume motor machinery hardware kind exhaust pier shaft crank mute bass beat counting feature fashion report minutes local art blog policy'.split():n[w]='N'
for w in 'stools stool cradle crib pew'.split():n[w]='F'
for w in 'elevator seawall dam pave stair hoop weir derrick'.split():n[w]='L'
for w in 'train subway tram trailer-truck boat ship plane'.split():n[w]='V'
for w in 'case glass chalk brush iron charger spray hammer jar cane tray crystal necklace bracelet'.split():n[w]='O'
n['table']='F';n['tables']='F';n['piece']='NO';n['pieces']='N';n['glasses']='CO';n['collar']='N';n['hands']='B';n['hand']='B';n['head']='B';n['ring']='OS';n['story']='O';n['page']='N';n['sheet']='O';n['speaker']='O';n['mirror']='FO';n['drink']='O';n['pages']='O';n['text']='N'
s='/* Built by design/harness/genwords.py; do not edit by hand. What common English words are, from WordNet 3.1.\n   WordNet 3.1 Copyright 2011 by Princeton University. All rights reserved. THIS SOFTWARE AND DATABASE IS PROVIDED "AS IS" AND PRINCETON UNIVERSITY MAKES NO REPRESENTATIONS OR WARRANTIES, EXPRESS OR IMPLIED.\n   Letters: O object, C clothing, F furniture and fixtures, V vehicle, A animal, P person, G people, B body, L place, S sound, M music or film, W weather and fire, N none of these. */\n'
g={}
for w,t in n.items(): g.setdefault(t,[]).append(w)
s+="(function(r){const n={},g="+json.dumps({k:' '.join(sorted(v)) for k,v in g.items()},separators=(',',':'))+";for(const k in g)for(const w of g[k].split(' '))n[w]=k;r.SPOT_WORDS={n,v:"+json.dumps(' '.join(d['v']))+",a:"+json.dumps(' '.join(d['a']))+",s:"+json.dumps(' '.join(d['s']))+"};})(typeof window!=='undefined'?window:globalThis);\n"
open(sys.argv[2],'w').write(s);print(len(s))
