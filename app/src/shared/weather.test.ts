import { expect, test } from 'vitest'
import { weatherFrom, weatherText } from './weather'

test('the weather in words, by kind and strength', () => {
  const said = (k: string, i: number): string => weatherText(weatherFrom({ k, i })!)
  expect([said('rain', 0.2), said('rain', 0.5), said('rain', 0.7)]).toEqual(['Light rain', 'Rain', 'Heavy rain'])
  expect([said('snow', 1), said('sandstorm', 0.4), said('clear', 0), said('other', 1)]).toEqual(['Heavy snow', 'Sandstorm', 'Clear', 'Strange weather'])
})

test('no weather told, or one that does not read: none', () => {
  for (const none of [undefined, null, {}, [], 'rain', { k: 'fish', i: 1 }]) expect(weatherFrom(none)).toBeNull()
  expect(weatherFrom({ k: 'rain' })).toEqual({ kind: 'rain', strength: 'light' })
})
