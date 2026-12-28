import { describe, expect, it } from 'vitest'
import wave from '../../public/assets/portfolio/plates/dither_wave.json'
import { packParams, withColors } from './serum-host'

const offsetOf = (key: string) => wave.layout.find((field) => field.key === key)!.offset

describe('packParams', () => {
  const values = withColors(wave.values, { tone2: '#ff0033' })
  const buffer = packParams(wave.layout, wave.size, { ...values, palette: [4] })
  const view = new DataView(buffer)
  const floats = (key: string) => [0, 4, 8].map((lane) => view.getFloat32(offsetOf(key) + lane, true))

  it('puts a colour override at its field and leaves the neighbouring colour alone', () => {
    expect(floats('tone2')).toEqual([1, 0, Math.fround(0x33 / 255)])
    expect(floats('tone3')).toEqual(wave.values.tone3.map(Math.fround))
  })

  it('writes a u32 field as an integer', () => {
    expect(view.getUint32(offsetOf('palette'), true)).toBe(4)
  })

  it('rounds the buffer up to a multiple of 16 that holds the whole struct', () => {
    expect(buffer.byteLength % 16).toBe(0)
    expect(buffer.byteLength).toBeGreaterThanOrEqual(wave.size)
  })
})
