import { useState } from 'react'
import { Controls, type Selection } from './controls/Controls'
import { lastDays } from './controls/days'
import { METRICS } from './controls/metrics'
import { SensorMap } from './map/SensorMap'
import { useSensors } from './sensors/useSensors'
import { StatisticsTable } from './statistics/StatisticsTable'
import { useStatistics } from './statistics/useStatistics'

function App() {
  const sensors = useSensors()
  const [selection, setSelection] = useState<Selection>(() => ({
    ...lastDays(7),
    metric: 'temperature',
  }))
  const statistics = useStatistics(selection)
  const metricLabel =
    METRICS.find(({ value }) => value === selection.metric)?.label ??
    selection.metric
  // While new statistics load, keep showing the previous ones rather than emptying the map.
  const shown =
    statistics.status === 'ready'
      ? statistics.statistics
      : statistics.status === 'loading'
        ? statistics.previous
        : undefined

  return (
    <main>
      <header>
        <h1>Galway weather</h1>
        <p>Statistics from copperfjord's sensors around Galway.</p>
      </header>
      <Controls selection={selection} onChange={setSelection} />
      {sensors.status === 'loading' && <p role="status">Loading sensors…</p>}
      {sensors.status === 'error' && (
        <p role="alert">Couldn't load the sensors: {sensors.message}</p>
      )}
      {statistics.status === 'loading' && (
        <p role="status">Loading statistics…</p>
      )}
      {statistics.status === 'error' && (
        <p role="alert">Couldn't load the statistics: {statistics.message}</p>
      )}
      {statistics.status === 'ready' && statistics.statistics.size === 0 && (
        <p role="status">No readings in this range.</p>
      )}
      {sensors.status === 'ready' && (
        <>
          <SensorMap sensors={sensors.sensors} statistics={shown} />
          {shown && shown.size > 0 && (
            <StatisticsTable
              sensors={sensors.sensors}
              statistics={shown}
              metricLabel={metricLabel}
            />
          )}
        </>
      )}
    </main>
  )
}

export default App
