import { describe, expect, it } from 'vitest'
import { CHASE_TAIL_PER_TICK, clipFor, initPet, NEAR_COOLDOWN, petReducer, stoatSpot, ZOOMIES_PER_TICK, type PetEvent, type PetState } from './pet-brain'

const run = (s: PetState, ...events: PetEvent[]) => events.reduce(petReducer, s)
const tick = (now: number, roll = 1, width = 500, desk: number | null = null): PetEvent => ({ type: 'tick', now, width, roll, desk })

describe('idle chain', () => {
  it('sits, grooms, curls, then sleeps as the page sits untouched', () => {
    const s = initPet(0, 100, false)
    expect(run(s, tick(19_000)).mode).toBe('idle')
    expect(run(s, tick(21_000)).mode).toBe('groom')
    expect(run(s, tick(41_000)).mode).toBe('loaf')
    expect(run(s, tick(61_000)).mode).toBe('sleep')
  })

  it('wakes on input and settles back to idle', () => {
    const woke = run(initPet(0, 100, false), tick(61_000), { type: 'input', now: 62_000 })
    expect(woke.mode).toBe('wake')
    expect(run(woke, { type: 'end', now: 63_000 }).mode).toBe('idle')
  })
})

describe('input throttling', () => {
  it('returns the same state for a burst of input while idle', () => {
    const s = initPet(0, 100, false)
    expect(petReducer(s, { type: 'input', now: 100 })).toBe(s)
    expect(petReducer(s, { type: 'input', now: 300 })).not.toBe(s)
  })
})

describe('desk nap', () => {
  it('sometimes walks to the desk to sleep instead of sleeping where it is', () => {
    const going = run(initPet(0, 100, false), tick(61_000, 0.1, 500, 30))
    expect(going).toMatchObject({ mode: 'run', target: 30, napAtDesk: true })
    const arrived = run(going, { type: 'step', now: 62_000, px: 70 })
    expect(arrived).toMatchObject({ mode: 'desk_nap', x: 30, target: null, napAtDesk: false })
    expect(run(arrived, { type: 'input', now: 63_000 }).mode).toBe('wake')
  })

  it('sleeps on the floor when there is no desk or the roll misses', () => {
    expect(run(initPet(0, 100, false), tick(61_000, 0.1, 500, null)).mode).toBe('sleep')
    expect(run(initPet(0, 100, false), tick(61_000, 0.9, 500, 30)).mode).toBe('sleep')
  })

  it('stays napping through route changes', () => {
    const napping = run(initPet(0, 30, false), tick(61_000, 0.1, 500, 30))
    expect(napping.mode).toBe('desk_nap')
    expect(run(napping, { type: 'go', now: 62_000, target: 200 }).mode).toBe('desk_nap')
  })
})

describe('reactions', () => {
  it('startles on hover, and not while asleep', () => {
    expect(run(initPet(0, 100, false), { type: 'hover', now: 1 }).mode).toBe('startle')
    expect(run(initPet(0, 100, false), tick(61_000), { type: 'hover', now: 61_500 }).mode).toBe('sleep')
  })

  it('answers a click with confusion, a pounce, a peek or a happy hop, then settles', () => {
    const s = initPet(0, 100, false)
    expect(run(s, { type: 'click', now: 1, roll: 0.1 }).mode).toBe('confused')
    expect(run(s, { type: 'click', now: 1, roll: 0.4 }).mode).toBe('pounce')
    expect(run(s, { type: 'click', now: 1, roll: 0.7 }).mode).toBe('peek')
    expect(run(s, { type: 'click', now: 1, roll: 0.9 }).mode).toBe('happy')
    for (const roll of [0.1, 0.9]) {
      expect(run(s, { type: 'click', now: 1, roll }, { type: 'end', now: 2 }).mode).toBe('idle')
    }
  })

  it('sometimes chases its tail while sitting idle, and sits again after', () => {
    const s = initPet(0, 100, false)
    const chasing = run(s, tick(1_000, ZOOMIES_PER_TICK + CHASE_TAIL_PER_TICK / 2))
    expect(chasing.mode).toBe('chase_tail')
    expect(run(chasing, tick(2_000)).mode).toBe('chase_tail')
    expect(run(chasing, { type: 'end', now: 3_000 }).mode).toBe('idle')
    expect(run(s, tick(1_000, ZOOMIES_PER_TICK + CHASE_TAIL_PER_TICK)).mode).toBe('idle')
    expect(run(s, tick(21_000, ZOOMIES_PER_TICK)).mode).toBe('groom')
  })

  it('periscopes toward a near pointer at most once per cooldown', () => {
    const s = initPet(0, 100, false)
    const looked = run(s, { type: 'near', now: 10_000, dir: -1 })
    expect(looked).toMatchObject({ mode: 'periscope', dir: -1 })
    const settled = run(looked, { type: 'end', now: 12_000 })
    expect(run(settled, { type: 'near', now: 12_000, dir: 1 }).mode).toBe('idle')
    expect(run(settled, { type: 'near', now: 10_000 + NEAR_COOLDOWN, dir: 1 }).mode).toBe('periscope')
  })
})

