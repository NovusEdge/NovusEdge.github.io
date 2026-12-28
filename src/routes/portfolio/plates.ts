export type Plate = {
  shader: string
  accent: string
  colors: Record<string, string>
  // Non-colour parameters that have to change for `colors` to show at all.
  settings?: Record<string, number>
}

// Keyed by project slug. scripts/sync-plates.mjs reads the `shader: '...'` entries to know what to copy.
export const PLATES: Record<string, Plate> = {
  palpatine: { shader: 'dither_orb', accent: '#ff7a66', colors: { ink: '#110d0d', paper: '#8f3a30' }, settings: { radius: 0.42, relief: 0.2, rim: 1, pixel: 2 } },
  stoat: { shader: 'ascii_field', accent: '#7dffa0', colors: { screen: '#0d120f', faint: '#1f4a31', bright: '#6fcf8e' }, settings: { cell: 16, scale: 2.2 } },
  primitives: { shader: 'dither_landscape', accent: '#8fb4ff', colors: { ink: '#0d0f16', paper: '#40588f' }, settings: { pixel: 4, sun: 0.08, clouds: 0, relief: 1.5 } },
  ocloak: { shader: 'mesh_gradient', accent: '#5fd3c6', colors: { first: '#0d1112', second: '#17514d', third: '#0e1314', fourth: '#123330', fifth: '#101718' }, settings: { softness: 0.3, swirl: 0.9, grain_amount: 0.08 } },
  'money-mesh': { shader: 'dither_orb', accent: '#6fd69a', colors: { ink: '#0c110f', paper: '#3d8a63' }, settings: { radius: 0.36, relief: 1, rim: 0.5, pixel: 4, dither: 1 } },
  // dither_wave reads tone1..tone4 only at palette 4, "custom".
  midwire: { shader: 'dither_wave', accent: '#c3a6ff', colors: { tone1: '#100f14', tone2: '#1b1825', tone3: '#342a4d', tone4: '#6a54a0' }, settings: { palette: 4, pixel: 2, scale: 2.4, swirl: 0.2 } },
  curt: { shader: 'ascii_field', accent: '#f5f2eb', colors: { screen: '#141414', faint: '#45423c', bright: '#d8d3c6' }, settings: { cell: 20, scale: 2.6 } },
  'a2a-mod': { shader: 'dither_wave', accent: '#e2b456', colors: { tone1: '#131210', tone2: '#211e18', tone3: '#4a3d22', tone4: '#97752f' }, settings: { palette: 4, pixel: 4, scale: 1.2, swirl: 1.3 } },
  'polished-artifacts': { shader: 'grain_gradient', accent: '#ee8a7c', colors: { ground: '#141312', deep: '#34312d', ember: '#873b33', light: '#b9a898' }, settings: { softness: 0.15, roughness: 0.45, speck: 1 } },
  'software-architecture': { shader: 'ascii_field', accent: '#e8b04a', colors: { screen: '#15120b', faint: '#4a3a17', bright: '#c29440' }, settings: { cell: 30, scale: 1.3, contrast: 1.6 } },
  goob: { shader: 'dither_orb', accent: '#b0e254', colors: { ink: '#10130d', paper: '#6f9136' }, settings: { radius: 0.3, relief: 0.9, rim: 0.8, pixel: 6 } },
  drygate: { shader: 'dither_wave', accent: '#e2b456', colors: { tone1: '#121212', tone2: '#2b2925', tone3: '#57534b', tone4: '#a57f33' }, settings: { palette: 4, pixel: 6, scale: 3, swirl: 0 } },
  'claude-pick': { shader: 'ascii_field', accent: '#e8937a', colors: { screen: '#171311', faint: '#4d352b', bright: '#c97a5f' }, settings: { cell: 24, scale: 4.5 } },
  screenjack: { shader: 'dither_orb', accent: '#ee8a7c', colors: { ink: '#0f0f12', paper: '#8d8880' }, settings: { radius: 0.4, relief: 0, rim: 1, pixel: 3, dither: 2 } },
  hirejack: { shader: 'bayer_gradient', accent: '#ff5a4a', colors: { dark: '#121012', light: '#7a2b2a' }, settings: { pixel: 3, direction: 0.5, spread: 1.6, swell: 0.12 } },
  prepender: { shader: 'dither_wave', accent: '#ee7b6c', colors: { tone1: '#141414', tone2: '#222120', tone3: '#3d3b37', tone4: '#8c3b32' }, settings: { palette: 4, pixel: 3, scale: 1.8, swirl: 0.7 } },
  glowworm: { shader: 'dither_orb', accent: '#e2b456', colors: { ink: '#0e0e10', paper: '#a47c2e' }, settings: { radius: 0.2, relief: 0.4, rim: 0.3, pixel: 2, dither: 2 } },
  remy: { shader: 'dither_landscape', accent: '#d4a03c', colors: { ink: '#121110', paper: '#6e5626' }, settings: { pixel: 2, sun: 0.2, clouds: 0, relief: 0.5, dither: 1 } },
  puffgo: { shader: 'grain_gradient', accent: '#e2b456', colors: { ground: '#101010', deep: '#3b3934', ember: '#6b5321', light: '#a8a398' }, settings: { softness: 0.7, roughness: 0.75, speck: 2 } },
  gfb: { shader: 'bayer_gradient', accent: '#d4a03c', colors: { dark: '#141414', light: '#46423b' }, settings: { pixel: 6, direction: 3.6, spread: 2.1, swell: 0.3 } },
  loxoten: { shader: 'dither_wave', accent: '#ee7b6c', colors: { tone1: '#151413', tone2: '#2c2927', tone3: '#5a2a25', tone4: '#77736a' }, settings: { palette: 4, pixel: 2, scale: 3.6, swirl: 1.1 } },
  'malware-dev-guide': { shader: 'mesh_gradient', accent: '#e2b456', colors: { first: '#4d3b17', second: '#131210', third: '#2c2a26', fourth: '#111111', fifth: '#181614' }, settings: { softness: 0.7, swirl: 0.3, grain_amount: 0.13 } },
  buraq: { shader: 'dither_landscape', accent: '#e2b456', colors: { ink: '#0d0d10', paper: '#77736a' }, settings: { pixel: 3, sun: 0.05, clouds: 0, relief: 1, dither: 2 } },
  gohack: { shader: 'ascii_field', accent: '#ee7b6c', colors: { screen: '#141313', faint: '#3f3b36', bright: '#b8584b' }, settings: { cell: 12, scale: 4, contrast: 1.4 } },
  'go-ps': { shader: 'ascii_field', accent: '#d4a03c', colors: { screen: '#151515', faint: '#474540', bright: '#a98535' }, settings: { cell: 36, scale: 2, contrast: 1.2 } },
  keylogger: { shader: 'ascii_field', accent: '#e88a76', colors: { screen: '#151413', faint: '#4a3330', bright: '#9d978b' }, settings: { cell: 10, scale: 1.2, contrast: 1.8, speed: 2 } },
  'thm-writeups': { shader: 'ascii_field', accent: '#d9a066', colors: { screen: '#13110e', faint: '#37332c', bright: '#8f897d' }, settings: { cell: 14, scale: 6, contrast: 0.8 } },
  deepspeed: { shader: 'mesh_gradient', accent: '#6fa8ff', colors: { first: '#0c1120', second: '#10141f', third: '#203f7a', fourth: '#0e1119', fifth: '#13213f' }, settings: { softness: 0.55, swirl: 0.6, grain_amount: 0.05 } },
  tapestry: { shader: 'grain_gradient', accent: '#c3b8e8', colors: { ground: '#121116', deep: '#38334a', ember: '#5d5280', light: '#9d93c0' }, settings: { softness: 0.45, roughness: 0.9, speck: 3 } },
  lightgbm: { shader: 'grain_gradient', accent: '#b5d96a', colors: { ground: '#121410', deep: '#25401f', ember: '#4f6b26', light: '#98b05c' }, settings: { softness: 0.3, roughness: 0.6, speck: 1.5 } },
  rosin: { shader: 'dither_landscape', accent: '#e0a580', colors: { ink: '#14100e', paper: '#85593f' }, settings: { pixel: 3, sun: 0.12, clouds: 0,relief: 1.2 } },
}
