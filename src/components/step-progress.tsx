import { CheckIcon } from '@/components/check-icon'

/** Pasos con nombre: se ve qué falta y no solo cuántos quedan. */
export function StepProgress({
  steps,
  current,
  label,
}: {
  steps: readonly string[]
  current: number
  label: string
}) {
  return (
    <ol className="step-progress" aria-label={label}>
      {steps.map((name, index) => {
        const state = index < current ? 'done' : index === current ? 'current' : 'todo'
        return (
          <li
            key={name}
            className={`step-progress__item step-progress__item--${state}`}
            aria-current={state === 'current' ? 'step' : undefined}
          >
            <span className="step-progress__dot" aria-hidden>
              {state === 'done' ? <CheckIcon className="h-3.5 w-3.5" /> : index + 1}
            </span>
            <span className="step-progress__name">{name}</span>
            {state === 'done' && <span className="sr-only"> (listo)</span>}
          </li>
        )
      })}
    </ol>
  )
}
