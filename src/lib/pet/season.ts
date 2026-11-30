export const isWinter = (d: Date) => {
  const m = d.getMonth()
  return m >= 10 || m <= 2
}

export const stoatCoat = (d: Date) => (isWinter(d) ? 'winter' : 'summer')

// Advent to Epiphany: narrower than the stoat's winter so the snow reads as Christmas.
export const isSnowSeason = (d: Date) => d.getMonth() === 11 || (d.getMonth() === 0 && d.getDate() <= 6)
