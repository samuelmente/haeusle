import { month, yearOf, type CalendarDay, type Month } from '@/lib/calendarDay'

export type WinterSetting = {
  on: boolean
  autoSwitchedIn: Month
}

function lastBoundary(today: CalendarDay): WinterSetting {
  const year = yearOf(today)
  const monthOfYear = Number(today.slice(5, 7))
  if (monthOfYear >= 11) return { on: true, autoSwitchedIn: month(`${year}-11`) }
  if (monthOfYear < 3) return { on: true, autoSwitchedIn: month(`${year - 1}-11`) }
  return { on: false, autoSwitchedIn: month(`${year}-03`) }
}

export function winterSetting(saved: WinterSetting | null, today: CalendarDay): WinterSetting {
  const boundary = lastBoundary(today)
  return saved?.autoSwitchedIn === boundary.autoSwitchedIn ? saved : boundary
}
