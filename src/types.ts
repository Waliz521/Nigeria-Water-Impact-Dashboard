export type WaterStatus = 'stable' | 'warning' | 'critical'

export interface IssueRow {
  datetime: string
  description: string
}

export interface CustomDataEntry {
  key: string
  value: string
}

export interface TerritoryRecord {
  /** Unique key for filters/map (duplicate Excel s/n → "15_2", "15_3", …) */
  id: string
  sn: number
  territory: string
  territoryLabel: string
  developerNotes: string
  areas: string
  population: number
  households: number
  kpi: number
  waterSources: string
  status: WaterStatus
  wqPh: string
  wqDo: string
  wqTemperature: string
  impactCarbon: string
  /** 0–100 (%) */
  impactWaterLeakage: number
  waterProducedDay1: number
  waterProducedDay2: number
  waterProducedDay3: number
  waterProducedDay4: number
  waterProducedDay5: number
  waterProducedDay6: number
  waterProducedDay7: number
  issues: IssueRow[]
  customData: CustomDataEntry[]
}

export interface TerritoriesPayload {
  generatedAt: string
  sourceSheet: string
  sourceFile: string
  territories: TerritoryRecord[]
}
