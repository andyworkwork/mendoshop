import Image from 'next/image'
import { CheckIcon } from '@/components/check-icon'
import { resolveAccentColor, resolveBackgroundColors, themeCssVars, type ThemeTemplate } from '@/lib/themes'
import type { ShopTheme } from '@/types/shop'

function surfaceColor(theme: ShopTheme): string {
  const bg = resolveBackgroundColors(theme)
  return { light: bg.light, solid: bg.solid, gradient: bg.gradientBottom, pattern: bg.patternBase }[
    theme.background
  ]
}

export function TemplateCard({
  template,
  selected,
  badge,
  disabled,
  onSelect,
}: {
  template: ThemeTemplate
  selected: boolean
  badge?: string
  disabled?: boolean
  onSelect: () => void
}) {
  const theme = template.defaults
  const vars = themeCssVars(theme) as Record<string, string>
  const isLogo = template.id === 'minimal'

  return (
    <button
      type="button"
      aria-pressed={selected}
      disabled={disabled}
      onClick={onSelect}
      className={`template-card ${selected ? 'is-selected' : ''}`}
    >
      <span className="block w-full p-2.5" style={{ backgroundColor: surfaceColor(theme) }} aria-hidden>
        <span className="relative block aspect-[5/2] w-full overflow-hidden rounded-lg bg-[#1a1a1a]">
          {template.bannerSrc && (
            <Image
              src={template.bannerSrc}
              alt=""
              fill
              sizes="(max-width: 640px) 45vw, 240px"
              className={isLogo ? 'object-contain p-2' : 'object-cover'}
            />
          )}
        </span>
        <span className="mt-2 grid grid-cols-2 gap-2">
          {[0, 1].map((i) => (
            <span
              key={i}
              className="block space-y-1.5 rounded-md p-2"
              style={{ backgroundColor: theme.productFrame }}
            >
              <span
                className="block h-1.5 w-4/5 rounded-full"
                style={{ backgroundColor: resolveAccentColor(theme) }}
              />
              <span
                className="block rounded px-1 py-1 text-center text-[10px] font-semibold leading-none"
                style={{ backgroundColor: theme.primary, color: vars['--shop-on-primary'] }}
              >
                Agregar
              </span>
            </span>
          ))}
        </span>
      </span>
      <span className="flex w-full flex-1 items-start justify-between gap-2 border-t border-zinc-700 p-3">
        <span className="min-w-0">
          <span className="block text-sm font-semibold text-zinc-100">{template.name}</span>
          <span className="block text-xs text-zinc-400">{template.description}</span>
          {badge && <span className="mt-1 block text-xs font-semibold text-brand">{badge}</span>}
        </span>
        {selected && (
          <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-brand text-[#1a1a1a]">
            <CheckIcon className="h-4 w-4" />
          </span>
        )}
      </span>
    </button>
  )
}
