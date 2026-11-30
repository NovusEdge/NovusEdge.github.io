"""Startle: a flinch in the sit (head ducked, tail jerking up, fur rising), then it
shoots straight up into a spread-eagled jump, legs stiff and tail a bottle brush,
lands on stiff legs with the back arched and the fur in spikes, hisses, and deflates:
spikes down, fur down, and it sits back through sit_down's own in-betweens. It lands
on the sit's footprint and ends on sit frame 0."""
from stoat import stamp, runs, compose
from bound import HEAD, TAIL, TAIL_ROOT
from rest import SIT_FAR, SIT_BODY, SIT_NEAR, SIT_HEAD, head, tail, sit, puff, shift
import sit_down

# Tail standing straight up off the arched stance.
TAIL_UP = '''
10: 7 LB
9: 6 LB
8: 5 LB
7: 5 LB
6: 5 LB
5: 5 TT
4: 5 TTS
3: 5 TTS
'''
POSE = {
    # Spread-eagled in the air, drawn at the top of the jump: back humped, legs
    # stiff and splayed fore and aft.
    'air': dict(head=(20, 3), tail=stamp(TAIL['level'], 9, 7, *TAIL_ROOT['level']), far='''
10: 7 AA 18 AA
11: 6 AA 20 AA
12: 5 AA 21 AA
13: 3 pp 22 pp
''', body='''
4: 11 LLLLLL
5: 9 LLBBBBBBLL
6: 8 LBBBBBBBBBBB
7: 8 BBBBBBBBBBBB
8: 8 DBBBBBBBBBB 19 WWW
9: 9 DDBBB 14 WWWWWWW
''', near='''
10: 9 BBBD 20 BBD
11: 8 BBD 22 BD
12: 7 BD 23 BD
13: 5 PPP 24 PPP
'''),
    # Landed: tiptoe on stiff legs, back arched as high as it goes.
    'arch': dict(head=(21, 6), tail=runs(TAIL_UP), far='''
14: 19 AA
15: 9 AA 20 AA
16: 10 AA 20 AA
17: 11 AA 21 AA
18: 11 AA 21 AA
19: 11 pp 21 pp
''', body='''
6: 12 LLLLL
7: 10 LLBBBBBLL
8: 9 LBBBBBBBBBL
9: 8 LBBBBBBBBBBBB
10: 8 BBBBBBBBBBBBB
11: 8 DBBBBBBBBBBBB 21 WWW
12: 8 DBBBBB 14 WWWW 18 BBB 21 WW
13: 9 DDBBB 14 WWW 18 BBBBD
''', near='''
14: 10 BBBD 21 BBD
15: 11 BBD 22 BD
16: 12 BD 22 BD
17: 13 BD 23 BD
18: 13 BD 23 BD
19: 13 PPP 23 PPP
'''),
    # The landing itself: the same stance a pixel lower on bent legs. pose() takes
    # the body and tail from 'arch'.
    'squash': dict(head=(21, 7), far='''
15: 19 AA
16: 9 AA 20 AA
17: 10 AA 20 AA
18: 11 AA 21 AA
19: 11 pp 21 pp
''', near='''
15: 10 BBBD 21 BBD
16: 12 BBD 22 BD
17: 13 BD 22 BD
18: 13 BD 23 BD
19: 13 PPP 23 PPP
'''),
}


def hiss(hx, hy):
    """Jaw dropped a pixel, pink mouth open under the muzzle, as in wake's yawn."""
    return runs(f'{hy + 4}: {hx + 3} OIIII\n{hy + 5}: {hx + 1} WWWWW')


def pose(name, fur=0, mouth=False, dy=0):
    """fur: 0 flat, 1 puffed, 2 puffed with spikes. dy moves the whole drawing."""
    fr = POSE[name]
    hx, hy = fr['head']
    if name == 'squash':
        # The arch's body and tail a pixel down; only the legs are redrawn shorter.
        a = POSE['arch']
        low = {(x, y + 1): c for src in (a['tail'], runs(a['body'])) for (x, y), c in src.items()}
        layers = [runs(fr['far']), low, runs(fr['near'])]
    else:
        layers = [runs(fr['far']), fr['tail'], runs(fr['body']), runs(fr['near'])]
    layers.append(stamp(HEAD, hx, hy, 0, 0))
    if mouth:
        layers.append(hiss(hx, hy))
    g = compose(*layers)
    if fur:
        puff(g, spikes=fur == 2, front=hx)
    return shift(g, 0, dy) if dy else g


def flinch():
    hx, hy = SIT_HEAD
    g = compose(runs(SIT_FAR), tail('half'), runs(SIT_BODY), runs(SIT_NEAR), head(hx, hy + 1),
                runs(f'{hy + 5}: 21 LBB'))
    return puff(g, spikes=False)


SEQ = [
    (lambda: sit(), 60),
    (flinch, 80),
    (lambda: pose('air', 1, True, 5), 40),      # shooting up
    (lambda: pose('air', 1, True, 2), 40),
    (lambda: pose('air', 1, True, 0), 50),
    (lambda: pose('air', 1, True, -1), 60),     # top
    (lambda: pose('air', 1, True, 0), 50),
    (lambda: pose('air', 1, True, 3), 40),
    (lambda: pose('squash', 2, True), 60),      # land
    (lambda: pose('arch', 2, True), 420),       # hiss
    (lambda: pose('arch', 2), 200),
    (lambda: pose('arch', 1), 140),             # spikes down
    (lambda: pose('squash'), 70),               # fur down, legs giving
    (lambda: sit_down.mid('fold'), 60),
    (lambda: sit_down.mid('sink'), 60),
    (lambda: sit_down.mid('perch'), 65),
    (lambda: sit_down.mid('touch'), 75),
    (lambda: sit(breath=1), 60),
    (lambda: sit(), 300),
]
FRAMES = SEQ
MS = [ms for _, ms in SEQ]


def raw(f):
    return SEQ[f][0]()
