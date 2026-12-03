const number = new Intl.NumberFormat('en-IE', { maximumFractionDigits: 1 })

/** A statistic for display, such as `12.6 °C`. Humidity's unit, `%`, needs no space. */
export function formatValue(value: number, unit: string): string {
  if (Number.isNaN(value)) {
    return '–'
  }
  const separator = unit === '%' || unit === '' ? '' : ' '
  return `${number.format(value)}${separator}${unit}`
}

export function formatCount(count: number): string {
  return number.format(count)
}
