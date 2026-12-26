# Stage Play 5: a made-up play with no act and no scene typed anywhere; its places are only in the directions. house.txt, and house-blue.txt, its Blue revision.
def talk(n,a='NORA',b='MS. DOYLE'):
    o=[]
    for i in range(n):
        o.append(f"{a}.\nThe ledger was on the shelf on Monday and it is not on the shelf now, which makes {i+2} things missing.\n"); o.append(f"{b}.\nThen somebody has better hands than we do.\n")
    return '\n'.join(o)
P=["THE MISSING LEDGER\n\nA Play\n\nby\n\nRosa Whitlock\n\n","(A bare stage. NORA, 30s, counts the empty chairs.)\n",talk(5,b='PIP'),
"(The stagehands set up the study of MS. DOYLE: a lamp, a desk, two chairs. MS. DOYLE enters.)\n",talk(6),
"(The stagehands rush in and take everything away.)\n",talk(3,b='PIP'),
"(Lights shift. The crew changes the scene to Nora's kitchen.)\n",talk(5,b='PIP'),"(BLACKOUT.)\n","(A telephone rings in the dark.)\n",talk(2),
"(The crew changes the scene back.)\n",talk(2),"(LIGHTS OUT.)\n","(INTERMISSION)\n","(NORA stands in a single light.)\n",talk(3,b='PIP'),
"(The stagehands change the set to Doyle's Study. The lamp is broken.)\n",talk(4),"(The stagehands change the scene to her kitchen.)\n",talk(3,b='PIP'),"(The pier. Dawn.)\n",talk(3),"(The company rearrange the chairs into a row.)\n",talk(2),"(BLACKOUT.)\n","END OF PLAY\n"]
t='\n'.join(P); open('samples/house.txt','w').write(t)
open('samples/house-blue.txt','w').write(t.replace("(The pier. Dawn.)\n","(She winds the clock.)\n\nPIP.\nIt was never wound.\n\n(The pier. Dawn.)\n"))
