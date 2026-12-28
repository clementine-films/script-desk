# Named Units (Stage Play 7): made-up one-scene plays, about 20 pages each. kitchen.txt has three people; bench.txt has two who never leave.
import os
O = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'samples'); os.makedirs(O, exist_ok=True)
A = [("NORA", "You opened it."), ("DEV", "It was open."), ("NORA", "It was sealed this morning. I put it under the bowl."), ("DEV", "Then the bowl opened it."), ("NORA", "Don't be funny tonight."), ("DEV", "I read the first line. That's all. I read the first line and I put it back."), ("NORA", "And what was the first line?"), ("DEV", "You know what it was."), ("NORA", "I want to hear you say it."), ("DEV", "It said the house is yours."), ("NORA", "Ours."), ("DEV", "It said yours, Nora. It had your name on it twice."), ("NORA", "She never could spell yours."), ("DEV", "Eleven years."), ("NORA", "She practiced. I saw the envelopes."), ("DEV", "Is there more coffee?"), ("NORA", "There's always more coffee.")]
B = [("JUNE", "The back door was open."), ("NORA", "The back door is always open."), ("JUNE", "I brought something. Nobody has to eat it."), ("DEV", "What kind?"), ("JUNE", "The kind you like. Lemon."), ("NORA", "He doesn't like lemon."), ("DEV", "I like lemon."), ("JUNE", "He's liked lemon since the wedding."), ("NORA", "Since when do you two discuss dessert?"), ("JUNE", "Somebody has to discuss something in this house."), ("DEV", "Sit down, June."), ("JUNE", "I'll stand. I'm not staying long enough to sit."), ("NORA", "You brought plates."), ("JUNE", "I brought three. I can count."), ("DEV", "She told you about it."), ("JUNE", "I wrote it.")]
def play(title, by, open_, beats):
    L = [title, '', 'A Play In One Act', '', 'by ' + by, '', '', 'SCENE 1', '', open_, '']
    for kind, n, d in beats:
        P = A if kind == 'a' else B
        for i in range(n):
            if i in d:
                for x in (d[i] if isinstance(d[i], list) else [d[i]]): L += [x, '']
            w, t = P[i % len(P)]; L += [w, t, '']
        for i in sorted(k for k in d if k >= n): L += [d[i], '']
    L += ['BLACKOUT.', '', 'END OF PLAY']
    return '\n'.join(L) + '\n'
open(O + '/kitchen.txt', 'w').write(play('THE LONG KITCHEN', 'Ida Marsh', 'A kitchen. Night. NORA and DEV sit at a TABLE with two CHAIRS.', [
    ('a', 68, {0: 'NORA picks up a LETTER from the table.', 16: 'DEV pours coffee into a MUG. DEV takes the mug.'}),
    ('b', 66, {0: 'JUNE enters, carrying a CAKE.', 4: 'JUNE puts the cake on the table.', 18: 'DEV drags the chairs to the window.', 30: 'NORA takes a CANDLE from the shelf and sets it on the counter. DEV lights the candle.'}),
    ('b', 66, {6: 'DEV brings on a STEPLADDER.', 20: 'NORA tears the letter.', 40: 'He moves the mug.'}),
    ('b', 46, {8: 'JUNE takes a SUITCASE from behind the counter and hands it to NORA.', 46: 'JUNE exits.'}),
    ('a', 84, {10: 'NORA sets the suitcase by the door.', 24: 'NORA carries the stepladder off.', 44: 'DEV almost picks up the PHONE.', 60: 'DEV picks up the phone.'})]))
open(O + '/bench.txt', 'w').write(play('BENCH', 'Ida Marsh', 'A park. Morning. NORA and DEV sit on a BENCH. A BASKET beside it.', [
    ('a', 80, {3: 'DEV opens a THERMOS. DEV hands NORA the thermos.', 30: 'NORA puts the thermos on the bench.'}),
    ('a', 100, {10: ['DEV', '(lifting the basket)', 'It weighs nothing.'][0:0] or 'DEV picks up the basket.', 50: 'DEV gives the basket to NORA.'}),
    ('a', 90, {20: 'NORA drags the bench to the tree.', 60: 'NORA takes the basket.', 70: 'NORA opens the thermos.'})]))
# the next draft of the kitchen: a new exchange in 1.2, the ladder's line reworded, DEV's phone cut
k = open(O + '/kitchen.txt').read()
k = k.replace('JUNE puts the cake on the table.\n', 'JUNE puts the cake on the table.\n\nNORA\nThat is a lot of cake for three people.\n\nJUNE\nThere were going to be four.\n', 1).replace('DEV brings on a STEPLADDER.', 'DEV brings on a STEPLADDER from the hall.', 1).replace('DEV picks up the phone.\n', '', 1)
open(O + '/kitchen-blue.txt', 'w').write(k)
