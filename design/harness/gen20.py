# made-up scripts with lines to camera, typed every way: a film, and an episode's worth of the same under a series name
body='''INT. HARBOR OFFICE - MORNING

Rain ticks on the window. NELL REYES (40s) pins a soaked log flat. A LANTERN swings.

OKAFOR
That book has been wrong since the storm.

NELL
(to CAMERA)
He says that every year.

She turns a page. It tears. She shrugs at CAMERA.

NELL
Mostly fine.

EXT. PIER 9 - DAY

A rope groans. Nell walks fast.

NELL
You hear that? That is not the tide.

TOMAS
Who are you talking to?

NELL
Nobody.

INT. NELL'S KITCHEN - NIGHT

NELL (to camera)
Two days. That is all I asked for.

NELL
Pass the salt, Tomas.

TOMAS
(chuckles to the lens)
She means it.

TOMAS
(to Nell)
Here.

NELL
(looks at CAMERA)
See?

She avoids CAMERA. The boat hits a CAMERA crew's truck.

EXT. BREAKWATER - DAWN

NELL (V.O.)
(to us)
I knew the water would come.

NELL (V.O.)
And it came.

OKAFOR
(beat, to CAMERA)
It always does.

Okafor keeps his eyes on the water, not looking at CAMERA. CAMERA pulls back.

TOMAS
Look at the camera, Pa. (points to CAMERA) Smile.

INT. TOWN HALL - NIGHT

A crowd. A SECURITY CAMERA blinks. Tomas smiles at the camera.

TOMAS
(to the audience)
Good evening.

OKAFOR
Sit down.
'''
open('samples/lens.fountain','w').write('Title: The Lens\nAuthor: A. Writer\n\n'+body)
open('samples/lens-new.fountain','w').write('Title: The Lens\nAuthor: A. Writer\n\n'+body.replace('Mostly fine.','Mostly fine, I promise you.').replace('Pass the salt, Tomas.','Pass me the salt now, Tomas.').replace('NELL\nNobody.','NELL\n(to CAMERA)\nNobody.').replace('EXT. BREAKWATER - DAWN','INT. FERRY - DAY\n\nTOMAS\nAll aboard.\n\nEXT. BREAKWATER - DAWN'))
open('samples/lens-101.fountain','w').write('Title: The Lens\nAuthor: A. Writer\n\n> EPISODE ONE: "Low Water" <\n\n'+body)
