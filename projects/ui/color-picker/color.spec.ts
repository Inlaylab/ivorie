import { describe, expect, it } from 'vitest'
import { formatColor, hexToRgba, hsvToRgb, oklchToRgb, parseColor, rgbToHsv, rgbToOklch, rgbaToHex } from '@inlaylab/ivorie/color-picker'

describe('color helpers', () => {
  it('reads short and long hex, with and without alpha', () => {
    expect(hexToRgba('#f00')).toEqual({ r: 255, g: 0, b: 0, a: 1 })
    expect(hexToRgba('#3B82F6')).toEqual({ r: 59, g: 130, b: 246, a: 1 })
    expect(hexToRgba('3b82f6')).toEqual({ r: 59, g: 130, b: 246, a: 1 })
    expect(hexToRgba('#0000ff80')!.a).toBeCloseTo(0.502, 3)
    expect(hexToRgba('#f008')!.a).toBeCloseTo(0.533, 3)
    expect(hexToRgba('#12')).toBeNull()
    expect(hexToRgba('#gggggg')).toBeNull()
  })

  it('writes hex, adding the alpha byte only below 1', () => {
    expect(rgbaToHex({ r: 59, g: 130, b: 246, a: 1 })).toBe('#3b82f6')
    expect(rgbaToHex({ r: 255, g: 0, b: 0, a: 0.5 })).toBe('#ff000080')
    expect(rgbaToHex({ r: 300, g: -4, b: 127.6, a: 1 })).toBe('#ff0080')
  })

  it('turns rgb into hsv and back', () => {
    expect(rgbToHsv({ r: 255, g: 0, b: 0 })).toEqual({ h: 0, s: 1, v: 1 })
    expect(rgbToHsv({ r: 0, g: 0, b: 255 })).toEqual({ h: 240, s: 1, v: 1 })
    expect(rgbToHsv({ r: 0, g: 0, b: 0 })).toEqual({ h: 0, s: 0, v: 0 })
    const back = hsvToRgb({ h: 217, s: 0.76, v: 0.96 })
    expect(rgbaToHex({ ...back, a: 1 })).toBe('#3b82f5')
    expect(hsvToRgb({ h: 360, s: 1, v: 1 })).toEqual({ r: 255, g: 0, b: 0 })
  })

  it('turns rgb into oklch and back', () => {
    const red = rgbToOklch({ r: 255, g: 0, b: 0 })
    expect(red.l).toBeCloseTo(0.628, 3)
    expect(red.c).toBeCloseTo(0.2577, 3)
    expect(red.h).toBeCloseTo(29.23, 1)
    const white = rgbToOklch({ r: 255, g: 255, b: 255 })
    expect(white.l).toBeCloseTo(1, 3)
    expect(white.c).toBeCloseTo(0, 3)
    expect(rgbaToHex({ ...oklchToRgb({ l: 0.628, c: 0.2577, h: 29.23 }), a: 1 })).toBe('#ff0000')
  })

  it('clamps out-of-gamut oklch into sRGB', () => {
    const rgb = oklchToRgb({ l: 0.9, c: 0.4, h: 140 })
    for (const v of [rgb.r, rgb.g, rgb.b]) {
      expect(v).toBeGreaterThanOrEqual(0)
      expect(v).toBeLessThanOrEqual(255)
    }
  })

  it('parses hex and oklch strings, and rejects the rest', () => {
    expect(parseColor(' #3b82f6 ')).toEqual({ r: 59, g: 130, b: 246, a: 1 })
    expect(rgbaToHex(parseColor('oklch(0.628 0.2577 29.23)')!)).toBe('#ff0000')
    expect(rgbaToHex(parseColor('oklch(62.8% 0.2577 29.23deg / 50%)')!)).toBe('#ff000080')
    expect(parseColor('oklch(0.5 0.1 200 / 0.25)')!.a).toBe(0.25)
    expect(parseColor('red')).toBeNull()
    expect(parseColor('oklch(0.5 0.1)')).toBeNull()
    expect(parseColor('')).toBeNull()
  })

  it('formats as hex or oklch', () => {
    const red = { r: 255, g: 0, b: 0, a: 1 }
    expect(formatColor(red, 'hex')).toBe('#ff0000')
    expect(formatColor(red, 'oklch')).toBe('oklch(0.628 0.258 29.23)')
    expect(formatColor({ ...red, a: 0.5 }, 'oklch')).toBe('oklch(0.628 0.258 29.23 / 0.5)')
    expect(formatColor({ r: 128, g: 128, b: 128, a: 1 }, 'oklch')).toBe('oklch(0.6 0 0)')
  })
})
