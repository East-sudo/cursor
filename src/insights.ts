import type { SymptomEntry } from './types'

export interface Insights {
  totalEntries: number
  last7Days: number
  avgPain: number | null
  avgBloating: number | null
  avgUrgency: number | null
  commonFoods: { label: string; count: number }[]
  trendLabel: string
}

function average(values: number[]): number | null {
  if (values.length === 0) return null
  return values.reduce((sum, value) => sum + value, 0) / values.length
}

function tokenize(text: string): string[] {
  return text
    .toLowerCase()
    .split(/[,;\n|/]+/)
    .map((part) => part.trim())
    .filter((part) => part.length > 1)
}

export function computeInsights(entries: SymptomEntry[]): Insights {
  const now = Date.now()
  const weekAgo = now - 7 * 24 * 60 * 60 * 1000
  const last7 = entries.filter((entry) => new Date(entry.createdAt).getTime() >= weekAgo)

  const foodCounts = new Map<string, number>()
  for (const entry of entries) {
    for (const token of [...tokenize(entry.foods), ...tokenize(entry.triggers)]) {
      foodCounts.set(token, (foodCounts.get(token) ?? 0) + 1)
    }
  }

  const commonFoods = [...foodCounts.entries()]
    .map(([label, count]) => ({ label, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 5)

  const recent = last7.slice(0, 5)
  const older = entries.slice(5, 10)
  const recentAvg = average(recent.map((e) => (e.pain + e.bloating + e.urgency) / 3))
  const olderAvg = average(older.map((e) => (e.pain + e.bloating + e.urgency) / 3))

  let trendLabel = 'Log a few days to reveal your trend.'
  if (recentAvg !== null && olderAvg !== null) {
    const delta = recentAvg - olderAvg
    if (delta <= -0.4) trendLabel = 'Recent days look calmer than earlier entries.'
    else if (delta >= 0.4) trendLabel = 'Recent days show higher intensity — check meals and stress.'
    else trendLabel = 'Intensity is fairly steady across recent entries.'
  } else if (last7.length > 0) {
    trendLabel = 'Keep logging — patterns strengthen after a week.'
  }

  return {
    totalEntries: entries.length,
    last7Days: last7.length,
    avgPain: average(entries.map((e) => e.pain)),
    avgBloating: average(entries.map((e) => e.bloating)),
    avgUrgency: average(entries.map((e) => e.urgency)),
    commonFoods,
    trendLabel,
  }
}

export function formatWhen(iso: string): string {
  const date = new Date(iso)
  return new Intl.DateTimeFormat(undefined, {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  }).format(date)
}

export function intensityLabel(value: number): string {
  if (value <= 1) return 'Calm'
  if (value <= 3) return 'Mild'
  if (value <= 6) return 'Moderate'
  if (value <= 8) return 'Strong'
  return 'Severe'
}
