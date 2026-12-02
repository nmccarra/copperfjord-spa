import 'leaflet/dist/leaflet.css'
import { CircleMarker, MapContainer, Popup, TileLayer } from 'react-leaflet'
import type { Sensor } from '../api/client'

/** Central Galway, where the demo sensors are. */
const GALWAY: [number, number] = [53.272, -9.06]

interface SensorMapProps {
  sensors: Sensor[]
}

/**
 * A map of Galway with a marker for each sensor. Markers are circles drawn by Leaflet, not image
 * icons, so they need no image assets.
 */
export function SensorMap({ sensors }: SensorMapProps) {
  return (
    <MapContainer center={GALWAY} zoom={13} className="sensor-map">
      <TileLayer
        url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        maxZoom={19}
      />
      {sensors.map((sensor) => (
        <CircleMarker
          key={sensor.id}
          center={[sensor.latitude, sensor.longitude]}
          radius={10}
          pathOptions={{
            color: '#b45309',
            fillColor: '#f59e0b',
            fillOpacity: 0.8,
          }}
        >
          <Popup>
            <strong>{sensor.name}</strong>
          </Popup>
        </CircleMarker>
      ))}
    </MapContainer>
  )
}
