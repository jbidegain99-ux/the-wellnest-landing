'use client'

import * as React from 'react'
import { createPortal } from 'react-dom'
import { CheckCircle2, X } from 'lucide-react'
import { BadgeArt } from '@/components/badges/BadgeArt'
import { useModalFocus } from '@/components/badges/useModalFocus'
import {
  badgeProgressText,
  formatBadgeDate,
  progressRatio,
  remainingText,
} from '@/lib/progress/badges/display'
import { CATEGORY_LABELS, type BadgeState } from '@/lib/progress/badges/types'
import { cn } from '@/lib/utils'

interface BadgeDetailProps {
  /** Insignia abierta; `null` = cerrado. */
  badge: BadgeState | null
  onClose: () => void
}

/**
 * Detalle de un logro: hoja inferior en móvil, modal centrado en escritorio.
 * Escape o tocar fuera lo cierran; el foco queda dentro y vuelve al botón que lo abrió.
 */
export function BadgeDetail({ badge, onClose }: BadgeDetailProps) {
  if (!badge) return null
  return createPortal(<DetailDialog badge={badge} onClose={onClose} />, document.body)
}

function DetailDialog({ badge, onClose }: { badge: BadgeState; onClose: () => void }) {
  const titleId = React.useId()
  const descId = React.useId()
  const artId = React.useId()
  const panelRef = React.useRef<HTMLDivElement>(null)
  const closeRef = React.useRef<HTMLButtonElement>(null)
  useModalFocus(panelRef, closeRef, onClose)

  const earned = badge.earnedAt !== null
  const ratio = progressRatio(badge)

  return (
    <div className="fixed inset-0 z-[60] flex items-end justify-center sm:items-center sm:p-6">
      <div
        aria-hidden="true"
        className="badge-backdrop-in absolute inset-0 bg-[rgba(8,9,7,.64)]"
        onClick={onClose}
      />
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={descId}
        className="badge-sheet-in relative w-full max-h-[92vh] overflow-y-auto rounded-t-[30px] bg-cream text-center text-foreground shadow-[0_40px_80px_-28px_rgba(0,0,0,.75)] sm:max-w-[440px] sm:rounded-[32px]"
      >
        <div className="absolute left-1/2 top-2.5 z-[3] h-[5px] w-[42px] -translate-x-1/2 rounded-full bg-[rgba(150,140,124,.55)] sm:hidden" aria-hidden="true" />
        <button
          ref={closeRef}
          type="button"
          onClick={onClose}
          className={cn(
            'absolute right-3 top-3 z-[3] flex h-11 w-11 items-center justify-center rounded-full transition-colors focus-visible:outline-none focus-visible:ring-2',
            earned
              ? 'text-linen hover:bg-linen/15 focus-visible:ring-sand'
              : 'text-foreground hover:bg-[rgba(120,110,96,.16)] focus-visible:ring-sage-deep'
          )}
        >
          <X className="h-5 w-5" aria-hidden="true" />
          <span className="sr-only">Cerrar</span>
        </button>

        {/* Vitrina: la medalla sobre un halo dorado (ganada) o un fondo de arena (por ganar) */}
        <div
          className={cn(
            'relative flex justify-center overflow-hidden px-6 pb-5 pt-[34px]',
            earned ? 'bg-ink-800' : 'bg-[#EFE8DC]'
          )}
        >
          {earned && (
            <div
              aria-hidden="true"
              className="pointer-events-none absolute left-1/2 top-[56%] h-[440px] w-[440px] -translate-x-1/2 -translate-y-1/2"
              style={{
                background:
                  'radial-gradient(circle, rgba(203,170,120,.46) 0%, rgba(196,167,125,.16) 36%, rgba(196,167,125,0) 66%)',
              }}
            />
          )}
          <BadgeArt
            badge={badge}
            size={214}
            progress={earned ? undefined : ratio}
            idSuffix={artId}
            className="badge-flip-in max-sm:!h-[190px] max-sm:!w-[190px]"
          />
        </div>

        <div className="px-6 pb-[34px] pt-6 sm:px-[30px] sm:pt-[26px]">
          <h2 id={titleId} className="text-[28px] font-normal leading-[1.15] tracking-[-0.015em] [text-wrap:balance]">
            {badge.title}
          </h2>
          <p className="mt-1.5 text-[14.5px] font-semibold text-sage-deep">{CATEGORY_LABELS[badge.category]}</p>
          <p id={descId} className="mx-auto mt-3.5 max-w-[19em] text-[16.5px] leading-normal text-earthTone [text-wrap:pretty]">
            {badge.description}
          </p>

          {earned && badge.earnedAt ? (
            <p className="mt-[22px] inline-flex items-center gap-2 rounded-full bg-sage-wash px-[18px] py-[9px] text-[15px] font-semibold text-[#3F4D35]">
              <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
              Ganado el {formatBadgeDate(badge.earnedAt)}
            </p>
          ) : (
            <div className="mx-auto mt-6 max-w-[300px] text-left">
              <div className="mb-2.5 flex items-baseline justify-between gap-3 text-[15px]">
                <strong className="font-semibold">{badgeProgressText(badge)}</strong>
                <span className="text-earthTone">{remainingText(badge)}</span>
              </div>
              <div
                className="h-2 overflow-hidden rounded-full bg-line"
                role="progressbar"
                aria-valuemin={0}
                aria-valuemax={badge.target}
                aria-valuenow={badge.current}
                aria-label="Avance"
              >
                <div
                  className="h-full rounded-full bg-sage-deep"
                  style={{ width: `${Math.max(ratio * 100, ratio > 0 ? 4 : 0)}%` }}
                />
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
