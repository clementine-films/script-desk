# TV 2: a made-up multi-cam episode (Fern & Sons, 103), typed every common way. Double-spaced PDF and Final Draft, text, Fountain; the act and scene at the top of each PDF page.
import re, textwrap
from xml.sax.saxutils import escape
from reportlab.pdfgen import canvas
D='samples/'
S=[('act','COLD OPEN'),('sm','SCENE A'),('h','INT. FERN & SONS FLOWER SHOP - DAY'),('cl','(RUTH, OSCAR, MR. PELL)'),('a','RUTH TRIMS A ROSE. OSCAR ENTERS WITH A LADDER.'),
 ('c','RUTH'),('d','You were supposed to bring the van.'),('c','OSCAR'),('p','(proud)'),('d','I brought the part of the van that still works.'),('se','SFX: SHOP BELL RINGS'),('a','MR. PELL ENTERS.'),('c','MR. PELL'),('d','Is this the line for complaints, or is that the ladder?'),
 ('c','RUTH (to camera)'),('d','Every single morning.'),('end','END OF COLD OPEN'),
 ('act','ACT ONE'),('sm','SCENE B'),('h','INT. FERN & SONS FLOWER SHOP - LATER'),('cl','(RUTH, OSCAR, JUNIE, EXTRAS)'),('a','CUSTOMERS CROWD THE COUNTER. JUNIE CARRIES A VASE. OSCAR IS UP THE LADDER.')]
T=[('JUNIE','Two dozen lilies, and he wants them to look like they are sorry.'),('RUTH','Lilies always look sorry. It is their whole career.'),('OSCAR','I can see the parking lot from up here. Somebody is ticketing the ladder.'),('JUNIE','The ladder is indoors.'),('RUTH','Then somebody is very thorough, and I would like to hire them before the wedding season starts in earnest.')]
def talk(n): return [q for k in range(n) for w,d in T for q in (('c',w),('d',d))]
S+=talk(4)+[('se','SOUND: GLASS BREAKS'),('a','THE VASE IS ON THE FLOOR.'),('tr','DISSOLVE TO:'),
 ('sm','SCENE C'),('h','INT. RUTH\'S KITCHEN - NIGHT'),('cl','(RUTH, OSCAR)'),('a','RUTH POURS TEA. OSCAR HOLDS A TICKET.')]+[q for q in talk(3) if True]+[('h','EXT. BACK PORCH - CONTINUOUS'),('a','OSCAR STEPS OUT WITH THE TICKET.'),('c','OSCAR'),('d','Forty dollars.'),('end','END OF ACT ONE'),
 ('act','ACT TWO'),('sm','SCENE E'),('h','INT. PARKING OFFICE - DAY'),('cl','(OSCAR, CLERK)'),('a','THE CLERK STAMPS A FORM.'),('c','CLERK'),('d','Make of ladder?'),('c','OSCAR'),('d','Aluminum.'),('c','JUNIE (O.S.)'),('d','Tell them it was parked!'),
 ('sm','SCENE H'),('h','INT. FERN & SONS FLOWER SHOP - NIGHT'),('cl','(RUTH, OSCAR, JUNIE, MR. PELL)'),('a','THE LADDER WEARS A WREATH.')]+talk(3)+[('se','SPFX: SMOKE FROM THE COOLER'),('c','MR. PELL'),('d','I would like to complain about the wreath.'),('end','END OF ACT TWO'),
 ('act','TAG'),('sm','SCENE J'),('h','INT. FERN & SONS FLOWER SHOP - DAY'),('cl','(RUTH, OSCAR)'),('c','OSCAR'),('d','It was a good ladder.'),('end','END OF SHOW')]
W={'a':60,'h':60,'c':38,'d':35,'p':26,'cl':60,'se':60};X={'a':108,'h':108,'c':252,'d':180,'p':216,'cl':108,'se':108}
def pdf(fn,sp=2,head=True):
    c=canvas.Canvas(fn,pagesize=(612,792));pg=[0];row=[0];st={'act':'','let':''}
    def new():
        if pg[0]:c.showPage()
        pg[0]+=1;row[0]=0;c.setFont('Courier',12);c.drawRightString(520,748,f'{pg[0]}.')
        if head and st['act']:c.drawRightString(520,724,f"({st['let']})");row[0]=2
    def put(t,x):
        c.setFont('Courier',12);y=724-12*row[0]
        if t in('act','end','sm','tr'):c.drawCentredString(306,y,x) if t!='tr' else c.drawRightString(540,y,x)
        else:c.drawString(X[t],y,x)
    c.setFont('Courier',12)
    for y,x in((500,'FERN & SONS'),(470,'Episode 103'),(440,'"The Ladder"'),(410,'Written by'),(386,'Bea Lark')):c.drawCentredString(306,y,x)
    c.showPage();pg[0]=0;first=True
    for i,(t,x) in enumerate(S):
        if t=='act':
            st['act']='';new();st['act']=x
        if t=='sm':st['let']=x.split()[-1]
        L=textwrap.wrap(x,W.get(t,60));step=sp if t in'dp' and len(t)==1 else 1
        gap=0 if t=='act' else 2 if t=='h' else (sp-1) if t in('d','p') else 0 if t=='cl' else 1
        if t=='cl':gap=0
        if row[0]+gap+(4 if t in('c','h','sm') else step*(len(L)-1)+1)>54:new();gap=1
        row[0]+=gap
        for j,l in enumerate(L):
            if row[0]>=54:new();row[0]+=1
            put(t,l);row[0]+=step if j<len(L)-1 else 1
    c.showPage();c.save()
