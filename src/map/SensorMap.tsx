import 'leaflet/dist/leaflet.css'
import {
  CircleMarker,
  MapContainer,
  Popup,
  TileLayer,
  Tooltip,
} from 'react-leaflet'
import type { Sensor, SensorStatistics } from '../api/client'
import { formatCount, formatValue } from '../statistics/format'

/** Central Galway, where the demo sensors are. */
const GALWAY: [number, number] = [53.272, -9.06]

interface SensorMapProps {
  sensors: Sensor[]
  /** Per sensor ID. A sensor without an entry had no readings in the range. */
  statistics?: Map<number, SensorStatistics>
}

/**
 * A map of Galway with a marker for each sensor. Each marker is labelled with the average, and its
 * popup has every statistic. Markers are circles drawn by Leaflet, not image icons, so they need
 * no image assets.
 */
export function SensorMap({ sensors, statistics }: SensorMapProps) {
  return (
    <MapContainer center={GALWAY} zoom={13} className="sensor-map">
      <TileLayer
        url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        maxZoom={19}
      />
      {sensors.map((sensor) => {
        const values = statistics?.get(sensor.id)
        return (
          <CircleMarker
            key={sensor.id}
            center={[sensor.latitude, sensor.longitude]}
            radius={10}
            pathOptions={
              values
                ? { color: '#b45309', fillColor: '#f59e0b', fillOpacity: 0.8 }
                : { color: '#57606a', fillColor: '#afb8c1', fillOpacity: 0.8 }
            }
          >
            {values && (
              <Tooltip permanent direction="top" offset={[0, -10]}>
                {formatValue(values.avg, values.unit)}
              </Tooltip>
            )}
            <Popup>
              <strong>{sensor.name}</strong>
              {values ? (
                <dl className="marker-statistics">
                  <dt>Min</dt>
                  <dd>{formatValue(values.min, values.unit)}</dd>
                  <dt>Max</dt>
                  <dd>{formatValue(values.max, values.unit)}</dd>
                  <dt>Average</dt>
                  <dd>{formatValue(values.avg, values.unit)}</dd>
                  <dt>Sum</dt>
                  <dd>{formatValue(values.sum, values.unit)}</dd>
                  <dt>Readings</dt>
                  <dd>{formatCount(values.readings)}</dd>
                </dl>
              ) : (
                statistics && <p>No readings in this range</p>
              )}
            </Popup>
          </CircleMarker>
        )
      })}
    </MapContainer>
  )
}
