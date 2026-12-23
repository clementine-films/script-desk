# Prompt 7 samples: TV, multi-cam, stage play, Fountain marks, a shooting script, dual dialogue, and Final Draft / PDF pairs.
# All invented. PDFs are drawn on the usual screenplay columns. Needs: pip install reportlab
import random, re, textwrap
from xml.sax.saxutils import escape
from reportlab.pdfgen import canvas
W={'h':60,'a':60,'c':38,'d':35,'p':26,'tr':60,'act':60,'sm':60,'cl':60}
X={'h':108,'a':108,'c':266,'d':180,'p':223}
FT={'h':'Scene Heading','a':'Action','c':'Character','d':'Dialogue','p':'Parenthetical','tr':'Transition','act':'New Act','end':'End of Act','cl':'Cast List','sh':'Shot','g':'General'}
def lay(S,R=54,newact=True,dbl=False,widow=True):
    """pages: list of [(row,x,text,right)]; also the page of each element and its first row"""
    pages=[[]];row=0;pos=[]
    def nxt():
        nonlocal row;pages.append([]);row=0
    i=0
    while i<len(S):
        t,x=S[i][:2];o=S[i][2] if len(S[i])>2 else {}
        k='act' if t=='end' else 'a' if t in('sh','g') else t
        if t=='act' and newact and pages[-1]: nxt()
        if t=='dual':
            row+=1 if row else 0;cols=[]
            for sd,sp in enumerate(x):
                L=[(158+216*sd,sp[0])]
                for q in sp[1:]:
                    for ln in textwrap.wrap(q,18 if q[0]=='(' else 26):L.append(((130 if q[0]=='(' else 108)+216*sd,ln))
                cols.append(L)
            h=max(map(len,cols))
            if row+h>R:nxt()
            pos.append((len(pages),row))
            for L in cols:
                for j,(a,b) in enumerate(L):pages[-1].append((row+j,a,b,None))
            row+=h;i+=1;continue
        gap=0 if not row else 2 if k in('h','act') else (1 if dbl else 0) if k in('d','p') else 1
        L=textwrap.wrap(x,W[k]);n=len(L)
        need=n if k!='h' else 3
        if k=='c':need=2
        if row+gap+min(need,3)>R:
            nxt();gap=0
        row+=gap;pos.append((len(pages),row))
        for j,ln in enumerate(L):
            if row>=R:
                if k=='d':pages[-1].append((R,266,'(MORE)',None))
                nxt()
                if k=='d':pages[-1].append((0,266,S[i-1][1]+" (CONT'D)",None));row=1
            xx=X.get(k);
            if k in('act','sm','cl') or o.get('c'):xx=324-len(ln)*3.6
            if k=='tr':xx=540-len(ln)*7.2
            pages[-1].append((row,xx,ln,o.get('num') if k=='h' and j==0 else None));row+=(2 if dbl and k=='d' and j<n-1 else 1)
        i+=1
    return pages,pos
def pdf(fn,S,title=None,shoot=False,front=None,**k):
    pages,pos=lay(S,**k);c=canvas.Canvas(fn,pagesize=(612,792));c.setFont('Courier',12)
    for fp in ([title] if title else [])+(front or []):
        for j,l in enumerate(fp):c.setFont('Courier',12);c.drawCentredString(306,500-j*24,l)
        c.showPage()
    cur=None
    for p,L in enumerate(pages):
        c.setFont('Courier',12)
        if p:c.drawRightString(540,750,f'{p+1}.')
        if shoot and p and cur and not(L and L[0][3]):c.drawString(54,732,cur);c.drawString(108,732,'CONTINUED:'+(' (2)' if p%2 else ''));c.drawString(552,732,cur)
        for r,x,t,num in L:
            y=(708 if shoot else 720)-r*12
            c.drawString(x,y,t)
            if num:c.drawRightString(96,y,num);c.drawString(552,y,num);cur=num
        if shoot and p<len(pages)-1:c.drawRightString(540,44,'(CONTINUED)')
        c.showPage()
    c.save();return pages,pos
