/**
 * Maps each imported row (`TerritoryRecord.id`) to Nigeria state names as in
 * `public/geojson/nigeria-states.geojson` → Feature.properties.name
 *
 * kind `polygon`: merged state boundary(ies) — row “owns” a fill.
 * kind `point`: marker at state centroid + offset (sub-state / city / LGA rows).
 */
export type GeometryKind = 'polygon' | 'point'

export interface TerritoryGeometryRule {
  states: string[]
  kind: GeometryKind
  offset?: [number, number]
}

/** Key = `TerritoryRecord.id` from import (not raw Excel s/n when duplicates exist) */
export const TERRITORY_GEOMETRY: Record<string, TerritoryGeometryRule> = {
  '1': { states: ['Delta'], kind: 'polygon' },
  '2': { states: ['Ekiti'], kind: 'polygon' },
  '3': { states: ['Gombe'], kind: 'polygon' },
  '4': { states: ['Imo'], kind: 'polygon' },
  '5': { states: ['Kaduna'], kind: 'polygon' },
  '6': { states: ['Katsina'], kind: 'polygon' },
  '7': { states: ['Katsina'], kind: 'point', offset: [0.22, -0.14] },
  '8': { states: ['Plateau'], kind: 'polygon' },
}
