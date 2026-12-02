import { SensorMap } from './map/SensorMap'
import { useSensors } from './sensors/useSensors'

function App() {
  const sensors = useSensors()

  return (
    <main>
      <header>
        <h1>Galway weather</h1>
        <p>Statistics from copperfjord's sensors around Galway.</p>
      </header>
      {sensors.status === 'loading' && <p role="status">Loading sensors…</p>}
      {sensors.status === 'error' && (
        <p role="alert">Couldn't load the sensors: {sensors.message}</p>
      )}
      {sensors.status === 'ready' && <SensorMap sensors={sensors.sensors} />}
    </main>
  )
}

export default App