def fdx(fn,S,title=(),pos=None,R=54,nums=False):
    o=['<?xml version="1.0" encoding="UTF-8" standalone="no" ?>','<FinalDraft DocumentType="Script" Template="No" Version="5">','<Content>']
    for i,e in enumerate(S):
        t,x=e[:2];a=e[2] if len(e)>2 else {}
        if t=='dual':
            o.append('<Paragraph><DualDialogue>')
            for sp in x:
                o.append(f'<Paragraph Type="Character"><Text>{escape(sp[0])}</Text></Paragraph>')
                for q in sp[1:]:o.append(f'<Paragraph Type="{"Parenthetical" if q[0]=="(" else "Dialogue"}"><Text>{escape(q)}</Text></Paragraph>')
            o.append('</DualDialogue></Paragraph>');continue
        at=f' Number="{a["num"]}"' if a.get('num') and nums else ''
        if t=='act':at+=' StartsNewPage="Yes"'
        sp=''
        if t=='h' and pos:
            nx=next((pos[j] for j in range(i+1,len(S)) if S[j][0]=='h'),None);ln=round((((nx[0]-pos[i][0])*R+nx[1]-pos[i][1]) if nx else 10)*8/R) or 1
            sp=f'<SceneProperties Length="{(str(ln//8)+" ") if ln>=8 else ""}{str(ln%8)+"/8" if ln%8 else ""}" Page="{pos[i][0]}" Title=""><Summary><Paragraph Alignment="Left"><Text>{escape(a.get("syn",""))}</Text></Paragraph></Summary></SceneProperties>'
        if t=='h' and not pos and a.get('syn'):sp=f'<SceneProperties Title=""><Summary><Paragraph Alignment="Left"><Text>{escape(a["syn"])}</Text></Paragraph></Summary></SceneProperties>'
        note='<ScriptNote ID="1" Name="note"><Paragraph><Text>A private note that is not script text</Text></Paragraph></ScriptNote>' if a.get('note') else ''
        if a.get('b'):p=x.partition(a['b']);tx=f'<Text>{escape(p[0])}</Text><Text Style="Bold">{escape(p[1])}</Text><Text>{escape(p[2])}</Text>'
        else:tx=f'<Text>{escape(x)}</Text>'
        o.append(f'<Paragraph Type="{a.get("type") or FT[t]}"{at}>{sp}{note}{tx}</Paragraph>')
    o.append('</Content>')
    if title:o.append('<TitlePage><Content>'+''.join(f'<Paragraph Alignment="Center"><Text>{escape(l)}</Text></Paragraph>' for l in ['','']+list(title))+'</Content></TitlePage>')
    o.append('</FinalDraft>');open(fn,'w').write('\n'.join(o))
def fnt(fn,S,head,dbl=False,mark=lambda t,x:f'>{x}<'):
    o=[head.rstrip('\n'),''] if head else []
    pv=None
    for e in S:
        t,x=e[:2]
        if t in('d','p') and not dbl:
            o.append(x)
        else:
            if o and o[-1]!='':o.append('')
            o.append(mark(t,x) if t in('act','end') else x)
    open(fn,'w').write('\n'.join(o)+'\n')
# --- from a plain fountain sample, for the PDF / FDX pairs of the film samples
def read(fn,numd=False):
    S=[];L=open(fn).read().split('\n');i=0
    while i<len(L) and L[i].strip():i+=1
    pb=True;last=None;n=0
    for s in L[i:]:
        s=s.strip()
        if not s:pb=True;continue
        m=re.match(r'^(?:(\d+[A-Z]*)\s+)?((?:INT|EXT)\..*?)(?:\s+(\d+[A-Z]*))?$',s);mm=re.match(r'^(?:(\d+)\s+)?((?:MONTAGE|SERIES OF SHOTS) - .*?)(?:\s+(\d+))?$',s)
        if pb and (m or mm):m=m or mm;S.append(['h',m[2],{'num':m[1] or ''}])
        elif pb and s.endswith((' TO:','FADE OUT.')):S.append(['tr',s])
        elif pb and s==s.upper() and len(s)<40 and not re.search(r'[.!?:]$',s) and re.search('[A-Z]',s):S.append(['c',s])
        elif not pb and last in('c','d','p'):S.append(['p' if s[0]=='(' else 'd',s])
        elif not pb and last=='a' and not s.startswith('--'):S[-1][1]+=' '+s
        else:S.append(['a',s])
        pb=False;last=S[-1][0]
    return S
