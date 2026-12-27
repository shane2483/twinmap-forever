import { expect, test } from 'vitest'
import { flightFrom, flightWay, flown } from './flight'
import type { Travel } from './services'

const node = (id: number, x: number, y: number) => ({ id, x, y, continent: 0 as const, name: `Node ${id}`, side: 'AH' })
const travel: Travel = {
  doors: [], routes: [], nodes: [node(2, 0, 0), node(4, 10, 0), node(5, 20, 0)],
  flights: [{ from: 0, to: 1, points: [[0, 0], [5, 3], [10, 0]] }, { from: 1, to: 2, points: [[10, 0], [15, 3], [20, 0]] }],
}

test('in the air or not, and over which points', () => {
  expect(flightFrom({ on: 1, n: [2, 4] })).toEqual({ nodes: [2, 4] })
  expect(flightFrom({ on: 1 })).toEqual({ nodes: [] })
  for (const none of [undefined, null, [], {}, 'x']) expect(flightFrom(none)).toBeNull()
})

test('the way it flies, by its own points or the shortest chain between the ends', () => {
  const whole = [[0, 0], [5, 3], [10, 0], [10, 0], [15, 3], [20, 0]]
  expect(flightWay({ nodes: [2, 4, 5] }, travel)!.points.map((p) => [p.x, p.y])).toEqual(whole)
  expect(flightWay({ nodes: [2, 5] }, travel)!.points.map((p) => [p.x, p.y])).toEqual(whole)
  expect(flightWay({ nodes: [5, 2] }, travel)!.points.map((p) => [p.x, p.y])).toEqual([[20, 0], [0, 0]]) // none flies back: straight
  expect(flightWay({ nodes: [2, 99] }, travel)).toBeNull()
  expect(flightWay({ nodes: [] }, travel)).toBeNull()
})

test('a leg of flight told by its two ends follows the way it flies', () => {
  expect(flown([{ x: 0, y: 0 }, { x: 10, y: 0 }], 0, travel)).toHaveLength(3)
  expect(flown([{ x: 0, y: 0 }, { x: 500, y: 0 }], 0, travel)).toEqual([{ x: 0, y: 0 }, { x: 500, y: 0 }])
})
