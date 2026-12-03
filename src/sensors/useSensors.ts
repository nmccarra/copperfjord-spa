import { useEffect, useState } from 'react'
import { fetchSensors, type Sensor } from '../api/client'

export type SensorsState =
  | { status: 'loading' }
  | { status: 'ready'; sensors: Sensor[] }
  | { status: 'error'; message: string }

/** The sensors, fetched once when the page opens. */
export function useSensors(): SensorsState {
  const [state, setState] = useState<SensorsState>({ status: 'loading' })

  useEffect(() => {
    const controller = new AbortController()
    fetchSensors(controller.signal)
      .then((sensors) => setState({ status: 'ready', sensors }))
      .catch((error: unknown) => {
        if (!controller.signal.aborted) {
          setState({ status: 'error', message: errorMessage(error) })
        }
      })
    return () => controller.abort()
  }, [])

  return state
}

export function errorMessage(error: unknown): string {
  return error instanceof Error ? error.message : 'Something went wrong.'
}
