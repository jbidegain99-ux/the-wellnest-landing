'use client'

import * as React from 'react'
import { createPortal } from 'react-dom'
import { usePathname, useRouter } from 'next/navigation'
import { BadgeArt } from '@/components/badges/BadgeArt'
import { useModalFocus } from '@/components/badges/useModalFocus'
import { useProgressGlance } from '@/components/progress/ProgressGlanceProvider'
import { Button } from '@/components/ui/Button'
import { hidesSiteChrome } from '@/lib/events/routes'
import type { GlanceBadge } from '@/lib/progress/glance'
import { glanceBadgeState } from '@/lib/progress/glanceText'

/** Espera breve para que la página se pinte antes de celebrar. */
const OPEN_DELAY_MS = 700
/** Si hay otro diálogo abierto, se vuelve a mirar cada tanto (sin apilar diálogos). */
const RETRY_MS = 1500
/** Diálogos propios (aria-modal) y los de Radix (role="dialog", sin aria-modal). */
const OPEN_DIALOG_SELECTOR = '[aria-modal="true"], [role="dialog"], [role="alertdialog"]'

/**
 * Celebración de un logro nuevo. Se monta una vez (en Providers) y aparece
 * cuando hay logros ganados que este dispositivo no ha visto: muestra el más
 * reciente y "+N logros más". Cerrar o ir a Mis logros los marca como vistos.
 * No aparece en el admin ni en las páginas de evento, ni encima de otro diálogo:
 * espera a que se cierre.
 */
export function NewBadgeCelebration() {
  const { glance, unseen, markSeen } = useProgressGlance()
  const pathname = usePathname()
  const router = useRouter()
  // Lo que se muestra queda fijo mientras el diálogo está abierto.
  const [shown, setShown] = React.useState<{ badge: GlanceBadge; ids: string[] } | null>(null)

  const blockedRoute = hidesSiteChrome(pathname)

  React.useEffect(() => {
    if (shown || blockedRoute || !glance || unseen.length === 0) return
    const badge = glance.recentBadges.find((b) => b.id === unseen[0])
    if (!badge) return
    const ids = unseen
    let timer = window.setTimeout(function tryOpen() {
      if (document.querySelector(OPEN_DIALOG_SELECTOR)) {
        timer = window.setTimeout(tryOpen, RETRY_MS)
        return
      }
      setShown({ badge, ids })
    }, OPEN_DELAY_MS)
    return () => window.clearTimeout(timer)
  }, [shown, blockedRoute, glance, unseen])

  const close = React.useCallback(() => {
    if (!shown) return
    markSeen(shown.ids)
    setShown(null)
  }, [shown, markSeen])

  const goToBadges = React.useCallback(() => {
    if (!shown) return
    markSeen(shown.ids)
    setShown(null)
    router.push('/perfil/logros')
  }, [shown, markSeen, router])

  if (!shown || blockedRoute) return null
  return createPortal(
    <CelebrationDialog badge={shown.badge} extra={shown.ids.length - 1} onClose={close} onGoToBadges={goToBadges} />,
    document.body
  )
}

interface CelebrationDialogProps {
  badge: GlanceBadge
  /** Otros logros sin ver además del que se muestra. */
  extra: number
  onClose: () => void
  onGoToBadges: () => void
}

/** Destello de cuatro puntas (sin arcos). */
function Sparkle({ style, size, delay }: { style: React.CSSProperties; size: number; delay: string }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      aria-hidden="true"
      className="celebrate-twinkle absolute"
      style={{ ...style, animationDelay: delay }}
    >
      <path d="M12 0 L14.2 9.8 L24 12 L14.2 14.2 L12 24 L9.8 14.2 L0 12 L9.8 9.8 Z" fill="#E3C594" />
    </svg>
  )
}

