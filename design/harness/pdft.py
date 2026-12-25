import sys,pymupdf as fitz
cmd,f,*a=sys.argv[1:]
d=fitz.open(f)
def lines(p,clip=None):
    w=[x for x in p.get_text('words',clip=clip)];w.sort(key=lambda x:(round(x[3]),x[0]));out=[];y=None
    for x in w:
        if y is None or abs(x[3]-y)>3:out.append([x]);y=x[3]
        else:out[-1].append(x)
    r=[]
    for l in out:
        l.sort(key=lambda x:x[0]);s='';e=None
        for x in l:
            s+=('   ' if e is not None and x[0]-e>9 else ' ' if e is not None else '')+x[4];e=x[2]
        r.append(s)
    return '\n'.join(r)
if cmd=='text':sys.stdout.write('\f'.join(lines(p) for p in d))
elif cmd=='half':
    p=d[int(a[0])];x=396*int(a[1]);sys.stdout.write(lines(p,fitz.Rect(x,0,x+396,612)))
elif cmd=='images':print(sum(len(p.get_images()) for p in d))
elif cmd=='colors':
    m=0
    for p in d:
        x=p.get_pixmap(dpi=40).samples
        import array
        for i in range(0,len(x),3):
            r,g,b=x[i:i+3];q=max(r,g,b)-min(r,g,b)
            if q>m:m=q
    print(m)
elif cmd=='mid':
    m=0
    for p in d:
        x=p.get_pixmap(dpi=60,colorspace=fitz.csGRAY).samples;m=max(m,sum(1 for v in x if 80<=v<125))
    print(m)
elif cmd=='png':d[int(a[0])].get_pixmap(dpi=int(a[2]) if len(a)>2 else 90).save(a[1])
