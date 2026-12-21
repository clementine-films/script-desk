import random
random.seed(7)
# Low Tide Motel stand-in: intercut at 4, montage heading at 9, flashback, a minor, a prop revolver
LTM='''Title: Low Tide Motel

FADE IN:

EXT. LOW TIDE MOTEL - PARKING LOT - NIGHT

Rain drums on a flickering VACANCY sign. JUNE PARRISH (40s) kills the engine of a dented station wagon and sits a moment.

JUNE
One night. That's all.

INT. LOW TIDE MOTEL - OFFICE - CONTINUOUS

A bell over the door. Behind the desk, TEDDY (12) does homework under a desk lamp, a transistor radio playing low.

TEDDY
My dad's asleep. I can do the card.

JUNE
How old are you?

TEDDY
Old enough to do the card.

INT. ROOM 6 - NIGHT

June drops her bag. She checks the window, the door chain, the bathroom. From her bag she takes a REVOLVER wrapped in a dish towel and slides it under the pillow.

INT. ROOM 6 - NIGHT - INTERCUT - EXT. PHONE BOOTH - HIGHWAY - NIGHT

June dials the room phone. Across town, MARCUS (50s) answers in a phone booth, rain streaming down the glass.

MARCUS
You took the car.

JUNE
I took what was mine.

MARCUS
You know I'll find you.

She hangs up.

EXT. MOTEL POOL - NIGHT

The pool is drained, full of leaves. Teddy throws pebbles into the deep end. June lights a cigarette at the rail.

TEDDY
You're not on vacation.

JUNE
No.

INT. ROOM 6 - LATER

June can't sleep. She turns the revolver over in her hands, then puts it in the nightstand drawer.

INT. DINER - MORNING

A waitress pours coffee. June reads a newspaper with a photo of Marcus on page three.

EXT. BEACH - DAY - FLASHBACK

Younger June and Marcus walk barefoot at the tide line, laughing. He gives her a shell.

MONTAGE - JUNE GETS READY

-- June cuts her hair in the motel mirror.
-- June buys a map at the gas station.
-- Teddy watches her load the station wagon.

INT. LOW TIDE MOTEL - OFFICE - DAY

Teddy slides her key back across the desk.

TEDDY
You can stay another night. I won't charge you.

EXT. HIGHWAY - DAY

The station wagon heads north. In the rearview, a black sedan.

INT. STATION WAGON - MOVING - DAY

June watches the sedan in the mirror. She reaches into the glove box for the revolver.

EXT. GAS STATION - DAY

The sedan pulls in behind her. Marcus gets out. June stands at the pump, hand in her jacket pocket.

MARCUS
Come home.

JUNE
I am home.

EXT. LOW TIDE MOTEL - PARKING LOT - DUSK

June's wagon pulls back in. Teddy runs out to meet her.

FADE OUT.
'''
open('samples/low-tide-motel.fountain','w').write(LTM)
# Blue revision: cut 6, add 7A after 7, change 13
L=LTM.replace('''INT. ROOM 6 - LATER

June can't sleep. She turns the revolver over in her hands, then puts it in the nightstand drawer.

''','''INT. ROOM 6 - LATER #6#

OMITTED

''')
L=L.replace('''INT. DINER - MORNING

A waitress pours coffee. June reads a newspaper with a photo of Marcus on page three.
''','''INT. DINER - MORNING

A waitress pours coffee. June reads a newspaper with a photo of Marcus on page three.

INT. DINER - RESTROOM - MORNING #7A#

June splashes water on her face. In the mirror, she practices a smile.
''')
L=L.replace('Marcus gets out. June stands at the pump, hand in her jacket pocket.','Marcus gets out, slow, hands visible. June stands at the pump, her hand on the revolver in her jacket pocket.')
open('samples/low-tide-motel-blue.fountain','w').write(L)