def fdx(fn,sp='2',nums=False):
    N={'act':'New Act','end':'End of Act','sm':'General','h':'Scene Heading','cl':'Cast List','a':'Action','se':'Action','c':'Character','d':'Dialogue','p':'Parenthetical','tr':'Transition'}
    E=lambda n,l,r,s='1',st='':f'<ElementSettings Type="{n}"><FontSpec Style="{st}"/><ParagraphSpec LeftIndent="{l}" RightIndent="{r}" FirstIndent="0" Spacing="{s}" StartsNewPage="{"Yes" if n=="New Act" else "No"}"/></ElementSettings>'
    h='<?xml version="1.0" encoding="UTF-8"?><FinalDraft DocumentType="Script" Template="No" Version="5"><Content>'+''.join(f'<Paragraph Type="{N[t]}"><Text{" Style=\"Underline\"" if t=="se" else ""}>{escape(x)}</Text></Paragraph>' for t,x in S)+'</Content>'
    h+='<TitlePage><Content>'+''.join(f'<Paragraph><Text>{x}</Text></Paragraph>' for x in('FERN &amp; SONS','Episode 103','"The Ladder"','Written by','Bea Lark'))+'</Content></TitlePage>'
    h+=E('Scene Heading','1.50','7.50','1','Underline')+E('Action','1.50','7.50')+E('Character','3.50','7.25')+E('Parenthetical','3.00','5.50',sp)+E('Dialogue','2.50','6.00',sp)+E('New Act','1.50','7.50','1','Bold+Underline')+'</FinalDraft>'
    open(fn,'w').write(h)
TP='Title: FERN & SONS\nEpisode: 103 - "The Ladder"\nAuthor: Bea Lark\n\n'
def txt(fn,dbl,swap=None):
    o=[]
    for i,(t,x) in enumerate(S):
        if swap:
            y=swap(t,x)
            if y is None:continue
            x=y
        tight=not dbl and t in('d','p') or t=='cl'
        o.append(('' if tight else '\n')+(('> '+x) if t=='tr' and False else x))
    open(fn,'w').write(TP+'\n'.join(o)+'\n')
txt(D+'fern-103.fountain',False);txt(D+'fern-103-double.txt',True);pdf(D+'fern-103.pdf');pdf(D+'fern-103-single.pdf',1,False);fdx(D+'fern-103.fdx')
# the letter on the heading's own line; the act and the scene on one line; no INT. or EXT. at all
L={'v':''}
def oneline(t,x):
    if t=='sm':L['v']=x;return None
    return f"{L['v']} - {x}" if t=='h' and 'CONTINUOUS' not in x else x
txt(D+'fern-103-oneline.txt',False,oneline)
A={'v':''}
def actline(t,x):
    if t=='act':A['v']=x;return None
    return f"{A['v']}, {x}" if t=='sm' else x
txt(D+'fern-103-actline.txt',False,actline)
txt(D+'fern-103-nosets.txt',False,lambda t,x:re.sub(r'^(INT|EXT)\. ','',x) if t=='h' and 'CONTINUOUS' not in x else x)
# the next episode, one of the series shot single-camera, and a Blue revision: SCENE D comes in, SCENE E is cut, a line of H changes
full=list(S)
def ep(n,t):
    global TP;TP=f'Title: FERN & SONS\nEpisode: {n} - "{t}"\nAuthor: Bea Lark\n\n'
ep(104,'The Wreath');S[:]=[x if x!=('a','THE LADDER WEARS A WREATH.') else ('a','THE WREATH WEARS A LADDER.') for x in full];txt(D+'fern-104.fountain',False)
S[:]=[('act','TEASER'),('h','EXT. HIGHWAY - DAY'),('a','A flower van coasts to a stop. OSCAR (50s) gets out and looks at it.'),('c','OSCAR'),('d','It was fine this morning.'),('end','END OF TEASER'),('act','ACT ONE'),('h','INT. GAS STATION - DAY'),('a','Ruth buys a map from a rack of maps.'),('c','RUTH'),('d','Which way is home?'),('end','END OF ACT ONE')]
ep(105,'The Van');txt(D+'fern-105-single.fountain',False)
ep(103,'The Ladder');i=full.index(('sm','SCENE E'));j=full.index(('sm','SCENE H'));k=full.index(('act','ACT TWO'));e=full.index(('end','END OF ACT ONE'))
S[:]=full[:e]+[('sm','SCENE D'),('h','INT. STOCK ROOM - NIGHT'),('cl','(JUNIE)'),('a','JUNIE COUNTS VASES.'),('c','JUNIE'),('d','Nineteen. There were twenty.')]+full[e:k+1]+[x if x!=('d','I would like to complain about the wreath.') else ('d','I would like to compliment the wreath.') for x in full[j:]]
txt(D+'fern-103-blue.fountain',False);S[:]=full