function CelebrationDialog({ badge, extra, onClose, onGoToBadges }: CelebrationDialogProps) {
  const titleId = React.useId()
  const nameId = React.useId()
  const descId = React.useId()
  const artId = React.useId()
  const panelRef = React.useRef<HTMLDivElement>(null)
  // El foco inicial va al panel (no a un botón): Enter no navega por accidente
  // y no aparece un anillo de foco al abrir; Tab entra a los botones.
  useModalFocus(panelRef, panelRef, onClose)

  const state = React.useMemo(() => glanceBadgeState(badge), [badge])

  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center p-4">
      <div aria-hidden="true" className="badge-backdrop-in absolute inset-0 bg-[rgba(8,9,7,.64)]" onClick={onClose} />
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={`${titleId} ${nameId}`}
        aria-describedby={descId}
        tabIndex={-1}
        className="celebrate-pop relative max-h-[92vh] w-full max-w-[410px] overflow-y-auto rounded-[30px] bg-cream text-center text-foreground shadow-[0_40px_80px_-28px_rgba(0,0,0,.75)] outline-none focus-visible:outline-none sm:rounded-[32px]"
      >
        {/* Vitrina: la medalla entra con escala sobre un halo dorado */}
        <div className="relative flex justify-center overflow-hidden bg-ink-800 px-6 pb-5 pt-10">
          <div
            aria-hidden="true"
            className="celebrate-halo pointer-events-none absolute left-1/2 top-[56%] h-[440px] w-[440px] -translate-x-1/2 -translate-y-1/2"
            style={{
              background:
                'radial-gradient(circle, rgba(203,170,120,.46) 0%, rgba(196,167,125,.16) 36%, rgba(196,167,125,0) 66%)',
            }}
          />
          <Sparkle style={{ left: 'calc(50% - 124px)', top: 78 }} size={18} delay="0.55s" />
          <Sparkle style={{ left: 'calc(50% + 96px)', top: 46 }} size={13} delay="0.75s" />
          <Sparkle style={{ left: 'calc(50% + 108px)', top: 176 }} size={16} delay="0.95s" />
          <div className="relative h-[190px] w-[190px] sm:h-[214px] sm:w-[214px]">
            <BadgeArt badge={state} size={214} animate idSuffix={artId} className="relative max-sm:!h-[190px] max-sm:!w-[190px]" />
            {/* El brillo cruza solo el disco de la medalla */}
            <span aria-hidden="true" className="pointer-events-none absolute inset-[6%] overflow-hidden rounded-full">
              <span
                className="celebrate-shine absolute inset-y-[-20%] left-0 w-1/3"
                style={{
                  background: 'linear-gradient(90deg, rgba(255,255,255,0) 0%, rgba(255,255,255,0.7) 50%, rgba(255,255,255,0) 100%)',
                  mixBlendMode: 'soft-light',
                }}
              />
            </span>
          </div>
        </div>

        <div className="px-6 pb-[34px] pt-6 sm:px-[30px] sm:pt-[26px]">
          <h2 id={titleId} className="text-[28px] font-normal leading-[1.15] tracking-[-0.015em]">
            ¡Nuevo logro!
          </h2>
          <p id={nameId} className="mt-1.5 text-lg font-semibold text-foreground">
            {badge.title}
          </p>
          <p id={descId} className="mx-auto mt-2 max-w-[19em] text-[16.5px] leading-normal text-earthTone [text-wrap:pretty]">
            {badge.description}
          </p>
          {extra > 0 && (
            <p className="mt-[18px] inline-flex rounded-full bg-[#F0E9DD] px-3.5 py-1.5 text-[14.5px] font-semibold">
              +{extra} {extra === 1 ? 'logro más' : 'logros más'}
            </p>
          )}

          <div className="mt-[26px] flex flex-col gap-2">
            <Button type="button" onClick={onGoToBadges} size="lg" className="w-full">
              Ver mis logros
            </Button>
            <Button type="button" variant="ghost" onClick={onClose} className="h-[52px] w-full hover:bg-[#F0E9DD]">
              Cerrar
            </Button>
          </div>
        </div>
      </div>
    </div>
  )
}
