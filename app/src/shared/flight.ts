// The flight the character is on, as the addon tells it (Flight.lua, section "flight"), and the way a flight takes through
// the air, from the game's own table of them (services.ts, Travel.flights).
import { YARDS_PER_UNIT, type Point } from './geo'
import type { Continent } from './maps'
import type { Travel } from './services'

/** nodes: the flight points flown over, by the game's numbers; empty when the flight was not seen to begin. */
export type Flight = { nodes: number[] }

/** The section, checked; null on the ground. */
export function flightFrom(section: unknown): Flight | null {
  if (typeof section !== 'object' || !section) return null
  const { on, n } = section as Record<string, unknown>
  return on === 1 ? { nodes: Array.isArray(n) && n.every((v) => Number.isInteger(v)) ? (n as number[]) : [] } : null
}

const long = (points: [number, number][]): number => points.reduce((sum, p, i) => (i ? sum + Math.hypot(p[0] - points[i - 1]![0], p[1] - points[i - 1]![1]) : 0), 0)
const asPoints = (points: [number, number][]): Point[] => points.map(([x, y]) => ({ x, y }))

/** The way from one place of travel.nodes to another: the shortest chain of flights; null where none leads there. */
function between(travel: Travel, from: number, to: number): Point[] | null {
  const flights = travel.flights ?? []
  const direct = flights.find((f) => f.from === from && f.to === to)
  if (direct) return asPoints(direct.points)
  const best = new Map<number, { far: number; by: (typeof flights)[number] | null }>([[from, { far: 0, by: null }]]), done = new Set<number>()
  for (;;) {
    let at = -1
    for (const [node, { far }] of best) if (!done.has(node) && (at < 0 || far < best.get(at)!.far)) at = node
    if (at < 0) return null
    if (at === to) break
    done.add(at)
    for (const f of flights) {
      if (f.from !== at) continue
      const far = best.get(at)!.far + long(f.points)
      if (far < (best.get(f.to)?.far ?? Infinity)) best.set(f.to, { far, by: f })
    }
  }
  const chain: Point[][] = []
  for (let by = best.get(to)!.by; by; by = best.get(by.from)!.by) chain.unshift(asPoints(by.points))
  return chain.flat()
}

/** The way of the flight under way; null when its points are not known here. */
export function flightWay(flight: Flight, travel: Travel): { continent: Continent; points: Point[] } | null {
  const places = flight.nodes.map((id) => travel.nodes.findIndex((n) => n.id === id))
  if (places.length < 2 || places.includes(-1)) return null
  const points = places.slice(1).flatMap((to, i) => between(travel, places[i]!, to) ?? [travel.nodes[places[i]!]!, travel.nodes[to]!].map(({ x, y }) => ({ x, y })))
  return { continent: travel.nodes[places[0]!]!.continent, points }
}

const AT_NODE = 60 // yards a point of a leg may be from the flight point it stands for
/** A leg of flight told by the flight points it goes over, along the way it flies. */
export function flown(points: Point[], continent: Continent, travel: Travel): Point[] {
  const nodeAt = (p: Point): number => travel.nodes.findIndex((n) => n.continent === continent && Math.hypot(n.x - p.x, n.y - p.y) * YARDS_PER_UNIT < AT_NODE)
  return points.slice(1).flatMap((to, i) => {
    const a = nodeAt(points[i]!), b = nodeAt(to)
    return (a >= 0 && b >= 0 && a !== b && between(travel, a, b)) || [points[i]!, to]
  })
}
