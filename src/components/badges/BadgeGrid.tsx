'use client'

import * as React from 'react'
import { BadgeArt } from '@/components/badges/BadgeArt'
import { badgeProgressText, formatBadgeDate, progressRatio } from '@/lib/progress/badges/display'
import type { BadgeState } from '@/lib/progress/badges/types'
import { cn } from '@/lib/utils'

interface BadgeTileProps {
  badge: BadgeState
  onSelect: (badge: BadgeState) => void
  size?: number
  /** Sobre el encabezado oscuro (recientes) o sobre crema. */
  tone?: 'light' | 'dark'
}

/** Una insignia tocable: medalla, título y fecha (ganada) o avance (bloqueada). */
export function BadgeTile({ badge, onSelect, size = 104, tone = 'light' }: BadgeTileProps) {
  const idSuffix = React.useId()
  const earned = badge.earnedAt !== null
  const dark = tone === 'dark'

  return (
    <button
      type="button"
      onClick={() => onSelect(badge)}
      aria-haspopup="dialog"
      className={cn(
        'group flex w-full flex-col items-center rounded-[18px] px-0.5 pb-2.5 pt-1.5 text-center sm:rounded-[22px] sm:px-1.5 sm:pb-3 sm:pt-2',
        'transition-colors duration-200 motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2',
        dark
          ? 'hover:bg-linen/[.07] focus-visible:ring-sand'
          : 'hover:bg-linen focus-visible:ring-sage-deep'
      )}
    >
      <BadgeArt
        badge={badge}
        size={size}
        tone={tone}
        progress={earned ? undefined : progressRatio(badge)}
        idSuffix={idSuffix}
        className={cn(
          'transition-transform duration-500 ease-[cubic-bezier(.16,1,.3,1)] motion-reduce:transition-none',
          size === 104 && 'max-sm:!h-[90px] max-sm:!w-[90px]',
          earned && 'group-hover:-translate-y-[3px] group-hover:scale-[1.04]'
        )}
      />
      <span
        className={cn(
          'mt-[5px] line-clamp-2 text-[13px] leading-[1.25] [text-wrap:balance] sm:text-sm',
          dark ? 'font-semibold text-linen' : earned ? 'font-semibold text-foreground' : 'font-medium text-earthTone'
        )}
      >
        {badge.title}
      </span>
      <span
        className={cn(
          'mt-[3px] text-[12.5px] leading-[1.3] sm:text-[13px]',
          dark ? 'text-[#D3B88E]' : earned ? 'text-sage-deep' : 'text-[#6F6052]'
        )}
      >
        {earned && badge.earnedAt ? formatBadgeDate(badge.earnedAt) : badgeProgressText(badge)}
      </span>
    </button>
  )
}

interface BadgeGridProps {
  badges: BadgeState[]
  onSelect: (badge: BadgeState) => void
  /** Columnas: "full" = 3 en móvil y tantas de 136 px como quepan; "row" = 3 / 6 (fila de recientes). */
  layout?: 'full' | 'row'
  size?: number
  label?: string
  tone?: 'light' | 'dark'
}

export function BadgeGrid({ badges, onSelect, layout = 'full', size, label, tone = 'light' }: BadgeGridProps) {
  return (
    <ul
      aria-label={label}
      className={cn(
        'grid',
        layout === 'full'
          ? 'grid-cols-3 gap-0.5 sm:grid-cols-[repeat(auto-fill,minmax(136px,1fr))] sm:gap-x-1 sm:gap-y-1.5'
          : 'grid-cols-3 gap-0.5 sm:grid-cols-6 sm:gap-1'
      )}
    >
      {badges.map((b) => (
        <li key={b.id}>
          <BadgeTile badge={b} onSelect={onSelect} size={size} tone={tone} />
        </li>
      ))}
    </ul>
  )
}
