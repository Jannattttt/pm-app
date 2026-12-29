interface LabelOptionsProps<T extends string> {
  values: readonly T[]
  labels: Record<T, string>
}

/** Options for a select that offers every status, priority or type. */
export function LabelOptions<T extends string>({ values, labels }: LabelOptionsProps<T>) {
  return values.map((value) => (
    <option key={value} value={value}>
      {labels[value]}
    </option>
  ))
}
