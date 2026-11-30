"""Happy: the sit ducks and pops into two little hops on the spot, tail flung up, a
heart coming off the back of the head; then it settles with the tail carried high and
flicking, a slow blink with a blush, a second heart, and the tail comes back down.
It starts and ends on sit frame 0."""
from stoat import d, stamp, runs, compose
from rest import SIT_FAR, SIT_BODY, SIT_NEAR, SIT_HEAD, head, tail, shift

HEART = d('''
R.R
RRR
.R.
''')
RISE = [(16, 6), (16, 4), (15, 3), (15, 1)]


def heart(k):
    """A heart k frames after it appears: a single pixel off the head, then full size,
    rising and drifting back as it slows; gone after five."""
    if k is None or k >= 5:
        return {}
    if k == 0:
        return {(19, 7): 'R'}
    return stamp(HEART, *RISE[k - 1], 0, 0)


# (tail, duck, eye, blush, hop, heart frame, ms). duck drops the head a row into
# the shoulders (the squash before and after a hop); hop lifts the whole stoat that
# many pixels off the ground. The sit's ears are two rows under the canvas top, so
# two pixels is as high as it can go.
SEQ = [
    ('rest', 0, 'open', False, 0, None, 140),
    ('up1', 1, 'open', False, 0, None, 70),       # duck
    ('up2', 0, 'open', False, 1, None, 45),       # first hop
    ('half', 0, 'open', False, 2, 0, 60),
    ('raised', 0, 'open', False, 1, 1, 45),
    ('raised', 1, 'open', False, 0, 2, 70),       # land, duck
    ('sway_r', 0, 'open', False, 1, 3, 45),       # second hop
    ('sway_r2', 0, 'shut', False, 2, 4, 60),
    ('sway_r', 0, 'open', False, 1, None, 45),
    ('raised', 1, 'open', False, 0, None, 70),    # land
    ('raised', 0, 'open', False, 0, None, 160),
    ('sway_r', 0, 'open', False, 0, None, 50),    # tail flick
    ('sway_r2', 0, 'open', False, 0, None, 120),
    ('sway_r', 0, 'open', False, 0, None, 50),
    ('raised', 0, 'half', True, 0, 0, 140),       # slow blink, second heart
    ('raised', 0, 'shut', True, 0, 1, 200),
    ('raised', 0, 'shut', True, 0, 2, 200),
    ('raised', 0, 'shut', True, 0, 3, 200),
    ('raised', 0, 'half', True, 0, 4, 140),
    ('raised', 0, 'open', False, 0, None, 220),
    ('half', 0, 'open', False, 0, None, 50),
    ('up2', 0, 'open', False, 0, None, 50),
    ('rest', 0, 'open', False, 0, None, 120),
]


def raw(f):
    tip, duck, eye, blush, hop, k, _ = SEQ[f]
    hx, hy = SIT_HEAD
    hy += duck
    # A pink pixel on the cheek under the eye.
    cheek = {(hx + 5, hy + 3): 'R'} if blush else {}
    g = compose(runs(SIT_FAR), tail(tip), runs(SIT_BODY), runs(SIT_NEAR),
                head(hx, hy, eye), runs(f'{hy + 4}: 21 LBB'), cheek)
    if hop:
        g = shift(g, 0, -hop)
    for (x, y), c in heart(k).items():
        g[y][x] = c
    return g


FRAMES = SEQ
MS = [ms for *_, ms in SEQ]
