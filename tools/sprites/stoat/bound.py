"""The bound: the stoat's arched-back lope, facing right, 18 frames, 2 px per frame.

The fore paws land ahead of the chin and the front squashes down over them; the hips
swing in under the belly and throw the back into a tall arch with all four paws
bunched; the hind legs fire and the body unrolls into a long leap that rises three
pixels and pitches nose-down for the next landing. The tail lags the rump: tip left
high when the rump drops, left low when it kicks up. Ears lie flat in the air and pop
up on landing.

Fore paws are planted on frames 17 and 0-3, hind paws on 3-7, each stepping back
TRAVEL px a frame; 8-16 are airborne. Frame 0 has the fore paws on the sit's pixels,
which is where sit_down takes over. Each pair of legs moves together with the far one
two pixels behind: the stoat's paired 2x2 bound.

Every frame is hand placed as pixel runs (stoat.runs); head and tail are shared
drawings stamped at an anchor. build.py outlines and crops."""
from stoat import d, stamp, runs, compose

TRAVEL = 2
FORE_DOWN = [17, 0, 1, 2, 3]
HIND_DOWN = [3, 4, 5, 6, 7]
# The squash, the full arch and the top of the leap hold a touch longer than the
# frames that carry the body between them.
MS = [45, 50, 45, 50, 50, 40, 40, 40, 40, 40, 45, 45, 40, 40, 40, 40, 40, 45]

HEAD = d('''
..LL.....
BLIBLLL..
BBBBBKBL.
BBBBBBBBN
WWWWWWW..
''')
# Ears laid flat along the skull, for the air.
HEAD_FLAT = d('''
.LL......
LLIBLLL..
BBBBBKBL.
BBBBBBBBN
WWWWWWW..
''')
HEADS = {'up': HEAD, 'flat': HEAD_FLAT}

# Each tail is stamped by its root: the bottom-right pixel, which tucks into the rump.
TAIL = {
    # Rising to the tip.
    'level': d('''
SS......
TTS.....
TTTLL...
.TBBBLL.
....BBBB
'''),
    # Straight back, tip flicked up.
    'arch': d('''
SS......
TTS.....
TTTLLLL.
.TBBBBBB
'''),
    # Whipped up steep after the rump drops.
    'high': d('''
.SS....
TTS....
TTT....
.TBL...
..BLL..
...BBL.
....BBL
.....BB
'''),
    # Tip left hanging as the rump kicks up.
    'low': d('''
....LLLL
.LLLBBBB
SSBBB...
TTT.....
TTT.....
'''),
}
TAIL_ROOT = {'level': (7, 4), 'arch': (7, 3), 'high': (6, 7), 'low': (7, 1)}

