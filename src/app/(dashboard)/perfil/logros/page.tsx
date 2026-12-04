'use client'

import * as React from 'react'
import Link from 'next/link'
import { ArrowRight, Loader2 } from 'lucide-react'
import { AccountBody, AccountHeader } from '@/components/dashboard/AccountHeader'
import { BadgeArt } from '@/components/badges/BadgeArt'
import { BadgeDetail } from '@/components/badges/BadgeDetail'
import { BadgeGrid } from '@/components/badges/BadgeGrid'
import { BADGE_DISCIPLINES } from '@/lib/progress/badges/catalog'
import { nextBadges, recentBadges } from '@/lib/progress/badges/evaluate'
import {
  badgeProgressText,
  challengeStatusText,
  formatBadgeDate,
  progressRatio,
  remainingText,
  sectionBadges,
} from '@/lib/progress/badges/display'
import {
  CATEGORY_LABELS,
  CATEGORY_ORDER,
  type BadgeCategory,
  type BadgeState,
  type BadgesResponse,
  type CurrentChallenge,
} from '@/lib/progress/badges/types'
import { plural } from '@/lib/progress/display'
import { cn } from '@/lib/utils'

const RECENT_COUNT = 6
const EMPTY_INTRO = 'Cada clase suma. Tu primera insignia está a una clase de distancia.'

/** Qué mide cada vitrina, en una línea. */
const CATEGORY_HINTS: Record<BadgeCategory, string> = {
  clases: 'Todas las clases a las que has asistido.',
  disciplinas: 'Tus clases en cada disciplina.',
  constancia: 'Semanas seguidas con al menos una clase. Cada racha que completas queda en tus logros.',
  semanas: 'Semanas en las que sumaste 150 minutos activos.',
  reto: 'Una meta personal cada mes, a tu ritmo. Aquí quedan los que cumpliste.',
  exploradora: 'Disciplinas distintas que has probado.',
  calma: 'Minutos de calma acumulados en tus clases.',
  momentos: 'Horarios, días y fechas especiales.',
}

type LoadState = { status: 'loading' } | { status: 'error' } | { status: 'ready'; data: BadgesResponse }

