import { fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { expect, test, vi } from 'vitest'
import { Controls, type Selection } from './Controls'

const SELECTION: Selection = {
  from: '2026-11-26',
  to: '2026-12-02',
  metric: 'temperature',
}

test('shows the selected range and metric', () => {
  render(<Controls selection={SELECTION} onChange={() => {}} />)

  expect(screen.getByLabelText('From')).toHaveValue('2026-11-26')
  expect(screen.getByLabelText('To')).toHaveValue('2026-12-02')
  expect(screen.getByLabelText('Metric')).toHaveValue('temperature')
})

test('reports a new metric', async () => {
  const onChange = vi.fn()
  render(<Controls selection={SELECTION} onChange={onChange} />)

  await userEvent.selectOptions(screen.getByLabelText('Metric'), 'Wind speed')

  expect(onChange).toHaveBeenCalledWith({ ...SELECTION, metric: 'wind_speed' })
})

test('reports a new first and last day', () => {
  const onChange = vi.fn()
  render(<Controls selection={SELECTION} onChange={onChange} />)

  fireEvent.change(screen.getByLabelText('From'), {
    target: { value: '2026-11-20' },
  })
  fireEvent.change(screen.getByLabelText('To'), {
    target: { value: '2026-11-30' },
  })

  expect(onChange).toHaveBeenNthCalledWith(1, {
    ...SELECTION,
    from: '2026-11-20',
  })
  expect(onChange).toHaveBeenNthCalledWith(2, {
    ...SELECTION,
    to: '2026-11-30',
  })
})

test('explains a range the API would reject', () => {
  render(
    <Controls
      selection={{ ...SELECTION, from: '2026-10-01', to: '2026-12-02' }}
      onChange={() => {}}
    />,
  )

  expect(screen.getByRole('alert')).toHaveTextContent('Choose at most 31 days.')
})

test('ignores a cleared date', () => {
  const onChange = vi.fn()
  render(<Controls selection={SELECTION} onChange={onChange} />)

  fireEvent.change(screen.getByLabelText('From'), { target: { value: '' } })

  expect(onChange).not.toHaveBeenCalled()
})
