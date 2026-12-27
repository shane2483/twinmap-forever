import { mkdtempSync, readFileSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { expect, test } from 'vitest'
import { FEATURES, featuresFrom, panelsOff } from '../shared/features'
import { PANELS } from '../shared/workspaces'
import { readFeatures } from './features'

const file = join(mkdtempSync(join(tmpdir(), 'twinmap-features-')), 'features.json')
const quiet = (): void => {}

test('made with every part at first, data sharing off; what the player writes is kept', () => {
  expect(readFeatures(file, quiet)).toEqual(FEATURES)
  expect(FEATURES.dataSharing).toBe(false)
  const made = JSON.parse(readFileSync(file, 'utf8')) as Record<string, unknown>
  expect(Object.keys(made)).toEqual(['help', ...Object.keys(FEATURES)])
  writeFileSync(file, `\uFEFF${JSON.stringify({ auctionHouse: false, weather: 'no' })}`)
  expect(readFeatures(file, quiet)).toEqual({ ...FEATURES, auctionHouse: false })
  expect(JSON.parse(readFileSync(file, 'utf8'))).toMatchObject({ auctionHouse: false, talents: true }) // the parts it lacked are added
})

test('a file with a slip in it is left alone, and nothing is shared', () => {
  const broken = '{ "dataSharing": true, "weather": false,, }', said: string[] = []
  writeFileSync(file, broken)
  expect(readFeatures(file, (line) => said.push(line))).toEqual(FEATURES)
  expect(readFileSync(file, 'utf8')).toBe(broken)
  expect(said[0]).toContain('not read')
})

test('the panels of the parts that are off, each one there is', () => {
  expect(panelsOff(featuresFrom(null))).toEqual([])
  expect(panelsOff({ ...FEATURES, talents: false, shoppingList: false })).toEqual(['shopping', 'talents'])
  const none = featuresFrom(Object.fromEntries(Object.keys(FEATURES).map((name) => [name, false])))
  for (const id of panelsOff(none)) expect(PANELS as readonly string[]).toContain(id)
  expect(panelsOff(none)).not.toContain('map')
})
