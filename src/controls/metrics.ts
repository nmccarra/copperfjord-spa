import type { Metric } from '../api/client'

/** The metrics to choose from, in display order, with their labels. */
export const METRICS: { value: Metric; label: string }[] = [
  { value: 'temperature', label: 'Temperature' },
  { value: 'humidity', label: 'Humidity' },
  { value: 'wind_speed', label: 'Wind speed' },
]
