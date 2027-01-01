import { defaultFilter } from 'cmdk'

/** Retain Fuse matches from rule descriptions while still filtering quick actions. */
export function filterPaletteItem(value: string, search: string, keywords?: string[]) {
  return keywords?.includes('rule') ? 1 : defaultFilter(value, search, keywords)
}
