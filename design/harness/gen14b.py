# a long play in one piece: 90 pages, 12 people, an entrance or exit about every page, for speed and wide prints (samples/orchard-long.txt)
import os
D = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'samples'); N = ['MARGARET', 'ELLIS', 'PEARL', 'THEO', 'ROSALIND', 'WALT', 'IRIS', 'HUGH', 'NORA', 'EDGY MS. FINCH', 'DR. AMES', 'THE CLERK']
o = 'THE LONG ORCHARD\n\nby\n\nRosa Whitlock\n\n\n(A farmhouse. MARGARET and ELLIS at the table.)\n\n'; on = ['MARGARET', 'ELLIS']
for i in range(110):
    for k in range(12): o += f'{on[k % len(on)]}.\nThe frost came early and the ladder is still out in the far row where you left it, line {i} and {k}, and nobody has said a word.\n\n'
    x = N[(i * 5 + 2) % 12]
    if x in on and len(on) > 2: on.remove(x); o += f'({x.title()} exits.)\n\n'
    elif x not in on: on.append(x); o += f'({x} enters with a tray.)\n\n'
open(D + '/orchard-long.txt', 'w').write(o + '(Blackout.)\n')
