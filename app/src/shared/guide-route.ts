// The way the guide addon draws in the game to its target, as the addon of Twinmap tells it (Guide.lua, section
// "guideroute"). Apart from guide.ts, which the addon's own tests load with no bundler and so imports nothing.
import { unitsOfWorld, type Point } from './geo'
import { drawn, type Continent } from './maps'

const record = (v: unknown): Record<string, unknown> | null => (typeof v === 'object' && v !== null && !Array.isArray(v) ? (v as Record<string, unknown>) : null)

/** A leg of the way the guide addon itself draws, in map units. straight: a walk it has no path for, told by its ends. */
export type GuideLeg = { mode: string; continent: Continent; straight: boolean; points: Point[] }

/** The way to its target as the guide addon draws it in the game (section "guideroute"); empty when it tells none. */
export function guideRouteFrom(section: unknown): GuideLeg[] {
  const legs = record(section)?.legs
  if (!Array.isArray(legs)) return []
  return legs.flatMap((v): GuideLeg[] => {
    const l = record(v), mode = typeof l?.k === 'string' ? l.k : '', continent = typeof l?.c === 'number' ? drawn(l.c) : null, p = l?.p
    if (!mode || continent === null || !Array.isArray(p) || p.length < 4 || p.length % 2 || !p.every((n) => Number.isFinite(n))) return []
    const points: Point[] = []
    for (let i = 0; i < p.length; i += 2) points.push(unitsOfWorld(p[i], p[i + 1]))
    return [{ mode, continent, straight: l!.s === 1, points }]
  })
}

export type RouteStyle = 'fastest' | 'balanced' | 'roads'
/** Whose way the blue line is: that of the guide addon (drawn), or, while it draws none, found by the app; by: the addon it leaves the way to. */
export type GuideWay = { source: string; drawn: boolean; style: RouteStyle | null; by: string | null }

export function guideWayFrom(section: unknown): GuideWay | null {
  const s = record(section)
  if (typeof s?.src !== 'string') return null
  const style = s.style === 'fastest' || s.style === 'balanced' || s.style === 'roads' ? s.style : null
  return { source: s.src, drawn: guideRouteFrom(section).length > 0, style, by: typeof s.by === 'string' ? s.by : null }
}