D='samples/'
LT=read(D+'low-tide-motel-num.fountain');pg,pos=pdf(D+'low-tide-motel.pdf',LT,['LOW TIDE MOTEL','Written by','Dana Reyes']);fdx(D+'low-tide-motel.fdx',LT,['Low Tide Motel','Written by','Dana Reyes'],nums=True)
# --- Harbor Line, single-cam TV
def harbor(n):
    a=[('act','TEASER'),('h','EXT. HARBOR - DAWN'),('a','Cranes swing over the container yard. NADIA COLE (38) walks the seawall with a radio.'),('c','NADIA'),('d','Tell the pilot boat to hold.'),
       ('h','INT. HARBORMASTER OFFICE - CONTINUOUS'),('a','WES (50s) watches the radar. A blip drifts where nothing should be.'),('c','WES'),('p','(into radio)'),('d','That berth has been empty since March.'),('end','END OF TEASER'),
       ('act','ACT ONE'),('tr','FADE IN:'),('h','INT. CUSTOMS SHED - DAY'),('a','Rows of sealed crates. Nadia reads a manifest that stops halfway down the page.'),('c','NADIA'),('d','Half of this is missing.'),('c','INSPECTOR BELL'),('d','Half of it was never here.'),
       ('h','EXT. PIER NINE - NIGHT'),('a','A forklift idles with nobody in the seat. Its lights sweep the water.'),('c','WES'),('d','Nadia. Get back from the edge.'),('end','END OF ACT ONE'),
       ('act','ACT TWO'),('h','INT. NADIA\'S CAR - NIGHT'),('a','Rain. The manifest on the passenger seat, circled in red.'),('c','NADIA'),('d','Berth nine. It was always berth nine.'),('end','END OF ACT TWO'),
       ('act','TAG'),('h','EXT. HARBOR - DAWN'),('a','The empty berth. A single crate, open.'),('end','THE END')]
    return a if n==101 else [x if x[0]!='h' else ('h',x[1].replace('HARBOR - DAWN','HARBOR - DAY')) for x in a]
for n,t in((101,'Pilot'),(102,'Manifest')):
    S=harbor(n);fnt(D+f'harbor-line-{n}.fountain',S,f'Title:\n    _**HARBOR LINE**_\n    Episode {n} "{t}"\nCredit: Written by\nAuthor: Ines Okafor\nDraft date: 12/1/2026')
    tp=['HARBOR LINE',f'Episode {n}',f'"{t}"','Written by','Ines Okafor'];_,ps=pdf(D+f'harbor-line-{n}.pdf',S,tp);fdx(D+f'harbor-line-{n}.fdx',S,tp,ps)
# --- Corner Booth, multi-cam: double spaced, lettered scenes, cast lists, script days
CB=[('act','COLD OPEN'),('sm','SCENE A'),('h','INT. CORNER BOOTH DINER - DAY (DAY 1)'),('cl','(MARGE, DEV, PATTY, EXTRAS)'),('a','MARGE WIPES THE COUNTER. DEV SLUMPS INTO THE BOOTH.'),('c','MARGE'),('d','You look like the meatloaf.'),('c','DEV'),('p','(beat)'),('d','The meatloaf slept.'),('c','MARGE'),('d','That meatloaf has been awake since Tuesday and it is doing better than you are.'),
    ('act','ACT ONE'),('sm','SCENE B'),('h','INT. CORNER BOOTH DINER - NIGHT (NIGHT 1)'),('cl','(MARGE, DEV)'),('a','THE SIGN IS OFF.'),('c','DEV'),('d','I quit my job.'),('c','MARGE'),('d','Which one?'),('c','DEV'),('d','All of them.'),
    ('sm','SCENE C'),('h','INT. DEV\'S APARTMENT - DAY (DAY 2)'),('cl','(DEV, PATTY)'),('a','PATTY PACKS A BOX.'),('c','PATTY'),('d','Is this lamp yours or mine?'),('c','DEV'),('d','It is the diner\'s.'),('end','END OF ACT ONE')]
