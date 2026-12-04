'use client'

import * as React from 'react'
import Link from 'next/link'
import { Clock, Sprout } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { Card, CardContent } from '@/components/ui/Card'
import type { ClassSummary, ProgressSummary } from '@/lib/progress/summary'
import { formatClassType, formatDate, formatTime } from '@/lib/utils'

type LoadState =
  | { status: 'loading' }
  | { status: 'error' }
  | { status: 'ready'; totalClasses: number; lastClass: ClassSummary | null }

/**
 * Atajo en /perfil: muestra la última clase asistida y enlaza a /perfil/progreso.
 * Nunca debe romper la página: ante cualquier error no renderiza nada.
 */
export function LastClassCard() {
  const [state, setState] = React.useState<LoadState>({ status: 'loading' })

  React.useEffect(() => {
    let cancelled = false
    async function load() {
      try {
        const response = await fetch('/api/user/progress')
        if (!response.ok) {
          if (!cancelled) setState({ status: 'error' })
          return
        }
        const data: ProgressSummary = await response.json()
        if (!cancelled) {
          setState({ status: 'ready', totalClasses: data.totalClasses, lastClass: data.lastClass })
        }
      } catch {
        if (!cancelled) setState({ status: 'error' })
      }
    }
    load()
    return () => {
      cancelled = true
    }
  }, [])

  if (state.status === 'error') return null

  if (state.status === 'loading') {
    return <div className="h-32 rounded-[26px] bg-linen motion-safe:animate-pulse" aria-hidden="true" />
  }

  if (!state.lastClass || state.totalClasses === 0) {
    return (
      <Card className="rounded-[26px] border-0 bg-linen">
        <CardContent className="flex flex-col sm:flex-row sm:items-center gap-4 py-5">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-sage-wash">
            <Sprout className="h-6 w-6 text-sage-deep" aria-hidden="true" />
          </div>
          <div className="flex-1">
            <p className="text-[22px] font-medium leading-tight tracking-[-0.01em] text-foreground">
              Tu práctica empieza con una clase
            </p>
            <p className="text-sm text-earthTone">
              Reserva tu primera clase y aquí verás tu progreso.
            </p>
          </div>
          <Button asChild>
            <Link href="/reservar">Reservar una clase</Link>
          </Button>
        </CardContent>
      </Card>
    )
  }

  const last = state.lastClass
  const type = last.classType && last.classType !== 'regular' ? formatClassType(last.classType) : ''

  return (
    <Card className="rounded-[26px] border-0 bg-linen">
      <CardContent className="space-y-3 py-5">
        <p className="text-[12.5px] font-semibold uppercase tracking-[0.2em] text-sage-deep">
          Tu última clase
        </p>
        <div>
          <p className="text-[22px] font-medium leading-tight tracking-[-0.01em] text-foreground">
            {last.disciplineName}
            {type && <span className="font-normal text-earthTone"> · {type}</span>}
          </p>
          <p className="text-sm text-earthTone">
            {formatDate(last.date)} · {formatTime(last.date)}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <span className="flex items-center gap-1.5 text-sm text-foreground mr-2">
            <Clock className="h-4 w-4 text-sage-deep" aria-hidden="true" />
            {last.minutes} min
          </span>
          <ul className="flex flex-wrap gap-2" aria-label="Foco trabajado">
            {last.focus.map((f) => (
              <li key={f}>
                <span className="inline-flex min-h-[32px] items-center rounded-full border border-[#E2D8C8] bg-cream px-3 text-[14px] font-medium text-foreground">{f}</span>
              </li>
            ))}
          </ul>
        </div>
        <Button asChild>
          <Link href="/perfil/progreso">Ver mi progreso</Link>
        </Button>
      </CardContent>
    </Card>
  )
}
