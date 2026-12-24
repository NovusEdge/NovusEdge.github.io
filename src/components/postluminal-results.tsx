import { Bar } from './dither-kit/bar'
import { BarChart } from './dither-kit/bar-chart'
import type { ChartConfig } from './dither-kit/chart-context'
import { Tooltip } from './dither-kit/tooltip'
import { XAxis } from './dither-kit/x-axis'

// First-attempt pass rates at temperature 0, from the submission's result table.
const RESULTS = [
  { items: '21 real shaders', base: 9.5, tuned: 81.0 },
  { items: 'all 27 real', base: 11.1, tuned: 66.7 },
  { items: '525 new writer', base: 59.6, tuned: 95.8 },
  { items: '200 teacher', base: 31.5, tuned: 98.5 },
  { items: '1,800 fresh', base: 27.3, tuned: 99.9 },
]

const CONFIG: ChartConfig = {
  base: { label: 'Ministral 3 8B', color: 'grey' },
  tuned: { label: 'Postluminal', color: 'gold' },
}

// Mistral's gradient icon from mistral.ai/brand, unmodified. The legend shows it once the file is in public/.
export const MISTRAL_ICON = '/assets/portfolio/postluminal/mistral-icon.png'

// Styled by the .pl-* rules in routes/portfolio/postluminal.css, so it renders inside a .pl page.
export function PostluminalResults({ mistralIcon = false }: { mistralIcon?: boolean }) {
  return (
    <figure className="pl-chart">
      <figcaption className="pl-legend">
        <span>
          {mistralIcon ? <img src={MISTRAL_ICON} alt="" width={16} height={16} /> : <i style={{ background: 'rgb(140 140 150)' }} />}
          Ministral 3 8B
        </span>
        <span>
          <i style={{ background: 'rgb(212 160 60)' }} />
          Postluminal
        </span>
      </figcaption>
      <BarChart data={RESULTS} config={CONFIG} className="h-72 w-full" bloom="low" bloomOnHover>
        <XAxis dataKey="items" />
        <Tooltip labelKey="items" valueFormatter={(value) => `${value.toFixed(1)}%`} />
        <Bar dataKey="base" variant="hatched" />
        <Bar dataKey="tuned" variant="gradient" />
      </BarChart>
    </figure>
  )
}
