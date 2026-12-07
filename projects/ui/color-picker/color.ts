/** sRGB channels 0–255 (may be fractional) and alpha 0–1. */
export interface IvRgba {
  r: number
  g: number
  b: number
  a: number
}

export type IvRgb = Omit<IvRgba, 'a'>

/** Hue 0–360, saturation and value 0–1. */
export interface IvHsv {
  h: number
  s: number
  v: number
}

/** Lightness 0–1, chroma 0–0.4ish, hue 0–360. */
export interface IvOklch {
  l: number
  c: number
  h: number
}

export type IvColorFormat = 'hex' | 'oklch'

const clamp = (n: number, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, n))
const byte = (n: number) => Math.round(clamp(n, 0, 255))
/** Fixed decimals without trailing zeros: 0.500 → "0.5". */
const num = (n: number, digits: number) => String(Number(n.toFixed(digits)))

/** Reads `#rgb`, `#rgba`, `#rrggbb` or `#rrggbbaa`; the `#` is optional. */
export function hexToRgba(hex: string): IvRgba | null {
  const m = /^#?([0-9a-f]{3,4}|[0-9a-f]{6}|[0-9a-f]{8})$/i.exec(hex.trim())
  if (!m) return null
  let h = m[1]
  if (h.length <= 4) h = [...h].map((c) => c + c).join('')
  const n = (i: number) => parseInt(h.slice(i, i + 2), 16)
  return { r: n(0), g: n(2), b: n(4), a: h.length === 8 ? n(6) / 255 : 1 }
}

/** Lowercase `#rrggbb`, or `#rrggbbaa` when alpha is below 1. */
export function rgbaToHex({ r, g, b, a }: IvRgba): string {
  const hex = (n: number) => byte(n).toString(16).padStart(2, '0')
  return `#${hex(r)}${hex(g)}${hex(b)}${a < 1 ? hex(a * 255) : ''}`
}

export function rgbToHsv({ r, g, b }: IvRgb): IvHsv {
  const [rr, gg, bb] = [r, g, b].map((c) => clamp(c / 255))
  const max = Math.max(rr, gg, bb)
  const d = max - Math.min(rr, gg, bb)
  let h = 0
  if (d > 0) {
    if (max === rr) h = ((gg - bb) / d) % 6
    else if (max === gg) h = (bb - rr) / d + 2
    else h = (rr - gg) / d + 4
    h = (h * 60 + 360) % 360
  }
  return { h, s: max > 0 ? d / max : 0, v: max }
}

export function hsvToRgb({ h, s, v }: IvHsv): IvRgb {
  const f = (n: number) => {
    const k = (n + ((h % 360) + 360) % 360 / 60) % 6
    return (v - v * s * clamp(Math.min(k, 4 - k))) * 255
  }
  return { r: f(5), g: f(3), b: f(1) }
}

const toLinear = (c: number) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4)
const toGamma = (c: number) => (c <= 0.0031308 ? 12.92 * c : 1.055 * c ** (1 / 2.4) - 0.055)

/** Björn Ottosson's Oklab matrices, in polar form. */
export function rgbToOklch({ r, g, b }: IvRgb): IvOklch {
  const [lr, lg, lb] = [r, g, b].map((c) => toLinear(clamp(c / 255)))
  const l = Math.cbrt(0.4122214708 * lr + 0.5363325363 * lg + 0.0514459929 * lb)
  const m = Math.cbrt(0.2119034982 * lr + 0.6806995451 * lg + 0.1073969566 * lb)
  const s = Math.cbrt(0.0883024619 * lr + 0.2817188376 * lg + 0.6299787005 * lb)
  const L = 0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s
  const A = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s
  const B = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s
  const c = Math.hypot(A, B)
  return { l: L, c, h: c < 1e-4 ? 0 : ((Math.atan2(B, A) * 180) / Math.PI + 360) % 360 }
}

/** Colors outside sRGB are clamped per channel. */
export function oklchToRgb({ l, c, h }: IvOklch): IvRgb {
  const rad = (h * Math.PI) / 180
  const A = c * Math.cos(rad)
  const B = c * Math.sin(rad)
  const l3 = (l + 0.3963377774 * A + 0.2158037573 * B) ** 3
  const m3 = (l - 0.1055613458 * A - 0.0638541728 * B) ** 3
  const s3 = (l - 0.0894841775 * A - 1.291485548 * B) ** 3
  const out = (n: number) => clamp(toGamma(clamp(n))) * 255
  return {
    r: out(4.0767416621 * l3 - 3.3077115913 * m3 + 0.2309699292 * s3),
    g: out(-1.2684380046 * l3 + 2.6097574011 * m3 - 0.3413193965 * s3),
    b: out(-0.0041960863 * l3 - 0.7034186147 * m3 + 1.707614701 * s3),
  }
}

/** A number, or a percentage of `scale`. */
function part(text: string, scale: number): number {
  const n = parseFloat(text)
  if (!/^-?(\d+\.?\d*|\.\d+)%?$/.test(text) || Number.isNaN(n)) return NaN
  return text.endsWith('%') ? (n / 100) * scale : n
}

/** Reads a hex color or `oklch(L C H [/ A])`. Returns null for anything else. */
export function parseColor(text: string): IvRgba | null {
  const value = text.trim()
  const fn = /^oklch\(\s*([^\s/]+)\s+([^\s/]+)\s+([^\s/]+?)(?:deg)?\s*(?:\/\s*([^\s)]+)\s*)?\)$/i.exec(value)
  if (!fn) return hexToRgba(value)
  const [l, c, h] = [part(fn[1], 1), part(fn[2], 0.4), part(fn[3], 360)]
  const a = fn[4] === undefined ? 1 : part(fn[4], 1)
  if ([l, c, h, a].some(Number.isNaN)) return null
  return { ...oklchToRgb({ l: clamp(l), c: Math.max(0, c), h }), a: clamp(a) }
}

/** Writes `#rrggbb[aa]` or `oklch(L C H[ / A])`. */
export function formatColor(color: IvRgba, format: IvColorFormat): string {
  if (format === 'hex') return rgbaToHex(color)
  const { l, c, h } = rgbToOklch(color)
  const alpha = color.a < 1 ? ` / ${num(color.a, 3)}` : ''
  return `oklch(${num(l, 3)} ${num(c, 3)} ${num(h, 2)}${alpha})`
}
