import { fireEvent, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { delay, http, HttpResponse } from 'msw'
import { beforeEach, expect, test } from 'vitest'
import App from './App'
import { server } from './test/server'

const SENSORS = [
  { id: 1, name: 'Eyre Square', latitude: 53.274, longitude: -9.049 },
  { id: 2, name: 'Salthill Promenade', latitude: 53.259, longitude: -9.078 },
]

/** Per metric and statistic, each sensor's value. Sensor 2 has no wind readings. */
const VALUES: Record<string, Record<string, Record<number, number>>> = {
  temperature: {
    min: { 1: 2.1, 2: 3.4 },
    max: { 1: 12.6, 2: 13.7 },
    avg: { 1: 7.5, 2: 8.2 },
    sum: { 1: 5040, 2: 5510.4 },
  },
  wind_speed: {
    min: { 1: 4 },
    max: { 1: 61.2 },
    avg: { 1: 22.3 },
    sum: { 1: 14985.6 },
  },
}
const UNITS: Record<string, string> = { temperature: '°C', wind_speed: 'km/h' }

let queries: URLSearchParams[]

beforeEach(() => {
  queries = []
  server.use(
    http.get('*/api/v1/sensors', () => HttpResponse.json(SENSORS)),
    http.get('*/api/v1/metrics/query', ({ request }) => {
      const query = new URL(request.url).searchParams
      queries.push(query)
      const metric = query.get('metrics') ?? ''
      const values = VALUES[metric]?.[query.get('statistic') ?? ''] ?? {}
      return HttpResponse.json({
        results: Object.entries(values).map(([sensorId, value]) => ({
          sensorId: Number(sensorId),
          metric,
          unit: UNITS[metric],
          value,
          readings: 672,
        })),
      })
    }),
  )
})

function row(name: string) {
  return within(screen.getByRole('row', { name: new RegExp(name) }))
}

test("shows each sensor's statistics for the last 7 days", async () => {
  render(<App />)

  expect(
    await screen.findByRole('table', { name: 'Temperature by sensor' }),
  ).toBeInTheDocument()
  const eyreSquare = row('Eyre Square')
  expect(eyreSquare.getByText('2.1 °C')).toBeInTheDocument()
  expect(eyreSquare.getByText('12.6 °C')).toBeInTheDocument()
  expect(eyreSquare.getByText('5,040 °C')).toBeInTheDocument()
  expect(eyreSquare.getByText('672')).toBeInTheDocument()
  // The averages label the markers on the map.
  expect(document.querySelector('.leaflet-tooltip-pane')).toHaveTextContent(
    '7.5 °C',
  )
  expect(document.querySelector('.leaflet-tooltip-pane')).toHaveTextContent(
    '8.2 °C',
  )

  expect(queries).toHaveLength(4)
  expect(queries.map((query) => query.get('statistic')).sort()).toEqual([
    'avg',
    'max',
    'min',
    'sum',
  ])
})

test('changing the metric fetches and shows its statistics', async () => {
  render(<App />)
  await screen.findByRole('table', { name: 'Temperature by sensor' })

  await userEvent.selectOptions(screen.getByLabelText('Metric'), 'Wind speed')

  expect(
    await screen.findByRole('table', { name: 'Wind speed by sensor' }),
  ).toBeInTheDocument()
  expect(row('Eyre Square').getByText('61.2 km/h')).toBeInTheDocument()
  expect(
    row('Salthill Promenade').getByText('No readings in this range'),
  ).toBeInTheDocument()
  expect(
    queries.slice(4).every((query) => query.get('metrics') === 'wind_speed'),
  ).toBe(true)
})

test('changing the range fetches statistics for the new days', async () => {
  render(<App />)
  await screen.findByRole('table', { name: 'Temperature by sensor' })

  fireEvent.change(screen.getByLabelText('From'), {
    target: { value: '2026-11-01' },
  })
  fireEvent.change(screen.getByLabelText('To'), {
    target: { value: '2026-11-03' },
  })

  await screen.findByRole('table', { name: 'Temperature by sensor' })
  const last = queries.at(-1)
  expect(last?.get('from')).toBe('2026-11-01T00:00:00+00:00')
  expect(last?.get('to')).toBe('2026-11-04T00:00:00+00:00')
})

test('a range the API would reject is explained and not requested', async () => {
  render(<App />)
  await screen.findByRole('table', { name: 'Temperature by sensor' })
  const requested = queries.length

  fireEvent.change(screen.getByLabelText('From'), {
    target: { value: '2026-09-01' },
  })

  expect(await screen.findByText('Choose at most 31 days.')).toBeInTheDocument()
  expect(queries).toHaveLength(requested)
})

test('says when the range has no readings', async () => {
  server.use(
    http.get('*/api/v1/metrics/query', () =>
      HttpResponse.json({ results: [] }),
    ),
  )

  render(<App />)

  expect(
    await screen.findByText('No readings in this range.'),
  ).toBeInTheDocument()
  expect(screen.queryByRole('table')).not.toBeInTheDocument()
})

test('says when the statistics fail to load', async () => {
  server.use(
    http.get('*/api/v1/metrics/query', () =>
      HttpResponse.json({ detail: 'Database unavailable' }, { status: 503 }),
    ),
  )

  render(<App />)

  expect(await screen.findByRole('alert')).toHaveTextContent(
    "Couldn't load the statistics: Database unavailable",
  )
})

test("a slow response for an older selection doesn't replace a newer one", async () => {
  server.use(
    http.get('*/api/v1/metrics/query', async ({ request }) => {
      const query = new URL(request.url).searchParams
      const metric = query.get('metrics') ?? ''
      if (metric === 'temperature') {
        await delay(200)
      }
      const values = VALUES[metric]?.[query.get('statistic') ?? ''] ?? {}
      return HttpResponse.json({
        results: Object.entries(values).map(([sensorId, value]) => ({
          sensorId: Number(sensorId),
          metric,
          unit: UNITS[metric],
          value,
          readings: 672,
        })),
      })
    }),
  )
  render(<App />)

  await userEvent.selectOptions(screen.getByLabelText('Metric'), 'Wind speed')

  expect(
    await screen.findByRole('table', { name: 'Wind speed by sensor' }),
  ).toBeInTheDocument()
  await delay(300)
  expect(
    screen.getByRole('table', { name: 'Wind speed by sensor' }),
  ).toBeInTheDocument()
})

test('says when the sensors fail to load', async () => {
  server.use(
    http.get('*/api/v1/sensors', () =>
      HttpResponse.json({ detail: 'Database unavailable' }, { status: 503 }),
    ),
  )

  render(<App />)

  expect(
    await screen.findByText(/Couldn't load the sensors: Database unavailable/),
  ).toBeInTheDocument()
})