describe('moving', () => {
  it('walks to a near target and bounds to a far one, facing the way it goes', () => {
    const s = initPet(0, 100, false)
    expect(run(s, { type: 'go', now: 1, target: 110 })).toMatchObject({ mode: 'walk', dir: 1 })
    expect(run(s, { type: 'go', now: 1, target: 10 })).toMatchObject({ mode: 'run', dir: -1 })
  })

  it('sits down on arrival without overshooting', () => {
    const walking = run(initPet(0, 100, false), { type: 'go', now: 1, target: 103 })
    const s = run(walking, { type: 'step', now: 2, px: 2 }, { type: 'step', now: 3, px: 2 })
    expect(s).toMatchObject({ mode: 'sit_down', x: 103, target: null })
  })

  it('follows pixel-me only on a good roll and only while resting awake', () => {
    const s = initPet(0, 100, false)
    expect(run(s, { type: 'follow', now: 1, target: 200, roll: 0.1 })).toMatchObject({ mode: 'run', target: 200 })
    expect(run(s, { type: 'follow', now: 1, target: 200, roll: 0.9 }).mode).toBe('idle')
    expect(run(s, tick(61_000), { type: 'follow', now: 61_500, target: 200, roll: 0.1 }).mode).toBe('sleep')
  })

  it('goes back to where it was once pixel-me sits down again', () => {
    const away = run(initPet(0, 100, false), { type: 'follow', now: 1, target: 200, roll: 0.1 })
    expect(away.returnTo).toBe(100)
    const arrived = run(away, { type: 'step', now: 2, px: 200 })
    expect(run(arrived, { type: 'unfollow', now: 3 })).toMatchObject({ mode: 'run', target: 100, dir: -1, returnTo: null })
    // a second follow before the return keeps the original spot
    expect(run(away, { type: 'follow', now: 2, target: 220, roll: 0.1 }).returnTo).toBe(100)
  })

  it('does not drag a sleeper or a stoat that was sent elsewhere back', () => {
    const away = run(initPet(0, 100, false), { type: 'follow', now: 1, target: 200, roll: 0.1 })
    expect(run(away, { type: 'go', now: 2, target: 300 }).returnTo).toBeNull()
    const slept = run(away, { type: 'step', now: 2, px: 200 }, { type: 'end', now: 3 }, tick(70_000))
    expect(run(slept, { type: 'unfollow', now: 70_001 })).toMatchObject({ mode: 'sleep', returnTo: null })
    expect(run(initPet(0, 100, false), { type: 'unfollow', now: 1 }).mode).toBe('idle')
  })

  it('clamps into a viewport that shrank under it, even when parked', () => {
    expect(run(initPet(0, 900, false), tick(1, 1, 300)).x).toBe(300)
    expect(run(initPet(0, 900, true), tick(1, 1, 300))).toMatchObject({ mode: 'parked', x: 300 })
    expect(run(initPet(0, 100, false), tick(1, 1, -10)).x).toBe(0)
  })

  it('does zoomies to one edge and back on a rare tick', () => {
    const z = run(initPet(0, 100, false), tick(1_000, 0))
    expect(z).toMatchObject({ mode: 'zoomies', target: 500, dir: 1 })
    const back = run(z, { type: 'step', now: 2_000, px: 400 })
    expect(back).toMatchObject({ mode: 'zoomies', target: 100, dir: -1 })
    expect(run(back, { type: 'step', now: 3_000, px: 400 }).mode).toBe('sit_down')
  })
})

describe('reduced motion', () => {
  it('starts parked and ignores everything', () => {
    const s = initPet(0, 100, true)
    const after = run(s, tick(90_000, 0, 500, 30), { type: 'hover', now: 1 }, { type: 'go', now: 2, target: 0 }, { type: 'click', now: 3, roll: 0.5 }, { type: 'near', now: 4, dir: 1 })
    expect(after.mode).toBe('parked')
  })
})

describe('clips and placement', () => {
  it('maps modes to stoat clips', () => {
    expect(clipFor('idle')).toBe('sit')
    expect(clipFor('loaf')).toBe('curl')
    expect(clipFor('walk')).toBe('trot')
    expect(clipFor('run')).toBe('bound')
    expect(clipFor('zoomies')).toBe('bound')
    expect(clipFor('parked')).toBe('sleep')
    expect(clipFor('desk_nap')).toBe('sleep')
    expect(clipFor('pounce')).toBe('pounce')
  })

  it('never shows the roaming stoat while a fixed-place stoat holds the stage', () => {
    expect(stoatSpot('idle', false)).toBe('floor')
    expect(stoatSpot('desk_nap', false)).toBe('desk')
    expect(stoatSpot('idle', true)).toBeNull()
    expect(stoatSpot('desk_nap', true)).toBeNull()
  })
})

