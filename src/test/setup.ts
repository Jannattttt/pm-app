import '@testing-library/jest-dom/vitest'
import { cleanup } from '@testing-library/react'
import { afterEach, vi } from 'vitest'

// Vitest globals are disabled, so Testing Library cannot register cleanup itself.
afterEach(() => {
  cleanup()
})

// jsdom does not implement modal dialogs. Focus trapping and Escape need a real browser.
HTMLDialogElement.prototype.showModal ??= function (this: HTMLDialogElement) {
  this.open = true
}
HTMLDialogElement.prototype.close ??= function (this: HTMLDialogElement) {
  this.open = false
  this.dispatchEvent(new Event('close'))
}

// jsdom has no layout, so Recharts would draw nothing, and loading it stalls tests for a second.
// Charts need a real browser.
vi.mock('recharts', () => {
  const Nothing = () => null
  return {
    Bar: Nothing,
    BarChart: Nothing,
    CartesianGrid: Nothing,
    Pie: Nothing,
    PieChart: Nothing,
    ResponsiveContainer: Nothing,
    Tooltip: Nothing,
    XAxis: Nothing,
    YAxis: Nothing,
  }
})