export default function LogrosPage() {
  const [state, setState] = React.useState<LoadState>({ status: 'loading' })
  const [selected, setSelected] = React.useState<BadgeState | null>(null)

  const fetchBadges = React.useCallback(async () => {
    setState({ status: 'loading' })
    try {
      const response = await fetch('/api/user/badges')
      if (!response.ok) {
        setState({ status: 'error' })
        return
      }
      const data: BadgesResponse = await response.json()
      setState({ status: 'ready', data })
    } catch (error) {
      console.error('Error fetching badges:', error)
      setState({ status: 'error' })
    }
  }, [])

  React.useEffect(() => {
    fetchBadges()
  }, [fetchBadges])

  if (state.status === 'loading') {
    return (
      <>
        <AccountHeader title="Mis logros" />
        <div className="flex items-center justify-center py-20" role="status">
          <Loader2 className="h-8 w-8 animate-spin text-sage-deep" aria-hidden="true" />
          <span className="sr-only">Cargando tus logros…</span>
        </div>
      </>
    )
  }

  if (state.status === 'error') {
    return (
      <>
        <AccountHeader title="Mis logros" />
        <AccountBody>
          <div className="rounded-[22px] border border-line bg-white px-6 py-12 text-center">
            <p className="mb-4 text-earthTone">No pudimos cargar tus logros. Revisa tu conexión e intenta de nuevo.</p>
            <button
              onClick={fetchBadges}
              className="sol-btn sol-btn-sm sol-btn-line focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sage-deep focus-visible:ring-offset-2"
            >
              Reintentar
            </button>
          </div>
        </AccountBody>
      </>
    )
  }

  const { badges, challenge, earnedCount } = state.data
  const recent = recentBadges(badges, RECENT_COUNT)
  const closest = earnedCount > 0 ? nextBadges(badges, 1)[0] : undefined

  return (
    <>
      <header className="relative z-[2] overflow-x-clip bg-ink text-linen">
        <div className="sol-wrap grid items-center gap-[30px] pb-[38px] pt-[30px] md:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] md:gap-x-[clamp(32px,5vw,88px)] md:gap-y-9 md:pb-[clamp(40px,4.6vw,68px)] md:pt-[clamp(40px,5vw,76px)]">
          <div>
            <h1 className="text-[clamp(40px,4.7vw,70px)] font-light leading-[1.06] tracking-[-0.022em]">Mis logros</h1>
            <p className="mt-[18px] max-w-[22em] text-[clamp(17px,1.35vw,19.5px)] leading-[1.55] text-mist [text-wrap:pretty]">
              {earnedCount > 0 ? `${plural(earnedCount, 'logro ganado', 'logros ganados')}, clase a clase.` : EMPTY_INTRO}
            </p>
            {closest && (
              <p className="mt-3.5 max-w-[24em] text-[15.5px] leading-[1.55] text-mist-dark">
                Lo más cercano:{' '}
                <button
                  type="button"
                  onClick={() => setSelected(closest)}
                  aria-haspopup="dialog"
                  className="inline font-semibold text-linen underline decoration-linen/45 underline-offset-[5px] hover:decoration-linen focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sand"
                >
                  {closest.title}
                </button>
                . {remainingText(closest)}.
              </p>
            )}
          </div>
          <ChallengeHero challenge={challenge} onSelect={setSelected} />
        </div>

        {earnedCount === 0 ? (
          <div className="sol-wrap flex flex-wrap items-center justify-between gap-x-10 gap-y-[18px] border-t border-linen/[.14] pb-[clamp(36px,4vw,52px)] pt-7">
            <p className="max-w-[34em] text-mist">
              Tus insignias se encienden solas cuando asistes a clase. Toca cualquiera para ver qué la desbloquea.
            </p>
            <Link
              href="/reservar"
              className="sol-btn sol-btn-md sol-btn-sage max-sm:w-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sand focus-visible:ring-offset-2 focus-visible:ring-offset-ink"
            >
              Reservar una clase
              <ArrowRight className="h-[18px] w-[18px]" aria-hidden="true" />
            </Link>
          </div>
        ) : (
          recent.length > 0 && (
            <section
              aria-labelledby="logros-recientes"
              className="sol-wrap border-t border-linen/[.14] pb-[clamp(34px,4vw,52px)] pt-[26px]"
            >
              <h2 id="logros-recientes" className="mb-2.5 text-[17px] font-semibold">
                Recientes
              </h2>
              <BadgeGrid badges={recent} onSelect={setSelected} layout="row" tone="dark" label="Logros recientes" />
            </section>
          )
        )}
      </header>

      <section aria-label="Todos los logros" className="bg-cream">
        <AccountBody className="pt-[clamp(44px,5vw,76px)]">
          {CATEGORY_ORDER.map((category) => (
            <CategorySection key={category} category={category} badges={badges} onSelect={setSelected} />
          ))}
        </AccountBody>
      </section>

      <BadgeDetail badge={selected} onClose={() => setSelected(null)} />
    </>
  )
}