# a 110-page long script
names=['ADA','BOONE','CORA','DELL','EZRA','FAY','GUS','HOLLIS']
sets=['KITCHEN','HALLWAY','GARAGE','ROOFTOP','BUS STATION','DINER','BARN','OFFICE','STAIRWELL','HARBOR']
words='the a quiet storm drifts over cold glass while someone waits by the door and listens for a car that never comes back home tonight'.split()
def sent(n): return ' '.join(random.choice(words) for _ in range(n)).capitalize()+'.'
out=['Title: Long Haul','']
for k in range(1,178):
    out.append(f"{random.choice(['INT.','EXT.'])} {random.choice(sets)} - {random.choice(['DAY','NIGHT','DUSK'])}");out.append('')
    for b in range(random.randint(5,9)):
        if random.random()<.45:
            out.append(sent(random.randint(18,40)));out.append('')
        else:
            out.append(random.choice(names));out.append(sent(random.randint(6,22)));out.append('')
open('samples/long-haul.fountain','w').write('\n'.join(out))

# Low Tide Motel, numbered, the audit's shape (Prompt 3): intercut at 4 (Kitchen / Room 9, Mara, Theo, June),
# a numbered montage heading at 9 with four times of day, 12 and 14 for marking, joining and shots
LTN='''Title: Low Tide Motel (Numbered)

1 EXT. LOW TIDE MOTEL - PARKING LOT - NIGHT 1

Rain on a flickering VACANCY sign. JUNE PARRISH (40s) kills the engine of a dented station wagon.

JUNE
One night. That's all.

2 INT. LOW TIDE MOTEL - OFFICE - CONTINUOUS 2

TEDDY (12) does homework behind the desk.

TEDDY
I can do the card.

3 INT. ROOM 9 - NIGHT 3

June drops her bag and slides a REVOLVER under the pillow.

4 INT. MOTEL KITCHEN - NIGHT 4

MARA (60s) scrubs a pot at the big sink. The wall phone rings. She wipes her hands and answers.

MARA
Kitchen.

THEO (O.S.)
Who is it, Ma?

INTERCUT WITH: INT. ROOM 9 - NIGHT

June sits on the bed in Room 9, phone to her ear, watching the door.

JUNE (ON PHONE)
Is there anything still hot down there?

MARA
Soup. I'll send the boy up.

In the kitchen, Mara covers the receiver and turns to the pantry.

MARA
Theo! Room nine.

THEO (O.S.)
Coming.

In Room 9, June hangs up and checks the window again.

5 EXT. MOTEL POOL - NIGHT 5

The pool is drained, full of leaves. Teddy throws pebbles into the deep end.

TEDDY
You're not on vacation.

JUNE
No.

6 INT. ROOM 9 - LATER 6

June can't sleep. She turns the revolver over in her hands.

7 INT. DINER - MORNING 7

A waitress pours coffee. June reads a newspaper with a photo of Marcus on page three.

8 EXT. BEACH - DAY - FLASHBACK 8

Younger June and MARCUS walk barefoot at the tide line, laughing. He gives her a shell.

MARCUS
Keep it. For luck.

9 MONTAGE - JUNE PREPARES 9

-- At dawn, June cuts her hair in the motel mirror.
-- In the afternoon, June buys a map at the gas station.
-- At dusk, Teddy watches her load the station wagon.
-- That night, June cleans the revolver on the bed.

10 INT. LOW TIDE MOTEL - OFFICE - DAY 10

Teddy slides her key back across the desk.

TEDDY
You can stay another night.

11 EXT. HIGHWAY - DAY 11

The station wagon heads north. In the rearview, a black sedan.

12 INT. STATION WAGON - MOVING - DAY 12

June watches the sedan in the mirror. She reaches into the glove box for the revolver.

JUNE
Not today.

EXT. ROADSIDE - CONTINUOUS

She pulls onto the gravel shoulder. The sedan slows behind her.

INT. SEDAN - CONTINUOUS

Marcus kills the engine and watches her.

MARCUS
Come on, June.

13 EXT. GAS STATION - DAY 13

The sedan pulls in behind her. Marcus gets out. June stands at the pump.

MARCUS
Come home.

JUNE
I am home.

14 INT. MOTEL KITCHEN - DUSK 14

Mara sets out three bowls. Theo carries in bread.

THEO
She's back.

MARA
Then set a fourth.

June comes through the back door, soaked. She sits. Nobody asks.

JUNE
Thank you.

Theo slides the bread toward her. Mara ladles soup.

MARA
Eat first. Then talk.

Outside, the sedan's headlights sweep the window and move on.

FADE OUT.
'''
open('samples/low-tide-motel-num.fountain','w').write(LTN)