fnt(D+'corner-booth.fountain',CB,'Title: CORNER BOOTH\nEpisode: 204 - "The Quitter"\nAuthor: Lou Ferrante',dbl=True,mark=lambda t,x:x)
tp=['CORNER BOOTH','Episode 204','"The Quitter"'];_,ps=pdf(D+'corner-booth.pdf',CB,tp,dbl=True);fdx(D+'corner-booth.fdx',[('g',x[1]) if x[0]=='sm' else x for x in CB],tp)
# --- The Lighthouse Keepers, a stage play with no title keys
open(D+'lighthouse-keepers.txt','w').write('''THE LIGHTHOUSE KEEPERS

A Play in Two Acts

by

Rosa Whitlock


CHARACTERS

EDITH, 60s, the keeper
THOMAS, 30s, her son
THE INSPECTOR, 50s

SETTING: The lamp room of a lighthouse. A narrow stair.

TIME: November, 1931.


ACT ONE

SCENE 1

(The lamp room. Night. EDITH trims the wick. Wind.)

EDITH.
You left the stair door open.

THOMAS.
It was open when I came up.

EDITH.
(without turning)
Then the wind has learned to use a handle.

(THOMAS crosses to the window. He does not look at her.)

THOMAS.
There's a boat.

SCENE 2

(Morning. The lamp is out.)

EDITH: He came in the dark and he will leave in the dark.

THE INSPECTOR: (removing his gloves) Madam, I have been here since six.

EDITH: Then you have seen the worst of it.

THOMAS: She means the coffee.

ACT TWO

SCENE 1

(The same. A year later.)

THOMAS.
Mother?

(Silence.)

EDITH.
I'm counting.

END OF PLAY
''')
PL=[('act','ACT ONE'),('sm','SCENE 1'),('a','(The lamp room. Night. EDITH trims the wick.)'),('c','EDITH'),('d','You left the stair door open.'),('c','THOMAS'),('d','It was open when I came up, and it will be open when I go down.'),('a','(THOMAS crosses to the window.)'),('c','EDITH'),('p','(without turning)'),('d','Then the wind has learned to use a handle.'),('act','ACT TWO'),('sm','SCENE 1'),('c','THOMAS'),('d','Mother?'),('c','EDITH'),('d','I am counting.')]
pdf(D+'lighthouse-keepers.pdf',PL,['THE LIGHTHOUSE KEEPERS','by','Rosa Whitlock'],front=[['CHARACTERS','EDITH, 60s, the keeper','THOMAS, 30s, her son']])
# --- every Fountain mark
open(D+'every-mark.fountain','w').write('''Draft date: 3 December 2026
Contact:
    Clem Vane
    212 555 0100
Author: Clem Vane
Title:
    **THE LAST
    FERRY HOME**

# ACT ONE

= Two sisters miss the boat.

>ACT ONE<

int. ferry terminal - night

A **RED SUITCASE** sits by the *last* bench. The board reads _CANCELLED_. [[Check the board with the port]]

/* This whole
paragraph is cut
for now */

ANA
Did you see it go?

BEA ^
(not looking)
I saw it not come back.

@McAVOY
Terminal's closing.

~The boat goes out, the boat comes in
~And nobody knows my name

!SMASH THE GLASS is written on the alarm.

.SNIPER SCOPE POV #7A#

She breathes \\*slowly\\*.

> THE BOARD GOES DARK <

===

INT./EXT. ANA'S CAR - DAWN #8#

> CUT TO BLACK.

> THE END <
''')
# --- a shooting script: numbers both sides, CONTINUED with numbers, A12, 12A, 112AA
random.seed(4);SH=[];NUM=['11','A12','12','12A','112AA','113']
for k,n in enumerate(NUM):
    SH.append(['h',['INT. PRESS ROOM - NIGHT','EXT. LOADING DOCK - NIGHT','INT. STAIRWELL - NIGHT','INT. ROOF ACCESS - NIGHT','EXT. ROOF - DAWN','INT. PRESS ROOM - DAY'][k],{'num':n}])
    for q in range(9 if k in(0,2,4) else 3):SH+=[['a',f'The presses run. Sheet {k}{q} comes off the line and nobody reads it, not even the man paid to stack it.'],['c',['OSCAR','LENA'][q%2]],['d',f'That is number {["one","two","three","four","five","six","seven","eight","nine"][q]} tonight, and the ink is still wet on it.']]