function ChallengeHero({
  challenge,
  onSelect,
}: {
  challenge: CurrentChallenge
  onSelect: (badge: BadgeState) => void
}) {
  const idSuffix = React.useId()
  const earned = challenge.earnedAt !== null
  const ratio = progressRatio(challenge)

  return (
    <section
      aria-labelledby="reto-del-mes"
      className="relative flex flex-col items-center gap-5 text-center md:flex-row md:gap-[clamp(22px,3vw,46px)] md:text-left"
    >
      <button
        type="button"
        onClick={() => onSelect(challenge)}
        aria-haspopup="dialog"
        aria-label="Ver el detalle del reto"
        className="relative shrink-0 rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sand focus-visible:ring-offset-4 focus-visible:ring-offset-ink"
      >
        <span
          aria-hidden="true"
          className="pointer-events-none absolute left-1/2 top-1/2 h-[250%] w-[250%] -translate-x-1/2 -translate-y-1/2"
          style={{
            background:
              'radial-gradient(circle, rgba(203,170,120,.34) 0%, rgba(196,167,125,.1) 38%, rgba(196,167,125,0) 64%)',
          }}
        />
        <BadgeArt
          badge={challenge}
          size={224}
          tone="dark"
          progress={earned ? undefined : ratio}
          idSuffix={idSuffix}
          animate
          className="!h-[188px] !w-[188px] md:!h-[clamp(170px,16.4vw,224px)] md:!w-[clamp(170px,16.4vw,224px)]"
        />
      </button>

      <div className="relative w-full min-w-0 md:max-w-[440px] md:flex-1">
        <p className="text-sm font-semibold text-sand">Reto del mes</p>
        <h2 id="reto-del-mes" className="mt-1 text-[clamp(26px,2.4vw,34px)] font-normal leading-[1.12] tracking-[-0.015em]">
          {challenge.title}
        </h2>
        <p className="mt-2 text-mist">
          {earned
            ? `Tu meta era ${plural(challenge.target, 'clase', 'clases')} y la cumpliste.`
            : `Tu meta personal: ${plural(challenge.target, 'clase', 'clases')} este mes.`}
        </p>

        <div
          className="mt-[22px] h-2 overflow-hidden rounded-full bg-linen/[.16]"
          role="progressbar"
          aria-valuemin={0}
          aria-valuemax={challenge.target}
          aria-valuenow={challenge.current}
          aria-label="Avance del reto"
        >
          <div
            className="h-full rounded-full"
            style={{
              width: `${Math.max(ratio * 100, ratio > 0 ? 4 : 0)}%`,
              background: 'linear-gradient(90deg, #C4A77D 0%, #F0DDBB 100%)',
            }}
          />
        </div>
        <p className="mt-3.5 text-base font-semibold text-linen">{challengeStatusText(challenge)}</p>
        <p className="mt-1.5 text-sm text-mist-muted">La meta se ajusta a tu ritmo de los últimos tres meses.</p>
      </div>
    </section>
  )
}

function CategorySection({
  category,
  badges,
  onSelect,
}: {
  category: BadgeCategory
  badges: BadgeState[]
  onSelect: (badge: BadgeState) => void
}) {
  const list = sectionBadges(badges, category)
  const earned = list.filter((b) => b.earnedAt !== null).length
  const headingId = `logros-${category}`
  // "Clases" no tiene final y "Reto" solo muestra los cumplidos: ahí se cuenta lo ganado.
  const count =
    earned === 0
      ? 'Por descubrir'
      : category === 'clases'
        ? plural(earned, 'ganado', 'ganados')
        : category === 'reto'
          ? plural(earned, 'cumplido', 'cumplidos')
          : `${earned} de ${list.length}`

  return (
    <section
      aria-labelledby={headingId}
      className="grid gap-x-[clamp(28px,4.4vw,72px)] gap-y-4 border-t border-line py-[clamp(26px,3.2vw,42px)] first:border-t-0 first:pt-0 md:grid-cols-[minmax(0,270px)_minmax(0,1fr)]"
    >
      <div>
        <div className="flex items-baseline justify-between gap-3 md:block">
          <h2 id={headingId} className="text-[clamp(24px,2.2vw,30px)] font-normal leading-[1.15] tracking-[-0.015em]">
            {CATEGORY_LABELS[category]}
          </h2>
          <p className="shrink-0 text-[15px] font-semibold text-sage-deep md:mt-1.5">{count}</p>
        </div>
        <p className="mt-1.5 text-[15px] leading-normal text-earthTone">{CATEGORY_HINTS[category]}</p>
      </div>
      <div className="min-w-0">
        {category === 'disciplinas' ? (
          <DisciplineLadder badges={badges} onSelect={onSelect} />
        ) : list.length > 0 ? (
          <BadgeGrid badges={list} onSelect={onSelect} label={CATEGORY_LABELS[category]} />
        ) : (
          <p className="py-1.5 text-earthTone">
            Cuando cumplas tu primer reto del mes, su emblema quedará guardado aquí.
          </p>
        )}
      </div>
    </section>
  )
}

