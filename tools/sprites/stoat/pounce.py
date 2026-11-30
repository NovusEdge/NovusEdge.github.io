"""Pounce: from the sit the front drops into a play-bow stalk, rump up and wiggling
with the tail whipping; it coils, springs straight up, jackknifes at the top and dives
nose and fore paws first onto the spot, pins it, looks down at it, and sits back up.
The site does not move the stoat for it, so the fore paws land on the pixels they left
(the sit's) and it ends on sit frame 0 at the same footprint."""
from stoat import d, stamp, runs, compose
from bound import HEAD, TAIL, TAIL_ROOT
from rest import SIT_FAR, SIT_NEAR, tail, head, sit, lift

# Head pitched nose-down for the dive and for looking at the pinned paws.
HEAD_DIVE = d('''
...LL..
..LIBL.
.BBBBBL
BBBBBKB
WWBBBBB
.WWWBBB
...WWBN
''')

# Head (drawing, top-left), tail, far legs, body, near legs. A tail is either a
# rest.tail tip name (tail on the ground) or (bound.TAIL name, root pixel). Poses
# with a nape row are the old upright-neck leans, drawn with rest.head.
POSE = {
    # Neck tipping forward off the sit, rump a pixel up.
    'lean1': dict(head=('up', 22, 5), tail='rest', far=SIT_FAR, body='''
8: 20 LL
9: 18 LLBB
10: 17 LBBBBB 23 WWWW
11: 16 LBBBBBB 23 WWWW
12: 14 LLBBBBBBB 23 WWW
13: 12 LLBBBBBBBBB 23 WWW
14: 11 LBBBBBBBBBBB 23 WW
15: 10 LBBBBBBD 18 WWWW
16: 10 BBBBBBBBD 19 WWW
17: 10 DBBBBBBBD 20 WW
18: 11 DBBBBD
19: 14 PPPPP
''', near=SIT_NEAR, nape='9: 21 LBB'),
    # Head going down toward the paws, elbows starting to bend, rump lifting.
    'lean2': dict(head=('up', 22, 8), tail='up1', far='''
16: 21 A
17: 22 A
18: 22 A
19: 21 pp
''', body='''
10: 13 LLLLBBB
11: 11 LLBBBBBBBBB
12: 10 LBBBBBBBBBBB
13: 9 LBBBBBBBBBBBBB 23 WWW
14: 9 BBBBBBBBBBBBBB 23 WW
15: 9 DBBBBBBBBB 19 WWWW
16: 10 DBBBBBD 17 WWWW
17: 11 DBBBBD
18: 13 BD
19: 14 PPPP
''', near='''
16: 22 BBD
17: 23 BD
18: 23 BD
19: 23 PPP
''', nape='12: 21 LBB'),
    # The stalk: a play-bow, chin and chest down behind the fore paws, rump high on
    # straight hind legs, tail up.
    'crouch': dict(head=('up', 22, 11), tail=('level', 9, 12), far='''
16: 10 AA
17: 11 AA
18: 11 AA 20 AA
19: 11 pp 21 pp
''', body='''
9: 10 LLLL
10: 9 LBBBBLL
11: 8 LBBBBBBBLL
12: 8 BBBBBBBBBBLL
13: 8 DBBBBBBBBBBBLL
14: 9 DBBBBBBBBBBBBB
15: 9 DDBBB 14 WWWW 18 BBBBB
16: 17 WWWWWWWWW
17: 18 WWW
''', near='''
15: 10 BBBD
16: 12 BBD
17: 13 BD 21 BBD
18: 13 BD 22 BBD
19: 13 PPP 23 PPP
'''),
    # Anticipation: everything sinks back and down onto the folded hind legs.
    'coil': dict(head=('up', 21, 11), tail=('arch', 9, 15), far='''
18: 19 AA
19: 21 pp 11 pp
''', body='''
10: 11 LLLLLL
11: 9 LLBBBBBBLL
12: 8 LBBBBBBBBBBL
13: 8 BBBBBBBBBBBBB
14: 8 DBBBBBBBBBBBB
15: 8 DBBBBBBBBBBBB
16: 9 DDBBBB 15 WWWW 19 BBWWW
17: 16 WWWW
''', near='''
17: 10 BBBBD 20 BBD
18: 12 BBD 21 BBD
19: 13 PPPP 23 PPP
'''),
    # Hind legs driving: the front comes up off the paws, body at 45 degrees.
    'push': dict(head=('up', 22, 7), tail=('arch', 9, 16), far='''
14: 19 AA
15: 20 pp
18: 10 AA
19: 11 pp
''', body='''
9: 19 LLL
10: 16 LLLBBB
11: 13 LLLBBBBBB
12: 11 LLBBBBBBBB 21 WWW
13: 9 LLBBBBBBBB 19 WWW
14: 8 LBBBBBBB 16 WWW
15: 8 BBBBBBB 15 WW
16: 8 DBBBBBB
17: 9 DD
''', near='''
13: 20 BBD
14: 21 BBD
15: 22 PP
17: 10 BBBBD
18: 12 BBD
19: 13 PPPP
'''),
    # Take-off: full stretch up off the hind toes, fore paws reaching.
    'takeoff': dict(head=('up', 22, 3), tail=('low', 11, 13), far='''
10: 22 AA
11: 23 pp
16: 10 AA
17: 10 AA
18: 11 AA
19: 11 pp
''', body='''
5: 20 LL
6: 18 LLBB
7: 17 LBBBB
8: 16 LBBBBB 22 WW
9: 15 LBBBBB 21 WW
10: 14 LBBBBB 20 WW
11: 13 LBBBBB 19 WW
12: 12 LBBBBB 18 W
13: 11 LBBBBBB
14: 11 DBBBBB
15: 11 DBBBB
''', near='''
9: 23 BBD
10: 25 PP
16: 12 BBD
17: 12 BD
18: 13 BD
19: 13 PP
'''),
    # Airborne, still rising: hind legs dangling, fore paws tucked to the chest.
    'rise': dict(head=('up', 21, 2), tail=('low', 11, 10), far='''
9: 21 AA
10: 21 pp
13: 10 AA
14: 10 AA
15: 10 pp
''', body='''
4: 17 LLLL
5: 15 LLBBBB
6: 14 LBBBBBB
7: 13 LBBBBBBB 21 WW
8: 12 LBBBBBBB 20 WW
9: 11 LBBBBBB 18 WW
10: 11 BBBBBBB 18 W
11: 11 DBBBBB
12: 11 DDBBB
''', near='''
8: 22 BBD
9: 23 PP
13: 12 BBD
14: 12 BD
15: 12 BD
16: 12 PP
'''),
    # Top of the jump: the back rainbows over, fore paws starting down.
    'apex': dict(head=('up', 21, 3), tail=('arch', 10, 7), far='''
9: 19 AA
10: 20 AA 9 AA
11: 21 pp 10 pp
''', body='''
2: 13 LLLLL
3: 11 LLBBBBBLL
4: 10 LBBBBBBBBBB
5: 9 LBBBBBBBBBBB
6: 9 BBBBBBBBBBBB
7: 9 DBBBB 14 WWWW 18 BBB 21 WW
8: 9 DBBBW 18 WWW
9: 9 DDBB
''', near='''
8: 20 BBD
9: 10 BBBD 21 BBD
10: 11 BBD 23 PP
11: 12 PP
'''),
    # Jackknifed: nose pointing at the spot, rump the highest thing.
    'tip': dict(head=('dive', 22, 4), tail=('level', 10, 6), far='''
9: 8 AA
10: 7 pp
11: 21 AA
12: 22 pp
''', body='''
2: 11 LLLLL
3: 9 LLBBBBBLL
4: 9 BBBBBBBBBLL
5: 9 BBBBBBBBBBBL
6: 9 DBBBBBBBBBBBB
7: 10 DDBBB 15 WW 17 BBBBB
8: 13 BWWWW 18 BBBB
9: 17 WWWBB
''', near='''
8: 10 BBBD
9: 10 BBD
10: 9 PPP 21 BBD
11: 22 BBD
12: 23 PPP
'''),
    # The dive: fore paws stretched down ahead of the nose, tail streaming up.
    'dive': dict(head=('dive', 22, 7), tail=('high', 10, 8), far='''
11: 8 AA
12: 7 pp
14: 21 AA
15: 22 AA
16: 23 pp
''', body='''
4: 11 LLLLL
5: 9 LLBBBBBLL
6: 9 BBBBBBBBBLL
7: 9 BBBBBBBBBBBL
8: 9 DBBBBBBBBBBBB
9: 10 DDBBB 15 WW 17 BBBBBB
10: 13 BWWWW 18 BBBBB
11: 17 WWWBBB
12: 19 WWW
''', near='''
10: 10 BBBD
11: 10 BBD
12: 9 PPP
13: 22 BBD
14: 23 BBD
15: 24 BD
16: 25 PPP
'''),
    # Fore paws hit their spot and the nose follows them down; rump still in the air.
    'land': dict(head=('dive', 22, 11), tail=('high', 9, 10), far='''
14: 9 AA
15: 10 AA
16: 10 pp
17: 19 AA
18: 20 AA
19: 21 pp
''', body='''
6: 10 LLLL
7: 9 LBBBBLL
8: 8 LBBBBBBBL
9: 8 BBBBBBBBBLL
10: 8 DBBBBBBBBBBL
11: 9 DBBBBBBBBBBBL
12: 10 DDBBBBBBBBBB
13: 12 BB 14 WWW 17 BBBBB
14: 15 WWWW 19 BBB
15: 17 WWW 20 BB
16: 19 WWW
''', near='''
13: 10 BBBD
14: 11 BBD
15: 12 BD
16: 12 PPP
17: 21 BBD
18: 22 BBD
19: 23 PPP
'''),
}
HEADS = {'up': HEAD, 'dive': HEAD_DIVE}