pdf(D+'shooting-script.pdf',SH,['NIGHT EDITION','Written by','Omar Vance'],shoot=True)
# --- dual dialogue in a PDF and a Final Draft file
DU=[('h','INT. KITCHEN - NIGHT'),('a','June and Mara stand on either side of the sink.'),('dual',[['JUNE','I told you to call him before the weekend and you said you had.'],['MARA','(over her)','I did call him. He never picks up.']]),('a','A plate breaks.'),('c','JUNE'),('d','That was hers.'),('dual',[['MARA',"Don't."],['JUNE',"I wasn't going to say anything at all, I was going to pick it up."]]),('h','EXT. PORCH - NIGHT'),('a','Quiet.')]
_,ps=pdf(D+'dual.pdf',DU,['TWO SINKS']);fdx(D+'dual.fdx',DU,['TWO SINKS'])
# --- Final Draft paragraph types, notes, summaries, bold
fdx(D+'types.fdx',[('g','COLD OPEN',{'type':'Cold Opening'}),('h','INT. STUDIO - DAY',{'syn':'Rae loses the tape.','note':1}),('a','RAE holds up a TAPE.',{'b':'TAPE'}),('sh','CLOSE ON THE TAPE'),('c','RAE'),('d','Gone.'),('g','La la la',{'type':'Singing'}),('tr','CUT TO:'),('act','ACT ONE'),('h','INT. HALL - DAY'),('cl','(RAE, GUS)'),('a','Gus runs.'),('end','END OF ACT ONE'),('g','A plain general line.')],['BLUE HOUR','Episode 6: "Tape"'])
# --- a full-length film, laid out with Final Draft's own habits (MORE / CONT'D, 55 lines), its pages stored in the FDX
random.seed(11);LONG=[];SETS=['TRUCK CAB','WEIGH STATION','DINER','MOTEL ROOM','LOADING BAY','GAS STATION','BUS DEPOT','FIELD OFFICE'];W1='the road runs flat and the radio talks to nobody while she counts the mile markers under her breath and the rain keeps its own time against the glass of a cab that has seen better years'.split()
def words(a,b):s=' '.join(random.choice(W1) for _ in range(random.randint(a,b)));return s[0].upper()+s[1:]+'.'
for k in range(118):
    LONG.append(['h',f"{random.choice(['INT.','EXT.'])} {random.choice(SETS)} - {random.choice(['DAY','NIGHT','DAWN'])}",{'num':str(k+1)}])
    for q in range(random.randint(2,9)):
        if random.random()<.45:LONG.append(['a',words(8,55)])
        else:
            LONG.append(['c',random.choice(['RUTH','CAL','DISPATCH','OLD MAN'])]);
            if random.random()<.2:LONG.append(['p','(quietly)'])
            LONG.append(['d',words(3,45)])
_,ps=pdf(D+'long-road.pdf',LONG,['LONG ROAD'],R=55);fdx(D+'long-road.fdx',LONG,['LONG ROAD'],ps,55,nums=True);fdx(D+'long-road-nopages.fdx',LONG,['LONG ROAD'],None,55,nums=True)
print('long road',ps[-1][0],'pages')
