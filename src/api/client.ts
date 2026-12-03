import createClient from 'openapi-fetch'
import type { operations, paths } from './schema'

type MetricsQuery = NonNullable<operations['query']['parameters']['query']>

/** A metric the API reports, such as `temperature`. */
export type Metric = MetricsQuery['metrics'][number]

/** The statistics the app shows, fetched together for one metric. Sum isn't meaningful here. */
export const STATISTICS = ['min', 'max', 'avg'] as const
export type Statistic = (typeof STATISTICS)[number]

export interface Sensor {
  id: number
  name: string
  latitude: number
  longitude: number
}

/** One sensor's statistics for a metric over a range. */
export interface SensorStatistics extends Record<Statistic, number> {
  unit: string
  readings: number
}

export interface StatisticsQuery {
  metric: Metric
  /** Start of the range, inclusive: ISO-8601 with an offset. */
  from: string
  /** End of the range, exclusive: ISO-8601 with an offset. */
  to: string
}

/** The API answered with an error. The message is its problem detail, when it sent one. */
export class ApiError extends Error {
  readonly status: number

  constructor(message: string, status: number) {
    super(message)
    this.name = 'ApiError'
    this.status = status
  }
}

const api = createClient<paths>({
  // Relative to the page, so the dev proxy or the serving origin decides where the API is.
  baseUrl: globalThis.location?.origin ?? '',
  // Looked up on each call, not captured once, so test fakes of fetch are seen.
  fetch: (request) => globalThis.fetch(request),
})

export async function fetchSensors(signal?: AbortSignal): Promise<Sensor[]> {
  const { data, error, response } = await api.GET('/api/v1/sensors', {
    signal,
  })
  if (error !== undefined || data === undefined) {
    throw apiError(error, response)
  }
  return data.flatMap(({ id, name, latitude, longitude }) =>
    id === undefined ||
    name === undefined ||
    latitude === undefined ||
    longitude === undefined
      ? []
      : [{ id, name, latitude, longitude }],
  )
}

/**
 * The min, max and average for one metric, per sensor with readings in the range. The API returns
 * one statistic per request, so the three are requested in parallel and merged.
 */
export async function fetchStatistics(
  { metric, from, to }: StatisticsQuery,
  signal?: AbortSignal,
): Promise<Map<number, SensorStatistics>> {
  const responses = await Promise.all(
    STATISTICS.map(async (statistic) => {
      const { data, error, response } = await api.GET('/api/v1/metrics/query', {
        params: { query: { metrics: [metric], statistic, from, to } },
        signal,
      })
      if (error !== undefined || data === undefined) {
        throw apiError(error, response)
      }
      return { statistic, results: data.results ?? [] }
    }),
  )

  const bySensor = new Map<number, SensorStatistics>()
  for (const { statistic, results } of responses) {
    for (const { sensorId, unit, value, readings } of results) {
      if (sensorId === undefined || value === undefined) {
        continue
      }
      const entry = bySensor.get(sensorId) ?? {
        unit: unit ?? '',
        readings: readings ?? 0,
        min: Number.NaN,
        max: Number.NaN,
        avg: Number.NaN,
      }
      entry[statistic] = value
      bySensor.set(sensorId, entry)
    }
  }
  return bySensor
}

function apiError(error: unknown, response: Response): ApiError {
  const detail =
    typeof error === 'object' && error !== null && 'detail' in error
      ? String(error.detail)
      : undefined
  return new ApiError(
    detail ?? `The API request failed (${response.status})`,
    response.status,
  )
}
