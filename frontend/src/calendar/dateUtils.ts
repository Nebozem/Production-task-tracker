export const DAY_MS = 24 * 60 * 60 * 1000
export const WEEKDAY_LABELS = ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс']

export function startOfWeek(date: Date) {
  const normalized = new Date(date.getFullYear(), date.getMonth(), date.getDate())
  const shift = (normalized.getDay() + 6) % 7
  return new Date(normalized.getTime() - shift * DAY_MS)
}

export function startOfMonth(date: Date) {
  return new Date(date.getFullYear(), date.getMonth(), 1)
}

export function endOfMonth(date: Date) {
  return new Date(date.getFullYear(), date.getMonth() + 1, 0)
}

export function addMonths(date: Date, months: number) {
  return new Date(date.getFullYear(), date.getMonth() + months, 1)
}

export function normalizeDate(date: Date) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate())
}

/** Local YYYY-MM-DD — avoids UTC shift from toISOString(). */
export function dateKey(date: Date) {
  const d = normalizeDate(date)
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}

export function buildMonthGridDates(startOfMonthDate: Date) {
  const gridStart = startOfWeek(startOfMonthDate)
  const monthEnd = endOfMonth(startOfMonthDate)
  let gridEnd = startOfWeek(monthEnd)
  gridEnd = new Date(gridEnd.getTime() + 6 * DAY_MS)

  const dates: Date[] = []
  let cursor = new Date(gridStart)
  while (cursor <= gridEnd) {
    dates.push(new Date(cursor))
    cursor = new Date(cursor.getTime() + DAY_MS)
  }
  return dates
}

export function daysBetween(start: Date, end: Date) {
  return Math.round((normalizeDate(end).getTime() - normalizeDate(start).getTime()) / DAY_MS)
}

export function toDateOnly(value: string | null) {
  if (!value) return null
  const [datePart] = value.split('T')
  const [year, month, day] = datePart.split('-').map(Number)
  return new Date(year, month - 1, day)
}

export function monthLabel(date: Date) {
  return date.toLocaleDateString('ru-RU', { month: 'long', year: 'numeric' })
}

export function dateRangeLabel(dates: Date[]) {
  if (dates.length === 0) return ''
  return `${dates[0].toLocaleDateString('ru-RU')} — ${dates[dates.length - 1].toLocaleDateString('ru-RU')}`
}
