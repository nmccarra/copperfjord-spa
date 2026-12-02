import { describe, expect, test } from 'vitest'
import {
  addDays,
  dayCount,
  lastDays,
  midnight,
  rangeProblem,
  toQueryRange,
  today,
} from './days'

describe('today', () => {
  test('is the date in Ireland, not UTC', () => {
    // 23:30 UTC on 1 July is 00:30 on 2 July in Irish summer time.
    expect(today(new Date('2026-07-01T23:30:00Z'))).toBe('2026-07-02')
    expect(today(new Date('2026-12-01T23:30:00Z'))).toBe('2026-12-01')
  })
})

describe('addDays', () => {
  test('crosses month and year ends', () => {
    expect(addDays('2026-12-31', 1)).toBe('2027-01-01')
    expect(addDays('2026-03-01', -1)).toBe('2026-02-28')
  })
})

describe('lastDays', () => {
  test('ends today and counts today', () => {
    expect(lastDays(7, new Date('2026-12-02T12:00:00Z'))).toEqual({
      from: '2026-11-26',
      to: '2026-12-02',
    })
  })
})

describe('midnight', () => {
  test('uses Irish winter time, which is UTC', () => {
    expect(midnight('2026-12-02')).toBe('2026-12-02T00:00:00+00:00')
  })

  test('uses Irish summer time', () => {
    expect(midnight('2026-07-02')).toBe('2026-07-02T00:00:00+01:00')
  })

  test('uses the offset before the clocks change on the day they change', () => {
    // Clocks go forward at 01:00 UTC on 29 March 2026, and back at 01:00 UTC on 25 October.
    expect(midnight('2026-03-29')).toBe('2026-03-29T00:00:00+00:00')
    expect(midnight('2026-03-30')).toBe('2026-03-30T00:00:00+01:00')
    expect(midnight('2026-10-25')).toBe('2026-10-25T00:00:00+01:00')
    expect(midnight('2026-10-26')).toBe('2026-10-26T00:00:00+00:00')
  })
})

describe('toQueryRange', () => {
  test('ends at the start of the day after the last day, which the API excludes', () => {
    expect(toQueryRange({ from: '2026-11-26', to: '2026-12-02' })).toEqual({
      from: '2026-11-26T00:00:00+00:00',
      to: '2026-12-03T00:00:00+00:00',
    })
  })

  test('crosses a clock change with each end in its own offset', () => {
    expect(toQueryRange({ from: '2026-10-20', to: '2026-10-30' })).toEqual({
      from: '2026-10-20T00:00:00+01:00',
      to: '2026-10-31T00:00:00+00:00',
    })
  })
})

describe('dayCount', () => {
  test('counts both ends', () => {
    expect(dayCount({ from: '2026-12-02', to: '2026-12-02' })).toBe(1)
    expect(dayCount({ from: '2026-11-26', to: '2026-12-02' })).toBe(7)
  })
})

describe('rangeProblem', () => {
  test('accepts 1 to 31 days', () => {
    expect(
      rangeProblem({ from: '2026-12-02', to: '2026-12-02' }),
    ).toBeUndefined()
    expect(
      rangeProblem({ from: '2026-11-01', to: '2026-12-01' }),
    ).toBeUndefined()
  })

  test('rejects a last day before the first', () => {
    expect(rangeProblem({ from: '2026-12-02', to: '2026-12-01' })).toMatch(
      /on or after/,
    )
  })

  test('rejects more than 31 days', () => {
    expect(rangeProblem({ from: '2026-11-01', to: '2026-12-02' })).toMatch(
      /at most 31 days/,
    )
  })

  test('rejects 31 days across the October clock change, which last 31 days and an hour', () => {
    expect(rangeProblem({ from: '2026-10-01', to: '2026-10-31' })).toMatch(
      /30 days or fewer/,
    )
    expect(
      rangeProblem({ from: '2026-10-01', to: '2026-10-30' }),
    ).toBeUndefined()
  })

  test('rejects only the spring clock-change day on its own, which has 23 hours', () => {
    expect(rangeProblem({ from: '2026-03-29', to: '2026-03-29' })).toMatch(
      /23 hours/,
    )
    expect(
      rangeProblem({ from: '2026-03-29', to: '2026-03-30' }),
    ).toBeUndefined()
  })
})