/** Disciplinas: una escalera de cinco medallas por disciplina, en el orden del catálogo. */
function DisciplineLadder({ badges, onSelect }: { badges: BadgeState[]; onSelect: (badge: BadgeState) => void }) {
  const rows = BADGE_DISCIPLINES.map((d) => ({
    ...d,
    items: badges
      .filter((b) => b.category === 'disciplinas' && b.discipline === d.slug)
      .sort((a, b) => a.target - b.target),
  })).filter((r) => r.items.length > 0)

  return (
    <div className="flex flex-col">
      {rows.map((row) => {
        const classes = Math.max(0, ...row.items.map((b) => b.current))
        return (
          <div
            key={row.slug}
            className="grid gap-0.5 border-t border-[#EFE7DA] pb-1.5 pt-3 first:border-t-0 md:grid-cols-[minmax(0,170px)_minmax(0,1fr)] md:items-center md:gap-x-[18px] md:py-2"
          >
            <div className="flex items-baseline justify-between gap-3 md:block">
              <strong className="block text-[17px] font-semibold leading-tight">{row.name}</strong>
              <span className="block text-sm text-earthTone md:mt-0.5">
                {classes > 0 ? plural(classes, 'clase', 'clases') : 'Por descubrir'}
              </span>
            </div>
            <ul
              aria-label={`Logros de ${row.name}`}
              className="relative grid grid-cols-5 gap-0.5 before:absolute before:left-[10%] before:right-[10%] before:top-[39px] before:h-px before:bg-[#E5DBCB] md:before:top-[46px]"
            >
              {row.items.map((b) => (
                <li key={b.id} className="relative">
                  <LadderMedal badge={b} onSelect={onSelect} />
                </li>
              ))}
            </ul>
          </div>
        )
      })}
    </div>
  )
}

function LadderMedal({ badge, onSelect }: { badge: BadgeState; onSelect: (badge: BadgeState) => void }) {
  const idSuffix = React.useId()
  const earned = badge.earnedAt !== null
  const caption = earned && badge.earnedAt ? formatBadgeDate(badge.earnedAt, false) : `${badge.current} de ${badge.target}`
  const label = earned && badge.earnedAt
    ? `${badge.title}, ganado el ${formatBadgeDate(badge.earnedAt)}`
    : `${badge.title}, ${badgeProgressText(badge)}`

  return (
    <button
      type="button"
      onClick={() => onSelect(badge)}
      aria-haspopup="dialog"
      aria-label={label}
      className="group flex min-h-[96px] w-full flex-col items-center rounded-[18px] py-1.5 transition-colors duration-200 hover:bg-linen focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sage-deep motion-reduce:transition-none md:min-h-[112px] md:px-0.5 md:pb-2"
    >
      <BadgeArt
        badge={badge}
        size={80}
        progress={earned ? undefined : progressRatio(badge)}
        idSuffix={idSuffix}
        className={cn(
          'max-md:!h-[66px] max-md:!w-[66px] transition-transform duration-500 ease-[cubic-bezier(.16,1,.3,1)] motion-reduce:transition-none',
          earned && 'group-hover:-translate-y-0.5 group-hover:scale-[1.04]'
        )}
      />
      <span
        aria-hidden="true"
        className={cn('mt-0.5 text-[12.5px] leading-[1.2] md:text-[13px]', earned ? 'text-sage-deep' : 'text-[#6F6052]')}
      >
        {caption}
      </span>
    </button>
  )
}
