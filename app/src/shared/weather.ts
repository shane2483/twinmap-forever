// The weather where the character is, as the addon tells it (Weather.lua, section "weather").
import { t } from './i18n'

export type WeatherKind = 'clear' | 'rain' | 'snow' | 'sandstorm' | 'other'
export type Weather = { kind: WeatherKind; strength: 'light' | 'medium' | 'heavy' }

const KINDS: readonly unknown[] = ['clear', 'rain', 'snow', 'sandstorm', 'other']
// Where light ends and heavy starts. Ours: the game gives a number from 0 to 1 and no words for it.
const MEDIUM = 0.4, HEAVY = 0.7

/** The section, checked; null when the game told no weather. */
export function weatherFrom(section: unknown): Weather | null {
  if (typeof section !== 'object' || !section) return null
  const { k, i } = section as Record<string, unknown>
  if (!KINDS.includes(k)) return null
  const strength = typeof i === 'number' && i >= HEAVY ? 'heavy' : typeof i === 'number' && i >= MEDIUM ? 'medium' : 'light'
  return { kind: k as WeatherKind, strength }
}

/** The words of the badge: "Heavy rain". */
export function weatherText({ kind, strength }: Weather): string {
  if (kind === 'clear') return t('map.weather.clear')
  return kind === 'other' ? t('map.weather.strange') : t(`map.weather.${kind}.${strength}`)
}
