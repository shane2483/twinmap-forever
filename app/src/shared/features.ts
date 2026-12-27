// The parts of Twinmap that can be switched off whole, in features.json beside the settings (main/features.ts). Read as
// the app starts. Kept apart from the settings of the app: a part that is off is neither shown nor does any work.

/** Each part and whether it is on when the file does not say. */
export const FEATURES = {
  /** Help improve Twinmap and Share auction prices: off, nothing of either is gathered or sent, whatever the settings say. */
  dataSharing: false,
  /** The Feedback button and what it sends. */
  feedback: true,
  /** The window of what is new after an update. */
  whatsNew: true,
  /** The auction house, its alerts and the hourly download of its prices. */
  auctionHouse: true,
  shoppingList: true,
  /** Gear, bags, bank and inventory of every character. */
  characters: true,
  professions: true,
  spellbook: true,
  talents: true,
  /** The quest log and the quests nearby, in the side panel. The pins on the map have their own switch, in Filters. */
  questLists: true,
  experience: true,
  webPanel: true,
  /** The panels, feeds and marks of other addons. */
  otherAddons: true,
  phoneView: true,
  secondMap: true,
  weather: true,
}
export type Feature = keyof typeof FEATURES
export type Features = Record<Feature, boolean>

/** What the file says, checked: a part it does not name, or names with something else than true or false, is as by default. */
export function featuresFrom(read: unknown): Features {
  const said = typeof read === 'object' && read !== null ? (read as Record<string, unknown>) : {}
  return Object.fromEntries(Object.entries(FEATURES).map(([name, on]) => [name, typeof said[name] === 'boolean' ? said[name] : on])) as Features
}

/** The panels each part owns: with it off they are in no workspace. */
const PANELS_OF: Partial<Record<Feature, readonly string[]>> = {
  auctionHouse: ['search', 'item', 'mine', 'alerts'],
  shoppingList: ['shopping'],
  characters: ['character', 'bags', 'bank', 'inventory'],
  professions: ['professions'],
  spellbook: ['spellbook'],
  talents: ['talents'],
  questLists: ['quests', 'nearby'],
  experience: ['experience'],
  webPanel: ['web'],
  otherAddons: ['feeds'],
}
export const panelsOff = (features: Features): string[] => Object.entries(PANELS_OF).flatMap(([name, panels]) => (features[name as Feature] ? [] : [...panels]))
