import type { WaterStatus } from '../types'

export const STATUS_COLORS: Record<WaterStatus, string> = {
  stable: '#16a34a',
  warning: '#d97706',
  critical: '#dc2626',
}

export const STATUS_LABELS: Record<WaterStatus, string> = {
  stable: 'Stable',
  warning: 'Warning',
  critical: 'Critical',
}

export function statusStyleColor(status: WaterStatus): string {
  return STATUS_COLORS[status] ?? STATUS_COLORS.warning
}
