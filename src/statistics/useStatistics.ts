import { useEffect, useState } from 'react'
import { fetchStatistics, type SensorStatistics } from '../api/client'
import type { Selection } from '../controls/Controls'
import { rangeProblem, toQueryRange } from '../controls/days'
import { errorMessage } from '../sensors/useSensors'

export type StatisticsState =
  | { status: 'idle' }
  | { status: 'loading'; previous?: Map<number, SensorStatistics> }
  | { status: 'ready'; statistics: Map<number, SensorStatistics> }
  | { status: 'error'; message: string }

/** The last response, and the selection it answered. */
type Result =
  | { key: string; statistics: Map<number, SensorStatistics> }
  | { key: string; message: string }

/**
 * The min, max and average for the selected metric and range, refetched whenever either changes. A
 * newer selection cancels the request for the older one, so a slow response can't overwrite a
 * newer result. A range the API would reject isn't requested.
 */
export function useStatistics({
  from,
  to,
  metric,
}: Selection): StatisticsState {
  const key =
    rangeProblem({ from, to }) === undefined
      ? `${metric} ${from} ${to}`
      : undefined
  const [result, setResult] = useState<Result>()

  useEffect(() => {
    if (key === undefined) {
      return
    }
    const controller = new AbortController()
    fetchStatistics(
      { metric, ...toQueryRange({ from, to }) },
      controller.signal,
    )
      .then((statistics) => setResult({ key, statistics }))
      .catch((error: unknown) => {
        if (!controller.signal.aborted) {
          setResult({ key, message: errorMessage(error) })
        }
      })
    return () => controller.abort()
  }, [key, metric, from, to])

  if (key === undefined) {
    return { status: 'idle' }
  }
  if (result?.key !== key) {
    return {
      status: 'loading',
      previous:
        result && 'statistics' in result ? result.statistics : undefined,
    }
  }
  return 'statistics' in result
    ? { status: 'ready', statistics: result.statistics }
    : { status: 'error', message: result.message }
}
