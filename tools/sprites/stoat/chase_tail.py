"""Chase tail: curled round on itself, it watches its own tail tip flick in front of
its nose, spins after it twice, the second lap quicker, catches it, tugs, and loses
it again. Eight views
around the turn: the curl in profile right, head doubled back over the shoulders, three-quarter
front, front, three-quarter front facing left, profile left, three-quarter back, back,
three-quarter back. Every view stands on the same three-row legs with the same
four-to-five-row body, so the stoat keeps its size as it turns; only the width foreshortens."""
from stoat import d, stamp, runs, compose
from bound import HEAD
from periscope import QUARTER
from rest import shift

HEAD_BACK = d('''
.LL...LL.
.LBLLLBL.
BBBBBBBBB
BBBBBBBBB
.BBBBBBB.
''')
HEAD_L = [r[::-1] for r in HEAD]
QUARTER_L = [r[::-1] for r in QUARTER]

# Each view: head stamp (drawing, x, y), then the body, legs and tail as runs, drawn
# on five-row legs; view() takes two rows out of the legs. A stoat spinning stays low:
# at full leg length the end-on views read as a cat.
VIEWS = {
    # Three-quarter front: chest coming round to the viewer, head turned toward the
    # tail, which swings round the far side on the right.
    'q_front': ((QUARTER, 15, 5), '''
10: 11 LLLL
11: 10 LBBBBBBBBBBBL
12: 10 BBBBB 15 WWWWW 20 BBB
13: 10 BBBBB 15 WWWWW 20 BBB
14: 10 DBBBB 15 BWWWB 20 BBD
15: 11 BD 16 BD 20 BD
16: 11 BD 16 BD 20 BD
17: 11 BD 16 BD 20 BD
18: 11 BD 16 BD 20 BD
19: 11 PP 16 PP 20 PP
14: 23 LB
13: 24 LB
12: 24 LB
11: 24 TT
10: 24 TTS
9: 24 TTS
8: 25 SS
'''),
    # Front: square to the viewer, head turned to the tail on the viewer's right.
    'front': ((QUARTER, 12, 5), '''
11: 11 LBBBBBBBBL
12: 11 BBBWWWWBBB
13: 11 BBBWWWWBBB
14: 11 DBBBWWBBBD
15: 12 BD 18 BD
16: 12 BD 18 BD
17: 12 BD 18 BD
18: 12 BD 18 BD
19: 10 pp 12 PP 18 PP 20 pp
15: 21 LB
14: 22 LB
13: 22 LB
12: 22 TT
11: 22 TTS
10: 22 TTS
9: 23 SS
'''),
    # Back: rump to the viewer, the back of the head between the ears, tail round
    # the viewer's left.
    'back': ((HEAD_BACK, 12, 6), '''
11: 11 LBBBBBBBBL
12: 10 LBBBBBBBBBBL
13: 10 BBBBBBBBBBBB
14: 10 DBBBBBBBBBBD
15: 11 BBD 18 DBB
16: 12 BD 18 DB
17: 12 BD 18 DB
18: 12 BD 18 DB
19: 11 PPP 18 PPP
15: 8 BL
14: 7 BL
13: 7 BL
12: 7 TT
11: 6 STT
10: 6 STT
9: 6 SS
'''),
    # Three-quarter back: rump toward the viewer on the left, head going away on the
    # right, tail round the near side.
    'q_back': ((HEAD_BACK, 16, 6), '''
15: 17 A
16: 17 A
17: 17 A
18: 17 A
19: 17 pp
11: 9 LLLLLLBBBBBBBL
12: 9 BBBBBBBBBBBBBB
13: 9 BBBBBBBBBBBBBB
14: 9 DBBBBBBBBBBBBD
15: 10 BBD 20 BD
16: 11 BD 20 BD
17: 11 BD 20 BD
18: 11 BD 20 BD
19: 10 PPP 20 PP
14: 8 BL
13: 7 BL
12: 7 BL
11: 7 TT
10: 6 STT
9: 6 STT
8: 6 SS
'''),
}


# The curl, in profile right: the neck doubles back over the shoulders so the head
# faces left above the back, and the tail comes up off the rump and over toward it,
# its black tip just ahead of the nose.
CURL_FAR = '''
17: 13 AA 18 AA
18: 13 AA 18 AA
19: 13 pp 18 pp
'''
CURL_BODY = '''
9: 22 LL
10: 22 BBL
11: 22 BBB
12: 9 LLLL 21 LBBB
13: 8 LBBBBLLLLLLLLLLL
14: 8 BBBBBBBBBBBBBBBB
15: 8 DBBBBBBBBBBBBBBD
16: 9 DDBBB 14 WWWWWW 20 BBB
17: 10 BD 21 BD
18: 10 BD 21 BD
19: 10 PPP 21 PPP
'''
CURL_TAIL = {
    # Arched over the back, tip two pixels from the nose.
    'near': '''
12: 7 LB
11: 6 LB
10: 6 LB
9: 6 LBB 9 TTT
8: 7 LL 9 SST
''',
    # Flicked up and back, out of reach.
    'away': '''
12: 7 LB
11: 6 LB
10: 5 LB
9: 5 LB
8: 4 TT
7: 4 TTS
6: 4 TTS
5: 5 SS
''',
    # Caught: the tip in the mouth.
    'bite': '''
12: 7 LB
11: 6 LB
10: 6 LB
9: 6 LBBBBB 12 TT
8: 7 LLLLL 12 ST
''',
    # Caught and pulled a pixel as the head tugs.
    'tug': '''
12: 7 LB
11: 6 LB
10: 6 LB
9: 6 LBBBBBB 13 TT
8: 7 LLLLLL 13 ST
''',
}


def curl(tail='near', mirror=False):
    hx = 15 if tail == 'tug' else 14
    g = compose(runs(CURL_FAR), runs(CURL_BODY), runs(CURL_TAIL[tail]), stamp(HEAD_L, hx, 6, 0, 0))
    return shift([r[::-1] for r in g], 2, 0) if mirror else g


def view(name, mirror=False):
    if name.startswith('curl'):
        return curl(name[5:] or 'near', mirror)
    (rows, x, y), body = VIEWS[name]
    g = compose(runs(body), stamp(rows, x, y, 0, 0))
    # Short stoat legs: drop the two upper leg rows and let everything above sink.
    g = [['.'] * len(g[0]) for _ in range(2)] + g[:15] + g[17:]
    if mirror:
        # Mirrored about the canvas middle, then two pixels right so the turn stays
        # centred on the same spot.
        g = shift([r[::-1] for r in g], 2, 0)
    return g


# (view, mirrored, ms). The watch holds on the tail flicking out of reach; the laps
# run the eight views round, 55 ms a view and then 45; the catch holds through two
# tugs before the tail slips free.
LAP = [('curl', False), ('q_front', False), ('front', False), ('q_front', True),
       ('curl', True), ('q_back', True), ('back', False), ('q_back', False)]
SEQ = (
    [('curl', False, 260), ('curl:away', False, 90), ('curl', False, 90),
     ('curl:away', False, 90), ('curl', False, 180)]
    + [(v, m, 55) for v, m in LAP[1:]]
    + [(v, m, 45) for v, m in LAP]
    + [('curl:bite', False, 200), ('curl:tug', False, 80), ('curl:bite', False, 80),
       ('curl:tug', False, 80), ('curl:bite', False, 180), ('curl:away', False, 120)]
)
MS = [ms for *_, ms in SEQ]
FRAMES = SEQ


def raw(f):
    v, m, _ = SEQ[f]
    return view(v, m)
