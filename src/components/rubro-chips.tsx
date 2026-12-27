'use client'

import { useState } from 'react'
import { RUBRO_PRESET_OPTIONS } from '@/lib/store-templates'

const PRESETS = RUBRO_PRESET_OPTIONS

/** Rubro con un toque; "Otro" habilita el texto libre. */
export function RubroChips({
  value,
  onChange,
  fieldId,
}: {
  value: string
  onChange: (value: string) => void
  fieldId: string
}) {
  const [other, setOther] = useState(() => Boolean(value) && !PRESETS.includes(value))

  return (
    <fieldset className="space-y-3">
      <legend className="text-sm font-medium text-zinc-200">
        ¿Qué vendés? <span className="font-normal text-zinc-500">(opcional)</span>
      </legend>
      <div className="flex flex-wrap gap-2">
        {PRESETS.map((option) => {
          const selected = !other && value === option
          return (
            <button
              key={option}
              type="button"
              aria-pressed={selected}
              className={`choice-chip ${selected ? 'is-selected' : ''}`}
              onClick={() => {
                setOther(false)
                onChange(selected ? '' : option)
              }}
            >
              {option}
            </button>
          )
        })}
        <button
          type="button"
          aria-pressed={other}
          className={`choice-chip ${other ? 'is-selected' : ''}`}
          onClick={() => {
            setOther(!other)
            onChange('')
          }}
        >
          Otro
        </button>
      </div>
      {other && (
        <label className="block space-y-1.5" htmlFor={fieldId}>
          <span className="text-sm text-zinc-400">Escribí tu rubro</span>
          <input
            id={fieldId}
            className="input"
            autoFocus
            maxLength={60}
            value={value}
            onChange={(e) => onChange(e.target.value)}
            placeholder="Ej. Panadería"
            autoComplete="off"
          />
        </label>
      )}
    </fieldset>
  )
}
