/**
 * Whole days in Irish time, as the date inputs give them (`2026-12-02`), turned into the API's
 * range: `from` at the start of the first day, and `to` at the start of the day after the last,
 * since the API excludes `to`. Each is midnight in Ireland, with that date's UTC offset.
 */

const TIME_ZONE = 'Europe/Dublin'
const HOUR = 60 * 60 * 1000
const DAY = 24 * HOUR

/** The API accepts ranges from 1 to 31 days, measured in hours. */
export const MAX_DAYS = 31

export interface DayRange {
  /** First day, inclusive. */
  from: string
  /** Last day, inclusive. */
  to: string
}

/** Today's date in Ireland. */
export function today(now: Date = new Date()): string {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: TIME_ZONE,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(now)
}

export function addDays(day: string, days: number): string {
  const date = new Date(`${day}T00:00:00Z`)
  date.setUTCDate(date.getUTCDate() + days)
  return date.toISOString().slice(0, 10)
}

/** The last `days` days, ending today. */
export function lastDays(days: number, now: Date = new Date()): DayRange {
  const to = today(now)
  return { from: addDays(to, -(days - 1)), to }
}

/** Midnight in Ireland at the start of `day`, as ISO-8601 with its offset. */
export function midnight(day: string): string {
  return `${day}T00:00:00${offset(day)}`
}

/** The API's `from` and `to` for a range of whole days. */
export function toQueryRange({ from, to }: DayRange): {
  from: string
  to: string
} {
  return { from: midnight(from), to: midnight(addDays(to, 1)) }
}

/**
 * Why the API would reject the range, or undefined if it's fine. The API measures the range in
 * hours, so a range crossing a clock change is an hour longer or shorter than its days suggest.
 */
export function rangeProblem(range: DayRange): string | undefined {
  if (range.to < range.from) {
    return 'The last day must be on or after the first.'
  }
  const days = dayCount(range)
  if (days > MAX_DAYS) {
    return `Choose at most ${MAX_DAYS} days.`
  }
  const { from, to } = toQueryRange(range)
  const length = Date.parse(to) - Date.parse(from)
  if (length > MAX_DAYS * DAY) {
    return `The clocks go back during these ${days} days, so they last an hour longer than the API allows. Choose ${MAX_DAYS - 1} days or fewer.`
  }
  if (length < DAY) {
    return 'The clocks go forward that day, so it has only 23 hours, and the API needs at least 24. Include the next day as well.'
  }
  return undefined
}

/** How many days the range covers, counting both ends. */
export function dayCount({ from, to }: DayRange): number {
  return Math.round((Date.parse(to) - Date.parse(from)) / DAY) + 1
}

/**
 * Ireland's UTC offset at the start of `day`, such as `+01:00`. Clocks change at 01:00 UTC, never
 * between Irish midnight and the following UTC midnight, so the offset at UTC midnight is the
 * offset at Irish midnight.
 */
function offset(day: string): string {
  const name = new Intl.DateTimeFormat('en-GB', {
    timeZone: TIME_ZONE,
    timeZoneName: 'longOffset',
  })
    .formatToParts(new Date(`${day}T00:00:00Z`))
    .find((part) => part.type === 'timeZoneName')?.value
  const value = name?.replace('GMT', '') ?? ''
  return value === '' ? '+00:00' : value
}