describe('leaving and coming back', () => {
  const W = 600
  const OFF = 32
  const walkOut = (s: PetState) => {
    let t = s
    for (let i = 0; i < 400 && t.mode !== 'gone'; i++) t = petReducer(t, { type: 'step', now: 1, px: 4 })
    return t
  }

  it('bounds off the nearer edge and is gone when it gets there', () => {
    const left = petReducer(initPet(0, 100, false), { type: 'leave', now: 1, width: W, off: OFF })
    expect(left).toMatchObject({ mode: 'run', target: -OFF, leaving: true, dir: -1 })
    const right = petReducer(initPet(0, 500, false), { type: 'leave', now: 1, width: W, off: OFF })
    expect(right).toMatchObject({ target: W + OFF, dir: 1 })
    const gone = walkOut(left)
    expect(gone).toMatchObject({ mode: 'gone', leaving: false, target: null })
    expect(stoatSpot(gone.mode, false)).toBeNull()
  })

  it('ignores everything but steps while leaving, and everything but return while gone', () => {
    const leaving = petReducer(initPet(0, 100, false), { type: 'leave', now: 1, width: W, off: OFF })
    for (const e of [
      { type: 'input', now: 2 },
      { type: 'go', now: 2, target: 300 },
      { type: 'click', now: 2, roll: 0.9 },
      { type: 'tick', now: 2, width: W, roll: 0, desk: null },
    ] as PetEvent[]) expect(petReducer(leaving, e)).toBe(leaving)
    expect(petReducer(leaving, { type: 'leave', now: 2, width: W, off: OFF })).toBe(leaving)
    const gone = walkOut(leaving)
    expect(petReducer(gone, { type: 'go', now: 3, target: 300 })).toBe(gone)
    expect(petReducer(gone, { type: 'tick', now: 3, width: 50, roll: 0, desk: null })).toBe(gone)
  })

  it('keeps a gone stoat off-screen through a resize', () => {
    const gone = walkOut(petReducer(initPet(0, 100, false), { type: 'leave', now: 1, width: W, off: OFF }))
    expect(petReducer(gone, { type: 'tick', now: 2, width: 200, roll: 0, desk: null }).x).toBe(-OFF)
  })

  it('leaves a leaving stoat untouched through a resize', () => {
    const leaving = petReducer(petReducer(initPet(0, 100, false), { type: 'leave', now: 1, width: W, off: OFF }), { type: 'step', now: 1, px: 40 })
    expect(petReducer(leaving, { type: 'tick', now: 2, width: 50, roll: 0, desk: null })).toBe(leaving)
  })

  it('does not snap a returning stoat onto the edge on the first tick', () => {
    const gone = walkOut(petReducer(initPet(0, 500, false), { type: 'leave', now: 1, width: W, off: OFF }))
    const back = petReducer(gone, { type: 'return', now: 2, width: W, off: OFF, target: 300 })
    const ticked = petReducer(back, { type: 'tick', now: 3, width: W, roll: 1, desk: null })
    expect(ticked).toMatchObject({ x: W + OFF, target: 300 })
  })

  it('does not snap a walking stoat beyond a narrowed room, and clamps its target', () => {
    const walking = petReducer(initPet(0, 400, false), { type: 'go', now: 1, target: 500 })
    const ticked = petReducer(walking, { type: 'tick', now: 2, width: 300, roll: 1, desk: null })
    expect(ticked).toMatchObject({ x: 400, target: 300 })
  })

  it('comes back in from the edge nearer its target', () => {
    const gone = walkOut(petReducer(initPet(0, 100, false), { type: 'leave', now: 1, width: W, off: OFF }))
    const back = petReducer(gone, { type: 'return', now: 2, width: W, off: OFF, target: 450 })
    expect(back).toMatchObject({ x: W + OFF, target: 450, dir: -1, leaving: false })
    expect(['walk', 'run']).toContain(back.mode)
  })

  it('turns around when told to return while still leaving', () => {
    const leaving = petReducer(petReducer(initPet(0, 100, false), { type: 'leave', now: 1, width: W, off: OFF }), { type: 'step', now: 1, px: 40 })
    const back = petReducer(leaving, { type: 'return', now: 2, width: W, off: OFF, target: 300 })
    expect(back).toMatchObject({ x: 60, target: 300, dir: 1, leaving: false })
  })

  it('starts gone when the first page has no stoat', () => {
    const s = initPet(0, 100, false, true)
    expect(s.mode).toBe('gone')
    expect(stoatSpot(s.mode, false)).toBeNull()
  })

  it('under reduced motion disappears and reappears without moving', () => {
    const parked = initPet(0, 100, true)
    const gone = petReducer(parked, { type: 'leave', now: 1, width: W, off: OFF })
    expect(gone.mode).toBe('gone')
    expect(petReducer(gone, { type: 'return', now: 2, width: W, off: OFF, target: 300 })).toMatchObject({ mode: 'parked', x: 300 })
    expect(initPet(0, 100, true, true).mode).toBe('gone')
  })

  it('a return with nothing to return from changes nothing', () => {
    const s = initPet(0, 100, false)
    expect(petReducer(s, { type: 'return', now: 1, width: W, off: OFF, target: 300 })).toBe(s)
  })
})
