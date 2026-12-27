import { expect, test } from 'vitest'
import { worldOfUnits } from './geo'
import { guideRouteFrom, guideWayFrom } from './guide-route'

test('the way the guide addon draws, by leg, in map units; what does not read is left out', () => {
  const legs = guideRouteFrom({ src: 'Polestar', legs: [
    { k: 'walk', c: 0, p: [-9000, 100, -9100, 100, -9100, 201] },
    { k: 'walk', c: 1, s: 1, p: [0, 0, 10, 10] },
    { k: 'walk', c: 30, p: [0, 0, 10, 10] }, { k: 'walk', c: 0, p: [0, 0, 10] }, { k: 'walk', c: 0, p: [0, 0, 'a', 1] }, null,
  ] })
  expect(legs.map((l) => [l.mode, l.continent, l.straight, l.points.length])).toEqual([['walk', 0, false, 3], ['walk', 1, true, 2]])
  const [north, west] = worldOfUnits(legs[0]!.points[2]!)
  expect(north).toBeCloseTo(-9100)
  expect(west).toBeCloseTo(201)
  for (const none of [undefined, null, [], {}, { legs: 'x' }]) expect(guideRouteFrom(none)).toEqual([])
})

test('whose way it is: the addon with its style, another it leaves it to, or ours', () => {
  const legs = [{ k: 'walk', c: 0, p: [0, 0, 10, 10] }]
  expect(guideWayFrom({ src: 'Polestar', style: 'fastest', legs })).toEqual({ source: 'Polestar', drawn: true, style: 'fastest', by: null })
  expect(guideWayFrom({ src: 'Polestar', by: 'Shortest Path Forever' })).toEqual({ source: 'Polestar', drawn: false, style: null, by: 'Shortest Path Forever' })
  expect(guideWayFrom([])).toBeNull()
})