def pose(name, wiggle=0, look=False):
    """wiggle 1 lifts the stalking rump a pixel and whips the tail up; look tips the
    head down at the pinned paws."""
    fr = POSE[name]
    hn, hx, hy = fr['head']
    if isinstance(fr['tail'], str):
        tl = tail(fr['tail'])
    else:
        tn, tx, ty = ('high', 9, 12) if wiggle else fr['tail']
        tl = stamp(TAIL[tn], tx, ty, *TAIL_ROOT[tn])
    if 'nape' in fr:
        hd = {**head(hx, hy), **runs(fr['nape'])}
    else:
        hd = stamp(HEADS['dive' if look else hn], hx, hy, 0, 0)
    g = compose(runs(fr['far']), tl, runs(fr['body']), runs(fr['near']), hd)
    if wiggle:
        lift(g, 8, 13, 8, 18)
    return g


SEQ = (
    [(lambda: sit(), 160),
     (lambda: pose('lean1'), 50),
     (lambda: pose('lean2'), 50),
     (lambda: pose('crouch'), 220)]
    + [(lambda w=w: pose('crouch', w), ms) for w, ms in
       [(1, 70), (0, 70), (1, 70), (0, 70), (1, 70), (0, 130)]]
    + [(lambda: pose('coil'), 90),
       (lambda: pose('push'), 40),
       (lambda: pose('takeoff'), 40),
       (lambda: pose('rise'), 45),
       (lambda: pose('apex'), 60),
       (lambda: pose('tip'), 50),
       (lambda: pose('dive'), 40),
       (lambda: pose('land'), 55),
       (lambda: pose('crouch', 1), 60),
       (lambda: pose('crouch', look=True), 380),
       (lambda: pose('crouch'), 110),
       (lambda: pose('lean2'), 55),
       (lambda: pose('lean1'), 55),
       (lambda: sit(breath=1), 60),
       (lambda: sit(), 300)]
)
FRAMES = SEQ
MS = [ms for _, ms in SEQ]


def raw(f):
    return SEQ[f][0]()
