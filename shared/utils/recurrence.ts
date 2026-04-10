export type RecurrenceFrequency = 'weekly' | 'biweekly' | 'monthly'

export interface RecurrenceRule {
  frequency: RecurrenceFrequency
  endDate: string // ISO date string (YYYY-MM-DD)
  dayOfWeek: number // 0-6 (Sunday-Saturday)
}

/**
 * Expand a recurrence rule into an array of dates.
 * The startDate is NOT included in the result (it's the first occurrence handled separately).
 */
export function expandRecurrence(startDate: string, rule: RecurrenceRule): string[] {
  const dates: string[] = []
  const start = new Date(startDate + 'T00:00:00')
  const end = new Date(rule.endDate + 'T00:00:00')

  let current = new Date(start)

  while (true) {
    switch (rule.frequency) {
      case 'weekly':
        current.setDate(current.getDate() + 7)
        break
      case 'biweekly':
        current.setDate(current.getDate() + 14)
        break
      case 'monthly':
        current.setMonth(current.getMonth() + 1)
        break
    }

    if (current > end) break
    dates.push(formatDate(current))
  }

  return dates
}

function formatDate(date: Date): string {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}
