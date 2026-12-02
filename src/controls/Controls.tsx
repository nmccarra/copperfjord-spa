import type { Metric } from '../api/client'
import { rangeProblem, today, type DayRange } from './days'
import { METRICS } from './metrics'

export interface Selection extends DayRange {
  metric: Metric
}

interface ControlsProps {
  selection: Selection
  onChange: (selection: Selection) => void
}

/** The first and last day of the range, and the metric beside them. */
export function Controls({ selection, onChange }: ControlsProps) {
  const problem = rangeProblem(selection)
  const latest = today()

  return (
    <form className="controls" onSubmit={(event) => event.preventDefault()}>
      <label>
        From
        <input
          type="date"
          value={selection.from}
          max={selection.to < latest ? selection.to : latest}
          required
          onChange={(event) =>
            event.target.value &&
            onChange({ ...selection, from: event.target.value })
          }
        />
      </label>
      <label>
        To
        <input
          type="date"
          value={selection.to}
          min={selection.from}
          max={latest}
          required
          onChange={(event) =>
            event.target.value &&
            onChange({ ...selection, to: event.target.value })
          }
        />
      </label>
      <label>
        Metric
        <select
          value={selection.metric}
          onChange={(event) =>
            onChange({ ...selection, metric: event.target.value as Metric })
          }
        >
          {METRICS.map(({ value, label }) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>
      </label>
      {problem && (
        <p role="alert" className="controls-problem">
          {problem}
        </p>
      )}
    </form>
  )
}
