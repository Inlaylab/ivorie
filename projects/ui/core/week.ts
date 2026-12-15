// CLDR weekData: Monday is the default first day; these regions differ.
// `Intl.Locale.prototype.getWeekInfo` would give this directly, but Firefox does not implement it
// (Node/Chrome do) — reading it would make the server and a Firefox client render a different grid
// for the same locale, which Angular hydration then flags as a mismatch. `region`/`maximize()` are
// supported everywhere `Intl.Locale` is, so this table gives the same answer on every engine.
const WEEK_START_SUNDAY = new Set(['AG', 'AS', 'AU', 'BR', 'BS', 'BT', 'BW', 'BZ', 'CA', 'CO', 'DM', 'DO', 'ET', 'GT', 'GU', 'HK', 'HN', 'ID', 'IL', 'IN', 'JM', 'JP', 'KE', 'KR', 'LA', 'MH', 'MM', 'MO', 'MT', 'MX', 'MZ', 'NI', 'NP', 'PA', 'PE', 'PH', 'PK', 'PR', 'PT', 'PY', 'SA', 'SG', 'SV', 'TH', 'TT', 'TW', 'UM', 'US', 'VE', 'VI', 'WS', 'YE', 'ZA', 'ZW'])
const WEEK_START_SATURDAY = new Set(['AE', 'AF', 'BH', 'DJ', 'DZ', 'EG', 'IQ', 'IR', 'JO', 'KW', 'LY', 'OM', 'QA', 'SD', 'SY'])
const WEEK_START_FRIDAY = new Set(['MV'])

/** First day of the week for a locale (0 = Sunday), the same on every engine and on the server. */
export function ivWeekStart(locale: string): 0 | 1 | 5 | 6 {
  let region: string | undefined
  try {
    region = new Intl.Locale(locale).maximize().region
  } catch {
    region = undefined
  }
  if (region && WEEK_START_SATURDAY.has(region)) return 6
  if (region && WEEK_START_FRIDAY.has(region)) return 5
  if (region && WEEK_START_SUNDAY.has(region)) return 0
  return 1
}
