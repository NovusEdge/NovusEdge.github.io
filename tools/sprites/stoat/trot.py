"""Trot: the calm gait for short trips, facing right, 12 frames, 1 px per frame.

Diagonal pairs: the near fore and far hind paws are planted on frames 0-5, the far
fore and near hind on 6-11, each stepping back TRAVEL px a frame. The body rides low
on short legs and sinks a pixel over each planted pair (frames 2-4 and 8-10); the head
follows a frame late, and the tail swings through one slow wave a cycle.

The trunk, head and tail are shared drawings stamped at an anchor; every leg is hand
placed per frame."""
from stoat import d, stamp, runs, compose
from bound import HEAD, TAIL, TAIL_ROOT

TRAVEL = 1
MS = [50] * 12

# Low and long, a slight hump over the loin, the shoulder and thigh of the near legs
# drawn on. Rows are for a body at rest height; frames sink it by dy.
TRUNK = '''
9: 11 LLLLL
10: 9 LLBBBBBLLLLL
11: 8 LBBBBBBBBBBBBBB
12: 8 BBBBBBBBBBBBBBB
13: 8 DBBBBBBBBBBB 20 WWWW
14: 9 DDBBBB 15 WWWW 19 BBD
15: 9 DBBB 14 WWWWW 19 BBD
'''
# Tail straight back with the tip level; with bound's 'arch' (tip up) and 'level'
# (rising to the tip) it makes the wave.
FLAT = d('''
.SS.....
TTTLLLLL
TTTBBBBB
.T......
''')
TAILS = {**{k: (TAIL[k], TAIL_ROOT[k]) for k in ('arch', 'level')}, 'flat': (FLAT, (7, 2))}

# Per frame: body sink, head sink, tail, then far legs (A/p) and near legs (B/D/P).
FRAMES = [
    # 0 near fore lands reaching; far hind planted under the hip; the other pair
    # has just left the ground behind.
    dict(dy=0, dyh=0, tail='flat', far='''
16: 18 AA 9 AA
17: 17 AA 10 AA
18: 16 pp 10 AA
19: 11 pp
''', near='''
16: 21 BD 9 BD
17: 22 BD 8 BD
18: 23 BD 7 PP
19: 24 PPP
'''),
    # 1
    dict(dy=0, dyh=0, tail='flat', far='''
16: 18 AA 9 AA
17: 17 pp 9 AA
18: 9 AA
19: 10 pp
''', near='''
16: 21 BD 9 BD
17: 21 BD 8 PP
18: 22 BD
19: 23 PPP
'''),
    # 2 body sinking over the planted pair, swinging paws passing underneath.
    dict(dy=1, dyh=0, tail='flat', far='''
17: 18 App 8 AA
18: 8 AA
19: 9 pp
''', near='''
17: 21 BD 9 BPP
18: 21 BD
19: 22 PPP
'''),
    # 3 lowest; the head catches up.
    dict(dy=1, dyh=1, tail='arch', far='''
17: 19 App 8 AA
18: 7 AA
19: 8 pp
''', near='''
17: 20 BD 10 BPP
18: 20 BD
19: 21 PPP
'''),
    # 4
    dict(dy=1, dyh=1, tail='arch', far='''
17: 19 AA 7 AA
18: 21 pp 6 AA
19: 7 pp
''', near='''
17: 20 BD 11 BD
18: 19 BD 12 PPP
19: 20 PPP
'''),
    # 5 pushing off the near fore and far hind toes; the other pair reaches.
    dict(dy=0, dyh=1, tail='arch', far='''
16: 19 AA 7 AA
17: 20 AA 6 AA
18: 22 pp 5 AA
19: 6 p
''', near='''
16: 20 BD 11 BD
17: 19 BD 12 BD
18: 18 BD 13 PPP
19: 19 PP
'''),
    # 6 far fore and near hind land.
    dict(dy=0, dyh=0, tail='level', far='''
16: 19 AA 7 AA
17: 20 AA 6 AA
18: 21 AA 5 pp
19: 22 pp
''', near='''
16: 20 BD 11 BD
17: 19 BD 12 BD
18: 18 PP 12 BD
19: 13 PPP
'''),
    # 7
    dict(dy=0, dyh=0, tail='level', far='''
16: 19 AA 7 AA
17: 19 AA 6 pp
18: 20 AA
19: 21 pp
''', near='''
16: 20 BD 11 BD
17: 19 PP 11 BD
18: 11 BD
19: 12 PPP
'''),
    # 8 sinking over the second pair.
    dict(dy=1, dyh=0, tail='level', far='''
17: 19 AA 7 App
18: 19 AA
19: 20 pp
''', near='''
17: 20 BPP 10 BD
18: 10 BD
19: 11 PPP
'''),
    # 9
    dict(dy=1, dyh=1, tail='arch', far='''
17: 18 AA 8 App
18: 18 AA
19: 19 pp
''', near='''
17: 21 BPP 10 BD
18: 9 BD
19: 10 PPP
'''),
    # 10
    dict(dy=1, dyh=1, tail='arch', far='''
17: 18 AA 9 AA
18: 17 AA 10 pp
19: 18 pp
''', near='''
17: 21 BD 9 BD
18: 23 PPP 8 BD
19: 9 PPP
'''),
    # 11 near fore reaching a pixel above its landing spot.
    dict(dy=0, dyh=1, tail='arch', far='''
16: 18 AA 9 AA
17: 17 AA 10 AA
18: 16 AA 11 pp
19: 17 p
''', near='''
16: 21 BD 9 BD
17: 22 BD 8 BD
18: 24 PPP 7 BD
19: 8 PP
'''),
]
assert len(FRAMES) == len(MS)


def raw(f):
    fr = FRAMES[f]
    dy = fr['dy']
    rows, root = TAILS[fr['tail']]
    trunk = {(x, y + dy): c for (x, y), c in runs(TRUNK).items()}
    return compose(runs(fr['far']), stamp(rows, 9, 12 + dy, *root), trunk, runs(fr['near']),
                   stamp(HEAD, 21, 8 + fr['dyh'], 0, 0))
