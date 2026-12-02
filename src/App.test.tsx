import { render, screen } from '@testing-library/react'
import { http, HttpResponse } from 'msw'
import { expect, test } from 'vitest'
import App from './App'
import { server } from './test/server'

const SENSORS = [
  { id: 1, name: 'Eyre Square', latitude: 53.274, longitude: -9.049 },
  { id: 2, name: 'Salthill Promenade', latitude: 53.259, longitude: -9.078 },
]

test('shows a marker on the map for each sensor', async () => {
  server.use(http.get('*/api/v1/sensors', () => HttpResponse.json(SENSORS)))

  const { container } = render(<App />)

  expect(
    screen.getByRole('heading', { name: 'Galway weather' }),
  ).toBeInTheDocument()
  expect(await screen.findByText(/OpenStreetMap/)).toBeInTheDocument()
  expect(container.querySelectorAll('path.leaflet-interactive')).toHaveLength(2)
})

test('says when the sensors fail to load', async () => {
  server.use(
    http.get('*/api/v1/sensors', () =>
      HttpResponse.json({ detail: 'Database unavailable' }, { status: 503 }),
    ),
  )

  render(<App />)

  expect(await screen.findByRole('alert')).toHaveTextContent(
    'Database unavailable',
  )
})
