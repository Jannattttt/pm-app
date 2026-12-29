import { useId, type ReactNode } from 'react'

interface FieldControlProps {
  id: string
  'aria-invalid': boolean
  'aria-describedby': string | undefined
}

interface FormFieldProps {
  label: string
  error?: string
  hint?: string
  /** Extra content aligned to the right of the label, such as a link. */
  labelAction?: ReactNode
  /** Renders the control. Spread the given props onto it to link the label and messages. */
  children: (controlProps: FieldControlProps) => ReactNode
}

export function FormField({ label, error, hint, labelAction, children }: FormFieldProps) {
  const id = useId()
  const messageId = `${id}-message`

  return (
    <div>
      <div className="mb-1.5 flex items-center justify-between gap-2">
        <label htmlFor={id} className="text-xs font-medium text-slate-700">
          {label}
        </label>
        {labelAction}
      </div>
      {children({
        id,
        'aria-invalid': Boolean(error),
        'aria-describedby': error || hint ? messageId : undefined,
      })}
      {error ? (
        <p id={messageId} role="alert" className="mt-1 text-xs text-rose-600">
          {error}
        </p>
      ) : (
        hint && (
          <p id={messageId} className="mt-1 text-xs text-slate-400">
            {hint}
          </p>
        )
      )}
    </div>
  )
}
