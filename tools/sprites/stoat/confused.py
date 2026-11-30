"""Confused: from the sit the head snaps round to the viewer and a "?" pops up behind
it; the head tilts one way with an ear flopped and the tail tip flicks, comes back
level for a blink, tilts the other way, and turns back to profile, the "?" bobbing
until it is gone."""
from stoat import d, stamp, runs, compose
from periscope import FRONT, QUARTER
from rest import SIT_FAR, SIT_BODY, SIT_NEAR, sit, tail

# Head rolled toward the viewer's right: right eye a pixel low, nose and mouth
# following, the low ear flopped out flat. The roll the other way is the mirror image.
TILT_R = d('''
.LL.......
.IBLLL....
BBBBBBBBLL
BBKBBBBBB.
.BBBBBKBB.
..BWNWBB..
...WWWW...
''')
TILT_L = [r[::-1] for r in TILT_R]
# The in-between on the way into and out of each roll: the low ear has started to
# drop, the face is still level.
HALF_R = d('''
.LL......
.IBLLLLL.
BBBBBBBIB
BBKBBBKBB
.BBWNWBB.
..WWWWW..
''')
HALF_L = [r[::-1] for r in HALF_R]
# Head anchors over the sit's neck; the turned heads sit a pixel or two left of the
# profile one, as in periscope.
HEADS = {'quarter': (QUARTER, 21, 3), 'front': (FRONT, 20, 3), 'tilt_r': (TILT_R, 20, 3),
         'tilt_l': (TILT_L, 19, 3), 'half_r': (HALF_R, 20, 3), 'half_l': (HALF_L, 20, 3)}
Q = d('''
.QQ.
Q..Q
..Q.
....
..Q.
''')

# FRONT with the eyes shut, for the blink between the two tilts.
BLINK = [r.replace('K', 'D') for r in FRONT]
HEADS['blink'] = (BLINK, 20, 3)

# (head, "?" top row, tail tip, ms); head None is the sit itself, "?" None is no
# "?". Long holds on each tilt; each roll eases in and out through the half-tilt and
# throws a tail flick, the "?" bobbing a pixel between holds.
SEQ = [
    (None, None, 'rest', 200),
    ('quarter', None, 'rest', 60),
    ('front', 3, 'rest', 60),
    ('front', 1, 'rest', 90),
    ('front', 2, 'rest', 200),
    ('half_r', 2, 'up1', 60),
    ('tilt_r', 1, 'up2', 80),
    ('tilt_r', 1, 'up1', 60),
    ('tilt_r', 2, 'rest', 440),
    ('tilt_r', 1, 'rest', 260),
    ('half_r', 2, 'rest', 60),
    ('front', 1, 'rest', 160),
    ('blink', 1, 'rest', 80),
    ('front', 2, 'rest', 160),
    ('half_l', 2, 'up1', 60),
    ('tilt_l', 1, 'up2', 80),
    ('tilt_l', 1, 'up1', 60),
    ('tilt_l', 2, 'rest', 440),
    ('tilt_l', 1, 'rest', 260),
    ('half_l', 2, 'rest', 60),
    ('front', 1, 'rest', 240),
    ('quarter', 2, 'rest', 90),
    (None, 3, 'rest', 160),
]


def raw(f):
    name, qy, tip, _ = SEQ[f]
    q = stamp(Q, 15, qy, 0, 0) if qy is not None else {}
    if name is None:
        g = sit()
        for (x, y), c in q.items():
            g[y][x] = c
        return g
    rows, hx, hy = HEADS[name]
    return compose(runs(SIT_FAR), tail(tip), runs(SIT_BODY), runs(SIT_NEAR),
                   stamp(rows, hx, hy, 0, 0), q)


FRAMES = SEQ
MS = [ms for *_, ms in SEQ]
