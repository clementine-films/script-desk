# made-up TV episodes: four in one file, each alone, and a new draft of 102 (TV 1)
import os
os.makedirs('samples',exist_ok=True)
def sc(h,a,*d):
    o=[h,'',a,'']
    for n,x in d:o+=[n,x,'']
    return o
N,T,O,M,F='NELL','TOMAS','OKAFOR','DET. MARSH','FERRY CAPTAIN'
E={'101':('ONE','Slack Water',[('COLD OPEN',[sc('EXT. PIER 9 - NIGHT','Rain. Nell checks a tide log.',(N,'It is early.'),(T,'It is never early.'))]),
   ('ACT ONE',[sc("INT. NELL'S KITCHEN - DAY",'Coffee. A radio hums.',(T,'You kept the log?'),(N,'I kept all of it.')),sc('INT. HARBOR OFFICE - DAY','Okafor stamps a form.',(O,'Sign here.'),(N,'No.'))]),
   ('ACT TWO',[sc('EXT. PIER 9 - DAY','A rope groans.',(N,'Hold the line.'),(T,'Holding.'))]),('TAG',[sc('INT. HARBOR OFFICE - NIGHT','The lights go out.',(O,'Again.'))])]),
 '102':('TWO','The Breakwater',[('COLD OPEN',[sc('EXT. PIER 9 - DAWN','Fog.',(N,'Listen.'))]),
   ('ACT ONE',[sc('INT. NELL’S KITCHEN - DAY','Tomas packs a bag.',(T,'One night.'),(N,'You said that before.')),sc('INT. HARBOR OFFICE - DAY','Marsh waits.',(M,'You are late.'),(O,'We are open.'))]),
   ('ACT TWO',[sc('INT. FERRY DECK - NIGHT','Wind.',(F,'Nobody boards.'),(N,'I do.'),(T,'We do.'))])]),
 '103':('THREE','Undertow',[('',[sc('INT. HARBOR OFFICE - DAY','A map on the wall.',(M,'Where was the boat?'),(N,'Where boats go.'),(T,'She means out.')),sc('EXT. LIGHTHOUSE STAIRS - DAY','They climb.',(N,'Ninety steps.'))])]),
 '104':('FOUR','Spring Tide',[('',[sc('INT. HARBOR OFFICE - NIGHT','Water under the door.',(O,'Out, everyone.'),(N,'Not yet.'),(T,'Now.')),sc('EXT. LIGHTHOUSE STAIRS - NIGHT','The light turns.',(N,'There.'))])])}
def body(ep,new=False):
    w,t,acts=E[ep];o=[];first=True
    for a,S in acts:
        if a:o+=['> '+a+' <','']
        for s in S:
            s=list(s)
            if new and s[0].startswith('INT. FERRY'):s[2]='Wind, and a second boat behind them.'
            o+=s
        if a and a not in('COLD OPEN','TAG'):o+=['> END OF '+a+' <','']
    if new:o+=sc('EXT. OPEN WATER - NIGHT','Two lights.',(N,'Count them.'))
    return o
ti=lambda e:['Title: Low Tide','Author: A. Writer','']
one=lambda e,new=False:ti(e)+['> EPISODE %s: "%s" <'%(E[e][0],E[e][1]),'']+body(e,new)
open('samples/low-tide-all.fountain','w').write('\n'.join(ti('')+[l for e in E for l in ['> EPISODE %s: "%s" <'%(E[e][0],E[e][1]),'']+body(e)]))
for e in E:open('samples/low-tide-%s.fountain'%e,'w').write('\n'.join(one(e)))
open('samples/low-tide-102-new.fountain','w').write('\n'.join(one('102',True)))
