# Stage Play 1: one made-up play typed every common way, into samples/. Needs reportlab.
import re, os
from xml.sax.saxutils import escape
from reportlab.pdfgen import canvas
D = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'samples'); os.makedirs(D, exist_ok=True)
W = lambda n, s: open(os.path.join(D, n), 'w', encoding='utf8').write(s)
CH = [('EDITH', '60s, keeps the light'), ('THOMAS', '30s, her son'), ('THE INSPECTOR', '50s, from the mainland'), ('NELL', '19, rows the mail boat')]
SET = 'The lamp room of a lighthouse. A narrow stair.'; TIME = 'November, 1931.'
# ('act'|'sc'|'dir'|'cue'|'x', text)
P = []
def act(t): P.append(('act', t))
def sc(t, *d): P.append(('sc', t)); [P.append(('dir', x)) for x in d]
def say(n, *x):
    P.append(('cue', n))
    for y in x: P.append(('par' if y[0] == '(' else 'say', y))
def d(t): P.append(('dir', t))
long = 'I have counted every ship that went past this window since the year your father bolted the lamp to the floor, and I can tell you the ones that slowed down and the ones that did not. '
def chat(n):
    for i in range(n):
        say('EDITH', long * (1 + i % 3)); say('THOMAS', '(not looking up)', f'You said that yesterday, and the day before. That makes {i + 3}.')
        if i % 4 == 1: d('Wind. THOMAS holds the stair door shut with his shoulder until it passes.')
act('ACT ONE'); sc('SCENE 1', 'The lamp room. Night. EDITH trims the wick.'); chat(9); d('NELL enters, soaked, with a mail sack.'); say('NELL', 'Letter for the keeper.'); say('EDITH', 'Put it down.', '(beat)', 'Not there.')
sc('SCENE 2', 'The rocks below. Dawn.'); say('NELL', 'He came on the early boat.'); say('THOMAS', 'Who did?'); d('THE INSPECTOR enters with a lantern.'); say('THE INSPECTOR', '(removing his gloves)', 'I did.'); chat(5); d('Blackout.')
act('ACT TWO'); sc('SCENE 1', 'The lamp room. A year later.'); chat(6); say('THE INSPECTOR', 'The lamp is out, madam.'); say('EDITH', 'Then you have seen the worst of it.')
sc('SCENE 2', 'The stair. Night.'); say('THOMAS', 'Mother?'); d('Silence.'); say('EDITH', 'I am counting.'); chat(2); d('She turns the lamp. Light.')
front = 'THE LAMP ROOM\n\nA Play in Two Acts\n\nby\n\nRosa Whitlock\n\n\nCHARACTERS\n\n' + '\n'.join(f'{n}, {x}' for n, x in CH) + f'\n\nSETTING: {SET}\n\nTIME: {TIME}\n\n\n'
def text(kind):
    o = []; nm = lambda n: ' '.join(w.capitalize() for w in n.split())
    for i, (k, x) in enumerate(P):
        nx = P[i + 1][1] if i + 1 < len(P) else ''
        if k in ('act', 'sc'):
            if kind == 'both' and k == 'act': o += ['']; continue
            if kind == 'both' and k == 'sc': a = [y for q, y in P[:i] if q == 'act'][-1]; o += ['', f'{a}, {x}', '']; continue
            if kind == 'none': continue
            o += ['', (' ' * 30 + x) if kind == 'center' else x, '']
        elif k == 'dir': o += ['', f'({x})', '']
        elif k == 'cue': o += [''] + ([' ' * 30 + nm(x)] if kind == 'center' else [])
        else:
            n = [y for q, y in P[:i] if q == 'cue'][-1]; first = P[i - 1][0] == 'cue'
            if kind == 'center': o += [x]
            elif kind == 'colon': o += [(f'{nm(n)}: ' if first else '') + x]
            else: o += ([n + '.'] if first else []) + [x]
    t = re.sub(r'\n{3,}', '\n\n', '\n'.join(o)).strip()
    return front + t + ('\n\nEND OF PLAY\n' if kind != 'none' else '\n')
