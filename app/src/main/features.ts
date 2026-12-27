// features.json beside the settings: which parts of Twinmap are on (shared/features.ts), for the player to edit by hand.
import { existsSync, readFileSync } from 'node:fs'
import { FEATURES, featuresFrom, type Features } from '../shared/features'
import { writeAtomic } from './atomic'

const HELP = 'true: on, false: off. Save, then restart Twinmap.'

/**
 * Reads the file, and writes it where it is missing or lacks a part this version has. A file that is not JSON is left as
 * it is, for the player to mend, and everything is as by default: data sharing off.
 */
export function readFeatures(file: string, say: (line: string) => void): Features {
  let read: unknown = null
  if (existsSync(file))
    try {
      read = JSON.parse(readFileSync(file, 'utf8').replace(/^\uFEFF/, '')) // Notepad may put a mark in front
      if (typeof read !== 'object' || !read || Array.isArray(read)) throw new Error('not an object')
    } catch (e) {
      say(`features: file not read, all as by default (${e instanceof Error ? e.message : String(e)})`)
      return featuresFrom(null)
    }
  const features = featuresFrom(read)
  if (!read || Object.keys(FEATURES).some((name) => !(name in (read as object))))
    try {
      writeAtomic(file, `${JSON.stringify({ help: HELP, ...features }, null, 2)}\n`)
    } catch {
      say('features: file not written')
    }
  const off = Object.entries(features).flatMap(([name, on]) => (on ? [] : [name]))
  say(`features: off: ${off.join(', ') || 'none'}`)
  return features
}
