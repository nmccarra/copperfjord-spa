import { http, HttpResponse } from 'msw'
import { describe, expect, test } from 'vitest'
import { server } from '../test/server'
import { ApiError, fetchSensors, fetchStatistics } from './client'

const WEEK = {
  metric: 'temperature',
  from: '2026-11-25T00:00:00Z',
  to: '2026-12-02T00:00:00Z',
} as const

describe('fetchSensors', () => {
  test('returns each sensor with its location', async () => {
    server.use(
      http.get('*/api/v1/sensors', () =>
        HttpResponse.json([
          {
            id: 1,
            name: 'Eyre Square',
            latitude: 53.274,
            longitude: -9.049,
            createdAt: '2026-11-29T20:10:00Z',
          },
        ]),
      ),
    )

    await expect(fetchSensors()).resolves.toEqual([
      { id: 1, name: 'Eyre Square', latitude: 53.274, longitude: -9.049 },
    ])
  })

  test('reports an error response', async () => {
    server.use(
      http.get('*/api/v1/sensors', () =>
        HttpResponse.json({ status: 500 }, { status: 500 }),
      ),
    )

    await expect(fetchSensors()).rejects.toEqual(
      new ApiError('The API request failed (500)', 500),
    )
  })
})

describe('fetchStatistics', () => {
  test('requests every statistic and merges them per sensor', async () => {
    const requested: URLSearchParams[] = []
    server.use(
      http.get('*/api/v1/metrics/query', ({ request }) => {
        const query = new URL(request.url).searchParams
        requested.push(query)
        const statistic = query.get('statistic')
        const values: Record<string, [number, number]> = {
          min: [2.1, 3.4],
          max: [12.6, 13.7],
          avg: [7.5, 8.2],
          sum: [5040, 5510.4],
        }
        const [first, second] = values[statistic ?? ''] ?? [0, 0]
        return HttpResponse.json({
          statistic,
          results: [
            {
              sensorId: 1,
              metric: 'temperature',
              unit: '°C',
              value: first,
              readings: 672,
            },
            {
              sensorId: 2,
              metric: 'temperature',
              unit: '°C',
              value: second,
              readings: 672,
            },
          ],
        })
      }),
    )

    const statistics = await fetchStatistics(WEEK)

    expect(requested.map((query) => query.get('statistic')).sort()).toEqual([
      'avg',
      'max',
      'min',
      'sum',
    ])
    for (const query of requested) {
      expect(query.getAll('metrics')).toEqual(['temperature'])
      expect(query.get('from')).toBe(WEEK.from)
      expect(query.get('to')).toBe(WEEK.to)
    }
    expect(statistics.get(1)).toEqual({
      unit: '°C',
      readings: 672,
      min: 2.1,
      max: 12.6,
      avg: 7.5,
      sum: 5040,
    })
    expect(statistics.get(2)?.max).toBe(13.7)
  })

  test('returns no entries when the range has no readings', async () => {
    server.use(
      http.get('*/api/v1/metrics/query', () =>
        HttpResponse.json({ results: [] }),
      ),
    )

    await expect(fetchStatistics(WEEK)).resolves.toEqual(new Map())
  })

  test("reports the API's problem detail", async () => {
    server.use(
      http.get('*/api/v1/metrics/query', () =>
        HttpResponse.json(
          {
            title: 'Invalid request',
            status: 400,
            detail: 'The date range must be between 1 and 31 days',
          },
          { status: 400 },
        ),
      ),
    )

    await expect(fetchStatistics(WEEK)).rejects.toEqual(
      new ApiError('The date range must be between 1 and 31 days', 400),
    )
  })

  test('stops when cancelled', async () => {
    server.use(http.get('*/api/v1/metrics/query', () => new Promise(() => {})))
    const controller = new AbortController()

    const result = fetchStatistics(WEEK, controller.signal)
    controller.abort()

    await expect(result).rejects.toThrow(/abort/i)
  })
})
