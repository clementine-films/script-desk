# Stage Play 2: one made-up play with entrances and exits written every common way, and its Blue revision, into samples/.
import os
D = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'samples'); os.makedirs(D, exist_ok=True)
A = ['The frost came early and the ladder is still out in the far row where you left it.', 'I left it where I was told to leave it.', 'Nobody told you anything. Nobody has told anybody anything in this house since the spring.', 'Then how do you know about the bank?', 'I know because the man took his hat off before he spoke, and they only do that when it is money or a death.', 'It could have been the heat.', 'In October?']
def talk(a, b, n, k=0): return ''.join(f'{(a, b)[i % 2]}.\n{A[(i + k) % 7]}\n\n' for i in range(n))
F = '''THE ORCHARD ROOM

A Play in Two Acts

by

Rosa Whitlock


CHARACTERS

MARGARET, 60s, keeps the house
ELLIS, 40s, her son
PEARL, 30s, her daughter
THEO, 20s, works the trees
ROSALIND, 50s, a neighbor
DR. AMES, 70s
WALT, 60s, from the bank

SETTING: A farmhouse and its orchard.

TIME: One year.


'''
def play(blue=False):
    o = F + 'ACT ONE\n\nSCENE 1\n\n(The orchard. Dusk. ELLIS and THEO carry a ladder.)\n\n' + talk('ELLIS', 'THEO', 14)
    o += '(MARGARET enters with a lantern.)\n\n' + talk('MARGARET', 'ELLIS', 12, 2) + '(ELLIS exits.)\n\n' + talk('THEO', 'MARGARET', 4, 3)
    o += 'SCENE 2\n\n(The kitchen. Morning. MARGARET sorts a basket of apples. ELLIS at the table.)\n\n' + talk('MARGARET', 'ELLIS', 10)
    if blue: o += '(THEO enters, muddy.)\n\nTHEO.\nThe far gate is down again.\n\nELLIS.\nThen put it up again.\n\n'
    o += '(PEARL enters from the yard, holding a letter.)\n\n' + talk('PEARL', 'MARGARET', 8, 4) + '(A long beat. MARGARET exits to the pantry.)\n\n' + talk('ELLIS', 'PEARL', 6, 1)
    o += '(ROSALIND enters.)\n\n' + talk('ROSALIND', 'PEARL', 8, 5) + '(PEARL storms out.)\n\nROSALIND.\nWell. She has your temper.\n\nELLIS.\nShe has all of it. There was none left for me.\n\n'
    if not blue: o += 'SCENE 3\n\n(The road. Noon. WALT waits by a car.)\n\n' + talk('WALT', 'THEO', 6, 2) + 'WALT.\n(exiting)\nYou have until the first.\n\n(THEO is alone. He kicks the gate.)\n\n'
    o += 'SCENE 4\n\n(The orchard. Night. PEARL, asleep on a bench.)\n\nELLIS.\nYou will freeze.\n\n' + talk('PEARL', 'ELLIS', 10, 3) + '(Exeunt.)\n\nEND OF ACT ONE\n\nACT TWO\n\n'
    o += 'SCENE 1\n\n(The kitchen. Winter. PEARL in a travel coat.)\n\n' + talk('PEARL', 'MARGARET', 10) + '(DR. AMES enters. PEARL exits.)\n\n' + talk('DR. AMES', 'MARGARET', 8, 1)
    o += 'SCENE 2\n\n(The orchard. Spring. The company is on.)\n\n' + talk('MARGARET', 'THEO', 6, 5) + 'ELLIS AND PEARL.\nWe sold it.\n\nALL.\nWe sold it.\n\n(All but MARGARET exit.)\n\nMARGARET.\nPut the ladder away.\n\n(Blackout.)\n\nEND OF PLAY\n'
    return o
open(D + '/orchard.txt', 'w').write(play()); open(D + '/orchard-blue.txt', 'w').write(play(True))
