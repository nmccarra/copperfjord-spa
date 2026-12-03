import type { Sensor, SensorStatistics } from '../api/client'
import { formatCount, formatValue } from './format'

interface StatisticsTableProps {
  sensors: Sensor[]
  statistics: Map<number, SensorStatistics>
  metricLabel: string
}

/** Every sensor's statistics in one place, beside what the map's markers show. */
export function StatisticsTable({
  sensors,
  statistics,
  metricLabel,
}: StatisticsTableProps) {
  return (
    <table className="statistics">
      <caption>{metricLabel} by sensor</caption>
      <thead>
        <tr>
          <th scope="col">Sensor</th>
          <th scope="col">Min</th>
          <th scope="col">Max</th>
          <th scope="col">Average</th>
          <th scope="col">Sum</th>
          <th scope="col">Readings</th>
        </tr>
      </thead>
      <tbody>
        {sensors.map((sensor) => {
          const values = statistics.get(sensor.id)
          return (
            <tr key={sensor.id}>
              <th scope="row">{sensor.name}</th>
              {values ? (
                <>
                  <td>{formatValue(values.min, values.unit)}</td>
                  <td>{formatValue(values.max, values.unit)}</td>
                  <td>{formatValue(values.avg, values.unit)}</td>
                  <td>{formatValue(values.sum, values.unit)}</td>
                  <td>{formatCount(values.readings)}</td>
                </>
              ) : (
                <td colSpan={5}>No readings in this range</td>
              )}
            </tr>
          )
        })}
      </tbody>
    </table>
  )
}
