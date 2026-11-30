"""Writes stoat.json and the review sheets in sheets/."""
import json, os, sys
from PIL import Image, ImageDraw, ImageFont

OUT = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, OUT)
import bound, trot, periscope, peek, sit, sit_down, groom, curl, sleep, wake  # noqa: E402
import startle, pounce, chase_tail, confused, happy  # noqa: E402
from stoat import PALETTES, EFFECTS, W, H, GROUND, BG, render, finish  # noqa: E402

CLIPS = {'bound': bound, 'trot': trot, 'periscope': periscope, 'peek': peek, 'sit': sit, 'sit_down': sit_down,
         'groom': groom, 'curl': curl, 'sleep': sleep, 'wake': wake, 'startle': startle,
         'pounce': pounce, 'chase_tail': chase_tail, 'confused': confused, 'happy': happy}
# chase_tail, confused and happy are one-shots: the site plays each once and sits again
LOOP = {'bound': True, 'trot': True, 'sit': True, 'groom': True, 'curl': True, 'sleep': True}
# Playback speed per clip, as the client asked for it: every frame's ms is divided by
# the clip's tempo (half rounds up). The slow loops play faster than they were keyed
# and groom a little slower; sit_down and wake got more drawings
# instead. Clips not listed play as keyed.
TEMPO = {'sit': 1.75, 'curl': 1.75, 'sleep': 1.75, 'groom': 0.8}

# The site moves a travelling clip its TRAVEL px per frame, the distance its planted
# paws are drawn stepping back, so they stay put on the page. bound covers 2 px a
# frame (about 46 px a second, the speed the client asked for) and trot 1.
TRAVELLING = {'bound': bound, 'trot': trot}


def timings(name, mod):
    t = TEMPO.get(name, 1)
    return [int(ms / t + 0.5) for ms in mod.MS]


def frames(mod):
    return [finish(mod.raw(i)) for i in range(len(mod.FRAMES))]


def check_frame(px, where):
    assert len(px) == H and all(len(r) == W for r in px), where
    # Fill may touch the bottom row (feet, and bodies rising from below) but no other edge.
    edge = px[0] + ''.join(r[0] + r[-1] for r in px[:-1])
    assert set(edge) <= set('.O'), (where, 'fill touches canvas edge')


def planted(fs, frames, pick):
    """The near paw (a P run on the ground row) of each listed frame; pick takes the
    fore (-1) or hind (0) one where both pairs are down."""
    def starts(row):
        return [x for x, c in enumerate(row) if c == 'P' and (x == 0 or row[x - 1] != 'P')]
    return [starts(fs[f][GROUND])[pick] for f in frames]


def check_travel(name, fs, stances, air=()):
    """Planted paws step back TRAVEL px a frame; nothing touches down in the air."""
    step = TRAVELLING[name].TRAVEL
    for frames, pick in stances:
        xs = planted(fs, frames, pick)
        assert all(a - b == step for a, b in zip(xs, xs[1:])), (name, frames, xs)
    assert all('P' not in fs[f][GROUND] for f in air), (name, 'paw down in the air')


def check_rise(name, fs):
    for i in (0, -1):
        filled = sum(c not in '.O' for r in fs[i] for c in r)
        assert filled <= 12, (name, i, filled)


def check_ends(r):
    """Resting clips hand over to each other on sit frame 0."""
    s0 = r['sit'][0]
    assert r['sit_down'][0] == r['bound'][0], 'sit_down starts on the bound landing'
    assert r['wake'][0] == r['sleep'][0], 'wake starts on sleep frame 0'
    for name in ('sit_down', 'wake', 'startle', 'pounce'):
        assert r[name][-1] == s0, (name, 'ends on sit frame 0')
    for name in ('groom', 'startle', 'pounce', 'happy'):
        assert r[name][0] == s0, (name, 'starts on sit frame 0')
    assert r['happy'][-1] == s0, 'happy ends on sit frame 0'
    # confused carries its "?" from the first frame; under it, it is the sit.
    bare = [''.join('.' if c in EFFECTS else c for c in row) for row in r['confused'][0]]
    assert bare == s0, 'confused starts on sit frame 0'


def font(sz):
    for p in ('/usr/share/fonts/TTF/DejaVuSansMono.ttf', '/usr/share/fonts/dejavu/DejaVuSansMono.ttf'):
        if os.path.exists(p):
            return ImageFont.truetype(p, sz)
    return ImageFont.load_default()


def sheet(fs, ms, path, s=6, gap=10, lab=34):
    n = len(fs)
    ft = font(14)
    im = Image.new('RGB', (gap + n * (W * s + gap), lab + len(PALETTES) * (H * s + gap) + gap), BG)
    dr = ImageDraw.Draw(im)
    for i in range(n):
        x = gap + i * (W * s + gap)
        dr.text((x, 4), f'{i + 1:02d}', fill=(220, 220, 228), font=ft)
        dr.text((x, 19), f'{ms[i]} ms', fill=(130, 130, 145), font=ft)
        for r, pal in enumerate(PALETTES.values()):
            y = lab + r * (H * s + gap)
            im.paste(render(fs[i], pal, s), (x, y))
            # Ground line: the page edge the sprite stands on.
            dr.line([x, y + H * s, x + W * s - 1, y + H * s], fill=(60, 60, 72))
    im.save(path)


def main():
    anims, rendered = {}, {}
    for name, mod in CLIPS.items():
        fs = frames(mod)
        for i, px in enumerate(fs):
            check_frame(px, (name, i))
        rendered[name] = fs
        clip = {'loop': LOOP.get(name, False),
                'frames': [{'ms': ms, 'px': px} for ms, px in zip(timings(name, mod), fs)]}
        if name in TRAVELLING:
            clip['travel'] = mod.TRAVEL
        anims[name] = clip
    check_travel('bound', rendered['bound'], [(bound.FORE_DOWN, -1), (bound.HIND_DOWN, 0)],
                 air=range(8, 17))
    check_travel('trot', rendered['trot'], [(range(0, 6), -1), (range(6, 12), 0)])
    check_rise('periscope', rendered['periscope'])
    check_rise('peek', rendered['peek'])
    check_ends(rendered)
    letters = set()
    for a in anims.values():
        for fr in a['frames']:
            letters |= set(''.join(fr['px']))
    letters.discard('.')
    for coat, pal in PALETTES.items():
        assert letters <= set(pal), (coat, letters - set(pal))
        assert set(pal) == set(PALETTES['summer']), coat
    data = {'w': W, 'h': H, 'palette': PALETTES['summer'], 'palettes': PALETTES, 'animations': anims}
    with open(os.path.join(OUT, 'stoat.json'), 'w') as f:
        f.write(json.dumps(data, separators=(',', ':')))

    os.makedirs(os.path.join(OUT, 'sheets'), exist_ok=True)
    for name, mod in CLIPS.items():
        sheet(rendered[name], timings(name, mod), os.path.join(OUT, 'sheets', f'{name}.png'))
    with open(os.path.join(OUT, 'preview.tpl.html')) as f:
        page = f.read().replace('/*SPRITE*/', json.dumps(data, separators=(',', ':')))
    with open(os.path.join(OUT, 'preview.html'), 'w') as f:
        f.write(page)
    for name, a in anims.items():
        print(name, len(a['frames']), 'frames', sum(f['ms'] for f in a['frames']), 'ms')


if __name__ == '__main__':
    main()
