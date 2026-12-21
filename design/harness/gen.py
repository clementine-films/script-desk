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
