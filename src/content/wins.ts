export type Win = {
  id: string
  date: string
  event: string
  placements: { place: string; track: string }[]
  prize: string
  project: string
  post: string
  proof: { label: string; href: string }
  // Last day the one-time toast may appear, as YYYY-MM-DD.
  toastUntil: string
}

export const wins: Win[] = [
  {
    id: 'halo-2026',
    date: '2026-12-22',
    event: 'White Circle Halo Competition',
    placements: [
      { place: '2nd', track: 'Best use of Modal' },
      { place: '2nd', track: 'Best use of Nebius' },
      { place: '3rd', track: 'Mistral post-training' },
    ],
    prize: '$7,000 cash + $6,250 in credits',
    project: '/portfolio/postluminal',
    post: '/blog/porting-shadertoy-to-godot-with-an-8b-model',
    proof: { label: 'official results', href: 'https://whitecircle.com/halo/competition/submissions?q=shader' },
    toastUntil: '2027-01-31',
  },
]