# Per frame: head (drawing, top-left), tail (name, root pixel), then far legs (A/p),
# body, near legs (B/D/P) as runs, painted far, tail, body, near, head.
FRAMES = [
    # 0 front sinking over the planted fore paws, head dipping; rump still high from
    # the leap, hind legs swinging forward under the belly.
    dict(head=('up', 21, 8), tail=('level', 10, 10), far='''
15: 17 AA
16: 18 AA 10 AA
17: 19 AA 11 AAA
18: 20 AA
19: 21 pp
''', body='''
8: 9 LLLL
9: 8 LBBBBLLL
10: 8 BBBBBBBBLLL
11: 8 DBBBBBBBBBBLL
12: 9 DBBBBBBBBBBB
13: 10 DBBBBBBBBBB 21 WWW
14: 11 DDBBBWWWWWW
15: 14 WWWW
''', near='''
15: 11 BBB 19 BBD
16: 12 BBD 20 BBD
17: 14 PPP 21 BBD
18: 22 BD
19: 23 PPP
'''),
    # 1 the squash: chest at its lowest over short bent forelegs, hips rolling up.
    dict(head=('up', 20, 8), tail=('level', 10, 9), far='''
15: 10 AA
16: 11 AAA 18 AA
17: 13 pp 18 AA
18: 19 AA
19: 19 pp
''', body='''
6: 10 LLLL
7: 9 LBBBBLL
8: 8 LBBBBBBBLL
9: 8 BBBBBBBBBBLL
10: 8 BBBBBBBBBBBB
11: 9 DBBBBBBBBBB
12: 10 DBBBBBBBBB
13: 10 DDBBBBBBBB 20 WWW
14: 12 BBB 15 WWWWWWWW
15: 17 WWWWW
''', near='''
14: 11 BBBD
15: 12 BBBD
16: 14 BBD 20 BBD
17: 15 PPP 20 BBD
18: 21 BD
19: 21 PPP
'''),
    # 2 the arch nearly full: hind paws a pixel off the ground behind the fore paws.
    dict(head=('up', 20, 8), tail=('level', 10, 10), far='''
14: 16 AA
15: 9 AA 16 AA
16: 10 AA 17 AA
17: 11 AA 17 AA
18: 11 pp 17 AA
19: 17 pp
''', body='''
4: 12 LLLL
5: 10 LLBBBBLL
6: 9 LBBBBBBBBL
7: 9 BBBBBBBBBBL
8: 8 LBBBBBBBBBBB
9: 8 BBBBBBBBBBBB
10: 8 BBBBBBBBBBBB
11: 8 DBBBBB 14 WW 16 BBBB
12: 9 DBBBB 14 WWW 17 BBBB
13: 9 DDBBBW 16 WWBBB 21 WW
''', near='''
14: 10 BBBBD 18 BBD
15: 11 BBBD 18 BBD
16: 12 BBD 19 BD
17: 13 BD 19 BD
18: 13 PPP 19 BD
19: 19 PPP
'''),
    # 3 full gather: all four paws bunched, the back at its tallest, tail whipping up.
    dict(head=('up', 19, 8), tail=('high', 8, 11), far='''
14: 16 AA
15: 8 AA 16 AA
16: 9 AA 15 AA
17: 9 AA 15 AA
18: 9 AA 15 AA
19: 10 pp 15 pp
''', body='''
3: 12 LLLL
4: 10 LLBBBBLL
5: 9 LBBBBBBBBL
6: 8 LBBBBBBBBBB
7: 8 BBBBBBBBBBB
8: 7 LBBBBBBBBBBB
9: 7 BBBBBBBBBBBB
10: 7 BBBBBBBBBBBB
11: 7 DBBBBB 13 WW 15 BBBB
12: 8 DBBBB 13 WWWW 17 BBB
13: 8 DDBBBW 15 WWBBB 20 WW
''', near='''
14: 9 BBBBD 18 BBD
15: 10 BBBD 18 BBD
16: 11 BBD 18 BD
17: 11 BD 17 BD
18: 11 BD 17 BD
19: 12 PPP 17 PPP
'''),
    # 4 coiled on the hind legs; fore paws peel off and fold back, chest lifting.
    dict(head=('up', 19, 7), tail=('high', 8, 11), far='''
14: 14 AA
15: 7 A 13 AA
16: 7 AA 12 AA
17: 7 AA 12 pp
18: 7 AA
19: 8 pp
''', body='''
3: 13 LLLL
4: 11 LLBBBBLL
5: 9 LLBBBBBBBB
6: 8 LBBBBBBBBBB
7: 8 BBBBBBBBBBB
8: 7 LBBBBBBBBBBB
9: 7 BBBBBBBBBBBB
10: 7 BBBBBBB 14 WW 16 BBB
11: 7 DBBBBB 13 WWWW 17 BB
12: 8 DBBBBW 15 WWWWWWW
13: 8 DDBBB 16 WWW
''', near='''
14: 8 DBBBD 16 BBD
15: 9 BBBD 15 BBD
16: 9 BBD 14 BD
17: 9 BD 13 PP
18: 9 BD
19: 10 PPP
'''),
    # 5 hind legs start to drive: the arch unrolls up and forward off the low rump,
    # forelegs tucked.
    dict(head=('up', 20, 5), tail=('level', 9, 12), far='''
13: 15 AA
14: 15 App
15: 6 AA
16: 6 AA
17: 6 AA
18: 6 AA
19: 6 pp
''', body='''
5: 15 LLLL
6: 13 LLBBBBLL
7: 11 LLBBBBBBBB
8: 10 LBBBBBBBBBB
9: 9 LBBBBBBBBBBB
10: 8 LBBBBBBBBB 18 WWWW
11: 8 BBBBBBBB 16 WWWW
12: 8 BBBBBBB 15 WWW
13: 8 DBBBBBW
14: 8 DDBBB
''', near='''
12: 18 BBD
13: 17 BBD
14: 18 BPP
15: 8 BBBD
16: 8 BBD
17: 8 BD
18: 8 BD
19: 8 PPP
'''),
    # 6 pushing: body a long rising diagonal, forelegs starting to reach.
    dict(head=('up', 21, 4), tail=('arch', 9, 10), far='''
11: 17 AA
12: 18 AA
13: 20 pp
14: 6 AA
15: 5 AA
16: 5 AA
17: 4 AA
18: 4 AA
19: 4 pp
''', body='''
5: 17 LLLL
6: 14 LLLBBBB
7: 11 LLLBBBBBBB
8: 9 LLBBBBBBBBBB
9: 8 LBBBBBBBBBB 19 WWWW
10: 8 BBBBBBBB 16 WWWWW
11: 8 DBBBB 13 WWWW
12: 8 DDBBB
''', near='''
11: 19 BBD
12: 20 BBD
13: 8 BBBD 22 PPP
14: 8 BBD
15: 7 BBD
16: 7 BD
17: 6 BD
18: 6 BD
19: 6 PPP
'''),
    # 7 toe-off: hind legs at full stretch behind, the toes leave last.
    dict(head=('flat', 22, 3), tail=('arch', 9, 9), far='''
10: 18 AA
11: 19 AA
12: 21 AA
13: 5 AA 22 pp
14: 5 AA
15: 4 AA
16: 4 AA
17: 3 AA
18: 2 AA
19: 2 pp
''', body='''
4: 18 LLLL
5: 15 LLLBBBB
6: 12 LLLBBBBBBB
7: 10 LLBBBBBBBBBB
8: 8 LLBBBBBBBBBB 20 WWWW
9: 8 BBBBBBBBB 17 WWWWW
10: 8 DBBBBB 14 WWWW
11: 8 DDBBBB
''', near='''
10: 20 BBD
11: 21 BBD
12: 8 BBBD 23 BD
13: 7 BBBD 24 PPP
14: 7 BBD
15: 6 BBD
16: 6 BD
17: 5 BD
18: 4 BD
19: 4 PP
'''),
    # 8 off the ground: hind legs trailing, tip of the tail left behind and low.
    dict(head=('flat', 22, 3), tail=('arch', 9, 8), far='''
10: 18 AA
11: 20 AA
12: 5 AA 22 pp
13: 4 AA
14: 3 AA
15: 2 pp
''', body='''
4: 18 LLLL
5: 14 LLLLBBBB
6: 10 LLLLBBBBBBBB
7: 8 LLBBBBBBBBBBBB
8: 8 BBBBBBBBBBB 19 WWWWW
9: 8 DBBBBBB 15 WWWWWW
10: 9 DDBBBB
''', near='''
10: 20 BBD
11: 8 BBBD 22 BBD
12: 7 BBD 24 PPP
13: 6 BBD
14: 5 BD
15: 4 BD
16: 3 PP
'''),
    # 9 rising, levelling out: hind legs streaming straight back, body drawn thin.
    dict(head=('flat', 22, 2), tail=('arch', 9, 6), far='''
9: 18 AA
10: 3 AA 20 AA
11: 1 pp 22 pp
''', body='''
4: 15 LLLLLLL
5: 10 LLLLLBBBBBBB
6: 8 LLBBBBBBBBBBBB
7: 8 DBBBBBBBBBBB 20 WWWW
8: 9 DDBBBB 15 WWWWWWW
''', near='''
9: 7 BBB 20 BBD
10: 5 BBD 22 BBD
11: 3 PPB 24 PPP
'''),
    # 10 top of the leap: level, everything at full stretch.
    dict(head=('flat', 22, 2), tail=('arch', 9, 5), far='''
8: 19 AA
9: 3 AA 21 App
10: 1 pp
''', body='''
4: 9 LLLLLLLLLLLLL
5: 8 LBBBBBBBBBBBBB
6: 8 DBBBBBBBBBB 19 WWWWW
7: 9 DDBBB 14 WWWWWWWW
''', near='''
8: 7 BBBD 21 BBD
9: 5 BBD 23 BB 25 PPP
10: 3 PPB
'''),
    # 11 still at the top, tipping forward: rump up a pixel, hind legs folding.
    dict(head=('flat', 22, 2), tail=('arch', 9, 5), far='''
8: 18 AA
9: 5 AA 20 AA
10: 3 pp 22 pp
''', body='''
3: 9 LLLLL
4: 8 LBBBBBLLLLLLLL
5: 8 BBBBBBBBBBBBBB
6: 8 DBBBBBBBBBB 19 WWWWW
7: 9 DDBBBBB 16 WWWWWW
''', near='''
8: 8 BBBD 20 BBD
9: 7 BBD 22 BBD
10: 5 PPB 24 PPP
'''),
    # 12 coming down nose first, hind paws hanging under the rump.
    dict(head=('flat', 22, 3), tail=('level', 9, 6), far='''
10: 6 AA 19 AA
11: 5 pp 21 AA
12: 22 pp
''', body='''
3: 9 LLLL
4: 8 LBBBBLLLL
5: 8 BBBBBBBBBLLLLL
6: 8 DBBBBBBBBBBBBB
7: 9 DBBBBBBBBBBBB
8: 10 DDBBBBB 17 WWWWWWW
9: 13 WWWWWWW
''', near='''
9: 8 BBBD 20 BBD
10: 8 BBD 21 BBD
11: 7 PPP 23 BD
12: 24 PPP
'''),
    # 13
    dict(head=('flat', 22, 4), tail=('level', 9, 7), far='''
11: 7 AA 19 AA
12: 7 pp 21 AA
13: 22 pp
''', body='''
4: 9 LLLL
5: 8 LBBBBLLLL
6: 8 BBBBBBBBBLLLLL
7: 8 DBBBBBBBBBBBBB
8: 9 DBBBBBBBBBBBB
9: 10 DDBBBBB 17 WWWWWWW
10: 13 WWWWWWW
''', near='''
10: 9 BBB 20 BBD
11: 9 BBD 21 BBD
12: 9 PPP 23 BD
13: 24 PPP
'''),
    # 14 forelegs lengthening toward the ground, hind legs coming through.
    dict(head=('flat', 22, 5), tail=('level', 9, 8), far='''
12: 8 AA 19 AA
13: 8 pp 20 AA
14: 22 AA
15: 23 pp
''', body='''
5: 9 LLLL
6: 8 LBBBBLLLL
7: 8 BBBBBBBBBLLLL
8: 8 DBBBBBBBBBBBBL
9: 9 DBBBBBBBBBBBB
10: 10 DDBBBBB 17 WWWWWWW
11: 13 WWWWWWW
''', near='''
11: 9 BBBD 20 BBD
12: 10 BBD 21 BBD
13: 10 PPP 22 BBD
14: 24 BD
15: 25 PPP
'''),
    # 15
    dict(head=('up', 22, 6), tail=('level', 9, 9), far='''
13: 8 AA 19 AA
14: 9 pp 20 AA
15: 22 AA
16: 23 AA
17: 24 pp
''', body='''
6: 9 LLLL
7: 8 LBBBBLLLL
8: 8 BBBBBBBBBLLLL
9: 8 DBBBBBBBBBBBBL
10: 9 DBBBBBBBBBBBB
11: 10 DDBBBBB 17 WWWWWWW
12: 13 WWWWWWW
''', near='''
12: 9 BBBD 20 BBD
13: 10 BBD 21 BBD
14: 11 PPP 22 BBD
15: 24 BD
16: 25 BD
17: 26 PPP
'''),
    # 16 fore paws a pixel above the spot they land on, head lifting to meet it.
    dict(head=('up', 22, 6), tail=('level', 9, 10), far='''
14: 8 AA 19 AA
15: 9 AAA 20 AA
16: 22 AA
17: 23 AA
18: 24 pp
''', body='''
7: 9 LLLL
8: 8 LBBBBLLLL
9: 8 BBBBBBBBBLLLL
10: 8 DBBBBBBBBBBBBL
11: 9 DBBBBBBBBBBBB
12: 10 DDBBBBB 17 WWWWWWW
13: 13 WWWWWWW
''', near='''
13: 9 BBBD 20 BBD
14: 10 BBD 21 BBD
15: 12 PPP 22 BBD
16: 24 BD
17: 25 BD
18: 26 PPP
'''),
    # 17 fore contact: both forelegs reach the ground straight, the rear still high.
    dict(head=('up', 21, 7), tail=('level', 9, 10), far='''
14: 17 AA
15: 8 AA 18 AA
16: 9 AAA 19 AA
17: 21 AA
18: 22 AA
19: 23 pp
''', body='''
8: 8 LLLL
9: 7 LBBBBLLLL
10: 7 BBBBBBBBBLLLLL
11: 7 DBBBBBBBBBBBBB
12: 8 DBBBBBBBBBBBB 21 WWW
13: 9 DDBBBBBBWWWWWW
14: 12 WWWWWW
''', near='''
14: 9 BBB 19 BBD
15: 10 BBD 20 BBD
16: 13 PPP 21 BBD
17: 23 BD
18: 24 BD
19: 25 PPP
'''),
]
assert len(FRAMES) == len(MS)


def raw(f):
    fr = FRAMES[f]
    name, tx, ty = fr['tail']
    hn, hx, hy = fr['head']
    return compose(runs(fr['far']), stamp(TAIL[name], tx, ty, *TAIL_ROOT[name]), runs(fr['body']),
                   runs(fr['near']), stamp(HEADS[hn], hx, hy, 0, 0))
