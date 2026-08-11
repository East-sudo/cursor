export type BristolType = 1 | 2 | 3 | 4 | 5 | 6 | 7

export interface SymptomEntry {
  id: string
  createdAt: string
  pain: number
  bloating: number
  urgency: number
  bristol: BristolType | null
  foods: string
  triggers: string
  notes: string
}

export type AppView = 'home' | 'log' | 'history' | 'insights'

export const BRISTOL_LABELS: Record<BristolType, string> = {
  1: 'Hard lumps',
  2: 'Lumpy sausage',
  3: 'Cracked sausage',
  4: 'Smooth snake',
  5: 'Soft blobs',
  6: 'Fluffy pieces',
  7: 'Watery',
}