W('lamp-dots.txt', text('dots')); W('lamp-colon.txt', text('colon')); W('lamp-center.txt', text('center')); W('lamp-both.txt', text('both'))
W('lamp-none.txt', text('none').replace('(Blackout.)', '(LIGHTS OUT.)\n\n(INTERMISSION.)'))
# Final Draft, set like a typed play: Times, wide words, directions to the right, names in mixed case, an empty line, two people at once
TY = {'act': 'New Act', 'sc': 'General', 'dir': 'Action', 'cue': 'Character', 'par': 'Parenthetical', 'say': 'Dialogue'}
par = lambda t, x, e='': f'<Paragraph Type="{t}"{e}><Text Font="Times New Roman" Size="12">{escape(x)}</Text></Paragraph>\n'
b = ''.join(par(TY[k], x.title() if k == 'cue' and i % 3 else x, ' Alignment="Center"' if k in ('act', 'sc') else '') for i, (k, x) in enumerate(P))
b += '<Paragraph Type="Action"><Text></Text></Paragraph>\n<Paragraph Type="General"><DualDialogue>' + par('Character', 'Edith') + par('Dialogue', 'One.') + par('Character', 'Thomas') + par('Dialogue', 'Two.') + '</DualDialogue></Paragraph>\n' + par('Action', 'Curtain.')
es = lambda t, l, r, s: f'<ElementSettings Type="{t}"><FontSpec Font="Times New Roman" Size="12" Style=""/><ParagraphSpec Alignment="Left" LeftIndent="{l}" RightIndent="{r}" SpaceBefore="{s}" StartsNewPage="No"/></ElementSettings>'
tp = ''.join(par('General', x) for x in ['THE LAMP ROOM', '________', 'A Stage Play', 'by Rosa Whitlock', 'CHARACTERS'] + [f'{n}, {x}' for n, x in CH] + ['SETTING: ' + SET, 'TIME: ' + TIME])
W('lamp.fdx', '<?xml version="1.0" encoding="UTF-8" standalone="no" ?>\n<FinalDraft DocumentType="Script" Template="No" Version="4"><Content>\n' + b + '</Content><PageLayout BottomMargin="72" TopMargin="72"><PageSize Height="11.00" Width="8.50"/></PageLayout>' + es('General', 1.5, 7.5, 0) + es('Action', 4.25, 7.5, 12) + es('Character', 4.0, 7.5, 12) + es('Parenthetical', 3.62, 6.38, 0) + es('Dialogue', 1.5, 7.5, 0) + es('New Act', 1.5, 7.5, 12) + f'<TitlePage><Content>{tp}</Content></TitlePage></FinalDraft>')
# the same as a PDF in columns, in Times at 14 points, with a title page and a page of characters
def pdf(name, font, lh, ital):
    c = canvas.Canvas(os.path.join(D, name), pagesize=(612, 792)); f = lambda s=12: c.setFont(font, s)
    f(); [c.drawCentredString(306, 500 - i * 24, x) for i, x in enumerate(['THE LAMP ROOM', 'A Stage Play', 'by', 'Rosa Whitlock'])]; c.showPage()
    f(); y = 700
    for x in ['CHARACTERS'] + [f'{n}, {q}' for n, q in CH] + ['SETTING: ' + SET, 'TIME: ' + TIME]: c.drawString(108, y, x); y -= 28
    c.showPage(); f(); st = {'y': 720, 'n': 1}
    def wrap(x, w):
        o = []; cur = ''
        for q in x.split():
            if cur and c.stringWidth(cur + ' ' + q, font, 12) > w: o.append(cur); cur = q
            else: cur = (cur + ' ' + q).strip()
        return o + [cur]
    def new(): c.showPage(); f(); st['n'] += 1; c.drawRightString(540, 756, str(st['n']) + '.'); st['y'] = 720
    def put(lines, x, gap, keep=1):
        if st['y'] < 720: st['y'] -= gap * lh
        if st['y'] - (keep - 1) * lh < 72: new()
        for q in lines:
            if st['y'] < 72: new()
            (c.drawCentredString(324, st['y'], q) if x is None else c.drawString(x, st['y'], q)); st['y'] -= lh
    first = True
    for k, x in P:
        if k == 'act':
            if not first: new()
            first = False; put([x], None, 1, 4)
        elif k == 'sc': put([x], None, 1, 4)
        elif k == 'dir': put(wrap(x, 234), 306, 1, 2)
        elif k == 'cue': put([x], 288, 1, 3)
        elif k == 'par': put(wrap(x, 198), 261, 0)
        else: put(wrap(x, 432), 108, 0)
    c.save()
pdf('lamp.pdf', 'Times-Roman', 14, 0); pdf('lamp-courier.pdf', 'Courier', 12, 0)
print('lamp: 7 ways')
