'use client'

import * as React from 'react'
import Link from 'next/link'
import { Activity, ArrowRight, Clock, Leaf, Loader2, Sprout, Wind } from 'lucide-react'
import { AccountBody } from '@/components/dashboard/AccountHeader'
import { ProgressRing } from '@/components/progress/ProgressRing'
import { MixRadar } from '@/components/progress/MixRadar'
import { MonthBars } from '@/components/progress/MonthBars'
import { useShowCalories } from '@/components/progress/useShowCalories'
import { BadgeArt } from '@/components/badges/BadgeArt'
import { nextBadges, recentBadges } from '@/lib/progress/badges/evaluate'
import {
  badgeProgressText,
  challengeStatusText,
  formatBadgeDate,
  progressRatio,
} from '@/lib/progress/badges/display'
import type { BadgeState, BadgesResponse } from '@/lib/progress/badges/types'
import { AXIS_LABELS } from '@/lib/progress/profiles'
import {
  WEEKLY_TARGET_MINUTES,
  type ClassSummary,
  type ProgressSummary,
} from '@/lib/progress/summary'
import {
  CALM_CLASS_KCAL_TEXT,
  caloriesPrefDescription,
  kcalRangeText,
  monthDeltaText,
  monthFullName,
  plural,
  topAxes,
} from '@/lib/progress/display'
import { cn, formatClassType, formatDate, formatTime } from '@/lib/utils'

const FOOTER_TEXT =
  'Estimaciones según el tipo y la duración de cada clase. No reemplazan una evaluación profesional.'

type LoadState =
  | { status: 'loading' }
  | { status: 'error' }
  | { status: 'ready'; data: ProgressSummary }

type BadgesLoad = { status: 'loading' } | { status: 'error' } | { status: 'ready'; data: BadgesResponse }

export default function ProgresoPage() {
  const [state, setState] = React.useState<LoadState>({ status: 'loading' })
  const [showCalories, setShowCalories] = useShowCalories()
  const [badgesState, setBadgesState] = React.useState<BadgesLoad>({ status: 'loading' })

  const fetchProgress = React.useCallback(async () => {
    setState({ status: 'loading' })
    try {
      const response = await fetch('/api/user/progress')
      if (!response.ok) {
        // Un error del servidor NO significa "sin clases": se muestra como error.
        setState({ status: 'error' })
        return
      }
      const data: ProgressSummary = await response.json()
      setState({ status: 'ready', data })
    } catch (error) {
      console.error('Error fetching progress:', error)
      setState({ status: 'error' })
    }
  }, [])

  // Los logros se piden en paralelo; si fallan, solo su tarjeta muestra el error.
  const fetchBadges = React.useCallback(async () => {
    setBadgesState({ status: 'loading' })
    try {
      const response = await fetch('/api/user/badges')
      if (!response.ok) {
        setBadgesState({ status: 'error' })
        return
      }
      const data: BadgesResponse = await response.json()
      setBadgesState({ status: 'ready', data })
    } catch (error) {
      console.error('Error fetching badges:', error)
      setBadgesState({ status: 'error' })
    }
  }, [])

  React.useEffect(() => {
    fetchProgress()
    fetchBadges()
  }, [fetchProgress, fetchBadges])

  const ready = state.status === 'ready' && state.data.totalClasses > 0 ? state.data : null

  return (
    <>
      <header className="relative z-[2] bg-ink text-linen">
        <div className="sol-wrap pb-9 pt-[30px] md:pb-[clamp(40px,4.6vw,64px)] md:pt-[clamp(36px,4.6vw,68px)]">
          <h1 className="text-[clamp(40px,4.7vw,70px)] font-light leading-[1.06] tracking-[-0.022em]">Mi progreso</h1>
          <p className="mt-4 text-[clamp(17px,1.35vw,19.5px)] leading-[1.55] text-mist">
            Lo que vas construyendo, clase a clase.
          </p>
          {ready && (
            <div className="mt-[clamp(30px,3.6vw,50px)] grid border-t border-linen/[.14] md:grid-cols-[minmax(0,7fr)_minmax(0,5fr)]">
              <WeekCard week={ready.week} />
              <StreakCard streak={ready.streak} />
            </div>
          )}
        </div>
      </header>

      <section aria-label="Detalle de tu progreso" className="bg-cream">
        <AccountBody className="pt-[clamp(40px,5vw,72px)]">
          {state.status === 'loading' ? (
            <div className="flex items-center justify-center py-16" role="status">
              <Loader2 className="h-8 w-8 animate-spin text-sage-deep" aria-hidden="true" />
              <span className="sr-only">Cargando tu progreso…</span>
            </div>
          ) : state.status === 'error' ? (
            <div className="rounded-[22px] border border-line bg-white px-6 py-12 text-center">
              <p className="mb-4 text-earthTone">
                No pudimos cargar tu progreso. Revisa tu conexión e intenta de nuevo.
              </p>
              <button
                onClick={fetchProgress}
                className="sol-btn sol-btn-sm sol-btn-line focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sage-deep focus-visible:ring-offset-2"
              >
                Reintentar
              </button>
            </div>
          ) : state.data.totalClasses === 0 ? (
            <EmptyState />
          ) : (
            <ProgressContent
              data={state.data}
              badges={badgesState}
              onRetryBadges={fetchBadges}
              showCalories={showCalories}
              onShowCaloriesChange={setShowCalories}
            />
          )}
        </AccountBody>
      </section>
    </>
  )
}

function EmptyState() {
  return (
    <div className="rounded-[30px] bg-linen px-6 py-12 text-center">
      <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-sage-wash">
        <Sprout className="h-7 w-7 text-sage-deep" aria-hidden="true" />
      </div>
      <p className="text-[clamp(24px,2.2vw,30px)] font-normal leading-[1.15] tracking-[-0.015em]">
        Todavía no tienes clases registradas
      </p>
      <p className="mx-auto mt-2 max-w-sm text-earthTone">
        Cuando asistas a tu primera clase, aquí verás tu semana, tu racha y en qué invertiste tu
        práctica.
      </p>
      <Link
        href="/reservar"
        className="sol-btn sol-btn-md sol-btn-sage mt-6 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sage-deep focus-visible:ring-offset-2"
      >
        Reservar una clase
        <ArrowRight className="h-[18px] w-[18px]" aria-hidden="true" />
      </Link>
    </div>
  )
}

interface ProgressContentProps {
  data: ProgressSummary
  badges: BadgesLoad
  onRetryBadges: () => void
  showCalories: boolean
  onShowCaloriesChange: (value: boolean) => void
}

function ProgressContent({ data, badges, onRetryBadges, showCalories, onShowCaloriesChange }: ProgressContentProps) {
  return (
    <>
      {/* 1. Tu última clase (semana y racha van en el encabezado) */}
      {data.lastClass && (
        <LastClassCard
          lastClass={data.lastClass}
          showCalories={showCalories}
          onShowCaloriesChange={onShowCaloriesChange}
        />
      )}

      {/* 2. Mezcla y flexibilidad/calma */}
      <div className={cn('grid gap-x-[clamp(32px,5vw,88px)] gap-y-11 md:grid-cols-2', data.lastClass && 'mt-[clamp(40px,5vw,72px)]')}>
        <MixCard mix={data.mix30d} />
        <FlexCalmCard month={data.month} />
      </div>

      {/* 3. Logros */}
      <LogrosCard state={badges} onRetry={onRetryBadges} />

      {/* 4. Mes a mes */}
      <Section id="p-meses" title="Mes a mes" description="Clases y minutos de los últimos 6 meses." className="mt-[clamp(40px,5vw,72px)]">
        <MonthBars months={data.months} />
      </Section>

      {/* 5. Preferencias: calorías y resumen por correo */}
      <Section id="p-prefs" title="Preferencias">
        <div>
          <CaloriesToggle checked={showCalories} onChange={onShowCaloriesChange} lastClass={data.lastClass} />
          <ProgressEmailToggle />
          {/* 6. Pie */}
          <p className="mt-[22px] text-sm leading-normal text-[#6F6052]">{FOOTER_TEXT}</p>
        </div>
      </Section>
    </>
  )
}

/** Sección con el título a la izquierda (270 px) y el contenido a la derecha. */
function Section({
  id,
  title,
  description,
  className,
  children,
}: {
  id: string
  title: string
  description?: string
  className?: string
  children: React.ReactNode
}) {
  return (
    <section
      aria-labelledby={id}
      className={cn(
        'grid gap-x-[clamp(28px,4.4vw,72px)] gap-y-5 border-t border-line py-[clamp(26px,3.2vw,42px)] md:grid-cols-[minmax(0,270px)_minmax(0,1fr)]',
        className
      )}
    >
      <div>
        <h2 id={id} className="text-[clamp(24px,2.2vw,30px)] font-normal leading-[1.15] tracking-[-0.015em]">
          {title}
        </h2>
        {description && <p className="mt-1.5 text-[15px] leading-normal text-earthTone">{description}</p>}
      </div>
      <div className="min-w-0">{children}</div>
    </section>
  )
}

function H2({ id, children }: { id: string; children: React.ReactNode }) {
  return (
    <h2 id={id} className="text-[clamp(24px,2.2vw,30px)] font-normal leading-[1.15] tracking-[-0.015em]">
      {children}
    </h2>
  )
}

interface LastClassCardProps {
  lastClass: ClassSummary
  showCalories: boolean
  onShowCaloriesChange: (value: boolean) => void
}

function LastClassCard({ lastClass, showCalories, onShowCaloriesChange }: LastClassCardProps) {
  const type = lastClass.classType && lastClass.classType !== 'regular' ? formatClassType(lastClass.classType) : ''
  const kcal = lastClass.kcal

  return (
    <section
      aria-labelledby="p-ultima"
      className="grid items-center gap-x-[clamp(28px,4.4vw,72px)] gap-y-4 rounded-[26px] bg-linen px-[clamp(22px,3.4vw,46px)] py-[clamp(24px,3vw,40px)] md:grid-cols-[minmax(0,270px)_minmax(0,1fr)] md:rounded-[30px]"
    >
      <div>
        <H2 id="p-ultima">Tu última clase</H2>
        <p className="mt-2 text-[15px] leading-normal text-earthTone">
          {formatDate(lastClass.date)} · {formatTime(lastClass.date)}
        </p>
      </div>
      <div>
        <p className="text-[clamp(28px,2.9vw,42px)] font-light leading-[1.1] tracking-[-0.02em]">
          {lastClass.disciplineName}
          {type && <span className="text-earthTone"> · {type}</span>}
        </p>
        <ul className="mt-4 flex flex-wrap gap-2" aria-label="Duración, intensidad y foco trabajado">
          <li className={CHIP}>
            <Clock className="h-4 w-4 text-sage-deep" aria-hidden="true" />
            {lastClass.minutes} min
          </li>
          <li className={CHIP}>
            <Leaf className="h-4 w-4 text-sage-deep" aria-hidden="true" />
            Intensidad: {lastClass.intensity}
          </li>
          {lastClass.focus.map((f) => (
            <li key={f} className={CHIP}>
              {f}
            </li>
          ))}
        </ul>

        {/* Calorías: ocultas hasta que ella las pide, y se piden aquí mismo, donde aparecen. */}
        <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1">
          {showCalories && (
            <p id="p-ultima-kcal" className="flex items-center gap-1.5 text-[15px] text-earthTone">
              {kcal ? (
                <>
                  <Activity className="h-4 w-4 text-sage-deep" aria-hidden="true" />
                  <span>
                    <span className="font-semibold text-foreground">{kcalRangeText(kcal)}</span> activas estimadas
                  </span>
                </>
              ) : (
                <>
                  <Wind className="h-4 w-4 text-sage-deep" aria-hidden="true" />
                  {CALM_CLASS_KCAL_TEXT}
                </>
              )}
            </p>
          )}
          <button
            type="button"
            aria-expanded={showCalories}
            aria-controls="p-ultima-kcal"
            onClick={() => onShowCaloriesChange(!showCalories)}
            className="inline-flex min-h-[44px] items-center rounded text-[14.5px] font-semibold text-sage-deep underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sage-deep focus-visible:ring-offset-2 focus-visible:ring-offset-linen"
          >
            {showCalories ? 'Ocultar calorías' : 'Ver calorías estimadas'}
          </button>
        </div>
      </div>
    </section>
  )
}

const CHIP =
  'inline-flex min-h-[36px] items-center gap-[7px] rounded-full border border-[#E2D8C8] bg-cream px-3.5 text-[14.5px] font-medium'

function WeekCard({ week }: { week: ProgressSummary['week'] }) {
  const reached = week.activeMinutes >= week.targetMinutes
  return (
    <section
      aria-labelledby="p-semana"
      className="flex items-center gap-[clamp(20px,2.6vw,38px)] pt-[clamp(28px,3.2vw,42px)] md:pr-[clamp(20px,3vw,48px)]"
    >
      <ProgressRing value={week.activeMinutes} target={week.targetMinutes} size={148} tone="dark" />
      <div>
        <h2 id="p-semana" className="text-[22px] font-medium leading-[1.2] tracking-[-0.01em]">
          Tu semana
        </h2>
        <p className="mt-1.5 max-w-[23em] text-base leading-normal text-mist">
          {plural(week.classes, 'clase', 'clases')} esta semana. Minutos activos de lunes a domingo.
        </p>
        {week.calmMinutes > 0 && <p className="mt-1.5 text-base text-mist">+ {week.calmMinutes} min de calma</p>}
        <p className="mt-1.5 max-w-[23em] text-[14.5px] leading-normal text-mist-muted">
          {reached
            ? '¡Llegaste a la referencia de la semana!'
            : `La OMS recomienda ${WEEKLY_TARGET_MINUTES} min de actividad a la semana.`}
        </p>
      </div>
    </section>
  )
}

function StreakCard({ streak }: { streak: ProgressSummary['streak'] }) {
  let message: string
  if (streak.currentWeekHasClass) {
    message = streak.weeks > 1 ? 'Esta semana ya sumaste. ¡Sigue así!' : 'Esta semana ya sumaste.'
  } else {
    message =
      streak.weeks > 0
        ? 'Esta semana todavía estás a tiempo'
        : 'Esta semana todavía estás a tiempo de empezar una racha'
  }

  return (
    <section
      aria-labelledby="p-racha"
      className="mt-7 flex items-center gap-[clamp(20px,2.6vw,38px)] border-t border-linen/[.14] pt-[clamp(28px,3.2vw,42px)] md:mt-0 md:border-l md:border-t-0 md:pl-[clamp(28px,4vw,60px)]"
    >
      {/* Sin racha no mostramos un 0 gigante: solo la invitación. */}
      {streak.weeks > 0 && (
        <p className="min-w-[132px] flex-none text-center text-[clamp(76px,7.2vw,96px)] font-light leading-[.9] tracking-[-0.04em] text-[#E3C594] md:min-w-0">
          {streak.weeks}
          <span className="sr-only"> {streak.weeks === 1 ? 'semana seguida' : 'semanas seguidas'}</span>
        </p>
      )}
      <div>
        <h2 id="p-racha" className="text-[22px] font-medium leading-[1.2] tracking-[-0.01em]">
          Racha semanal
        </h2>
        <p className="mt-1.5 max-w-[23em] text-base leading-normal text-mist">Semanas seguidas con al menos una clase.</p>
        <p className="mt-1.5 max-w-[23em] text-[14.5px] leading-normal text-mist-muted">{message}</p>
      </div>
    </section>
  )
}

function MixCard({ mix }: { mix: ProgressSummary['mix30d'] }) {
  const top = mix ? topAxes(mix, 2).map((a) => AXIS_LABELS[a]) : []
  return (
    <section aria-labelledby="p-mezcla">
      <H2 id="p-mezcla">Tu mezcla</H2>
      <p className="mt-2 text-[15px] leading-normal text-earthTone">Últimos 30 días. En qué invertiste tu práctica.</p>
      {mix ? (
        <>
          <div className="mt-[18px]">
            <MixRadar mix={mix} />
          </div>
          {top.length > 0 && (
            <p className="mt-2 text-center text-[15.5px]">
              Lo que más trabajaste: <strong className="font-semibold">{top.join(' y ')}</strong>
            </p>
          )}
        </>
      ) : (
        <p className="py-6 text-[15px] text-earthTone">
          No tienes clases en los últimos 30 días. Tu próxima clase vuelve a dibujar tu mezcla.
        </p>
      )}
    </section>
  )
}

function FlexCalmCard({ month }: { month: ProgressSummary['month'] }) {
  const { current, previous } = month
  const rows = [
    {
      key: 'flex',
      label: 'Flexibilidad',
      icon: Leaf,
      value: current.flexMinutes,
      delta: monthDeltaText(current.flexMinutes, previous.flexMinutes, previous.label),
      note: null,
    },
    {
      key: 'calm',
      label: 'Calma',
      icon: Wind,
      value: current.calmMinutes,
      delta: monthDeltaText(current.calmMinutes, previous.calmMinutes, previous.label),
      note: 'Suma la calma de todas tus clases: terapia de sonido, yoga y los momentos tranquilos de las demás.',
    },
  ]

  return (
    <section aria-labelledby="p-flex">
      <H2 id="p-flex">Flexibilidad y calma</H2>
      <p className="mt-2 text-[15px] leading-normal text-earthTone">Este mes ({monthFullName(current.label)})</p>
      <dl className="mt-[22px] flex flex-col">
        {rows.map(({ key, label, icon: Icon, value, delta, note }) => (
          <div
            key={key}
            className="grid grid-cols-[minmax(0,1fr)_auto] items-baseline gap-x-5 gap-y-1 border-t border-line py-[18px]"
          >
            <dt className="flex items-center gap-2.5 text-[17px] font-semibold">
              <Icon className="h-5 w-5 text-sage-deep" aria-hidden="true" />
              {label}
            </dt>
            <dd className="text-[38px] font-light leading-none tracking-[-0.02em]">
              {value} <span className="text-[15px] font-medium tracking-normal text-earthTone">min</span>
            </dd>
            {delta && <dd className="col-span-full text-[14.5px] font-medium text-sage-deep">{delta}</dd>}
            {note && <dd className="col-span-full mt-0.5 max-w-[32em] text-[14.5px] leading-normal text-earthTone">{note}</dd>}
          </div>
        ))}
      </dl>
      <p className="mt-3.5 text-sm leading-normal text-[#6F6052]">
        Es la práctica que acumulaste en tus clases según su tipo, no una medición de tu cuerpo.
      </p>
    </section>
  )
}

function LogrosCard({ state, onRetry }: { state: BadgesLoad; onRetry: () => void }) {
  return (
    <section
      aria-labelledby="p-logros"
      className="relative mt-[clamp(40px,5vw,72px)] overflow-hidden rounded-[28px] bg-ink-800 p-[clamp(26px,3.4vw,48px)] text-linen md:rounded-[32px]"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-[150px] -left-[60px] h-[520px] w-[520px]"
        style={{
          background:
            'radial-gradient(circle, rgba(203,170,120,.26) 0%, rgba(196,167,125,.08) 40%, rgba(196,167,125,0) 66%)',
        }}
      />
      <div className="relative flex flex-wrap items-center justify-between gap-x-8 gap-y-4">
        <div>
          <H2 id="p-logros">Logros</H2>
          <p className="mt-1.5 text-[15.5px] text-mist-dark">
            {state.status === 'ready'
              ? plural(state.data.earnedCount, 'logro ganado', 'logros ganados')
              : 'Insignias que ganas clase a clase'}
          </p>
        </div>
        <Link
          href="/perfil/logros"
          className="sol-btn sol-btn-md sol-btn-ghost max-sm:w-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sand focus-visible:ring-offset-2 focus-visible:ring-offset-ink-800"
        >
          Ver todos mis logros
          <ArrowRight className="h-[18px] w-[18px]" aria-hidden="true" />
        </Link>
      </div>

      <div className="relative mt-7 border-t border-linen/[.14] pt-7">
        {state.status === 'loading' ? (
          <div className="flex justify-center py-6" role="status">
            <Loader2 className="h-6 w-6 animate-spin text-sand" aria-hidden="true" />
            <span className="sr-only">Cargando tus logros…</span>
          </div>
        ) : state.status === 'error' ? (
          <p className="text-[15px] text-mist">
            No pudimos cargar tus logros.{' '}
            <button
              onClick={onRetry}
              className="font-semibold text-linen underline decoration-linen/45 underline-offset-[5px] hover:decoration-linen focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sand"
            >
              Reintentar
            </button>
          </p>
        ) : (
          <LogrosCardBody data={state.data} />
        )}
      </div>
    </section>
  )
}

function LogrosCardBody({ data }: { data: BadgesResponse }) {
  const challengeId = React.useId()
  const { challenge } = data
  const recent = recentBadges(data.badges, 3)
  const upcoming = nextBadges(data.badges, 2)
  const challengeEarned = challenge.earnedAt !== null
  const ratio = progressRatio(challenge)

  return (
    <div className="grid gap-x-[clamp(24px,3.4vw,56px)] gap-y-[30px] md:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)_minmax(0,1fr)]">
      <div>
        <h3 className="mb-4 text-[15px] font-semibold text-mist-dark">Reto del mes</h3>
        <div className="flex items-center gap-3.5">
          <BadgeArt
            badge={challenge}
            size={126}
            tone="dark"
            progress={challengeEarned ? undefined : ratio}
            idSuffix={challengeId}
          />
          <div className="min-w-0 flex-1">
            <strong className="block text-xl font-medium leading-[1.2]">{challenge.title}</strong>
            <div className="mt-3.5 h-2 overflow-hidden rounded-full bg-linen/[.16]" aria-hidden="true">
              <div
                className="h-full rounded-full"
                style={{ width: `${ratio * 100}%`, background: 'linear-gradient(90deg, #C4A77D 0%, #F0DDBB 100%)' }}
              />
            </div>
            <p className="mt-2.5 text-[14.5px] leading-[1.45] text-mist">{challengeStatusText(challenge)}</p>
          </div>
        </div>
      </div>

      {recent.length > 0 && <MiniBadgeList title="Últimos ganados" badges={recent} />}
      {upcoming.length > 0 && <MiniBadgeList title="Los más cercanos" badges={upcoming} />}
    </div>
  )
}

function MiniBadgeList({ title, badges }: { title: string; badges: BadgeState[] }) {
  return (
    <div>
      <h3 className="mb-4 text-[15px] font-semibold text-mist-dark">{title}</h3>
      <ul className="flex flex-col gap-3.5">
        {badges.map((b) => (
          <MiniBadgeRow key={b.id} badge={b} />
        ))}
      </ul>
    </div>
  )
}

function MiniBadgeRow({ badge }: { badge: BadgeState }) {
  const idSuffix = React.useId()
  const earned = badge.earnedAt !== null
  return (
    <li className="flex items-center gap-2.5">
      <BadgeArt
        badge={badge}
        size={64}
        tone="dark"
        progress={earned ? undefined : progressRatio(badge)}
        idSuffix={idSuffix}
      />
      <div className="min-w-0">
        <strong className="block text-[15.5px] font-semibold leading-[1.3]">{badge.title}</strong>
        <span className="mt-px block text-[13.5px] text-[#D3B88E]">
          {earned && badge.earnedAt ? `Ganado el ${formatBadgeDate(badge.earnedAt)}` : badgeProgressText(badge)}
        </span>
      </div>
    </li>
  )
}

interface CaloriesToggleProps {
  checked: boolean
  onChange: (value: boolean) => void
  lastClass: ClassSummary | null
}

function CaloriesToggle({ checked, onChange, lastClass }: CaloriesToggleProps) {
  return (
    <PreferenceToggle
      id="mostrar-calorias"
      label="Mostrar calorías estimadas"
      description={caloriesPrefDescription(checked, lastClass)}
      checked={checked}
      onChange={onChange}
    />
  )
}

type EmailPrefState =
  | { status: 'loading' }
  | { status: 'error' }
  | { status: 'ready'; enabled: boolean; saving: boolean; saveError: boolean }

const EMAIL_PREF_URL = '/api/user/progress-email'

/** Resumen por correo después de cada clase (encendido salvo baja). Cambio optimista con reversión. */
function ProgressEmailToggle() {
  const [pref, setPref] = React.useState<EmailPrefState>({ status: 'loading' })

  React.useEffect(() => {
    let active = true
    fetch(EMAIL_PREF_URL)
      .then(async (response) => {
        if (!response.ok) throw new Error(`HTTP ${response.status}`)
        const data = (await response.json()) as { enabled: boolean }
        if (active) setPref({ status: 'ready', enabled: data.enabled === true, saving: false, saveError: false })
      })
      .catch((error: unknown) => {
        console.error('Error fetching progress email preference:', error)
        if (active) setPref({ status: 'error' })
      })
    return () => {
      active = false
    }
  }, [])

  const handleChange = async (next: boolean) => {
    if (pref.status !== 'ready' || pref.saving) return
    const previous = pref.enabled
    setPref({ status: 'ready', enabled: next, saving: true, saveError: false })
    try {
      const response = await fetch(EMAIL_PREF_URL, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ enabled: next }),
      })
      if (!response.ok) throw new Error(`HTTP ${response.status}`)
      setPref({ status: 'ready', enabled: next, saving: false, saveError: false })
    } catch (error) {
      console.error('Error updating progress email preference:', error)
      setPref({ status: 'ready', enabled: previous, saving: false, saveError: true })
    }
  }

  let description = 'Te llega cuando termina tu clase, con tu semana y tus logros.'
  if (pref.status === 'error') description = 'No pudimos cargar esta preferencia. Recarga la página para intentarlo de nuevo.'
  else if (pref.status === 'ready' && pref.saveError) description = 'No pudimos guardar el cambio. Intenta de nuevo.'

  return (
    <PreferenceToggle
      id="resumen-correo"
      label="Recibir un resumen por correo después de cada clase"
      description={description}
      checked={pref.status === 'ready' ? pref.enabled : true}
      disabled={pref.status !== 'ready'}
      busy={pref.status === 'loading' || (pref.status === 'ready' && pref.saving)}
      onChange={handleChange}
    />
  )
}

interface PreferenceToggleProps {
  id: string
  label: string
  description: string
  checked: boolean
  onChange: (value: boolean) => void
  disabled?: boolean
  busy?: boolean
}

function PreferenceToggle({ id, label, description, checked, onChange, disabled = false, busy = false }: PreferenceToggleProps) {
  const labelId = `${id}-label`
  const descId = `${id}-desc`
  return (
    <div className="flex items-center justify-between gap-5 border-t border-line py-5 first:border-t-0 first:pt-1">
      <div>
        <p id={labelId} className="text-[17px] font-semibold leading-[1.35]">
          {label}
        </p>
        <p id={descId} className="mt-1 max-w-[34em] text-[14.5px] leading-normal text-earthTone" aria-live="polite">
          {description}
        </p>
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-labelledby={labelId}
        aria-describedby={descId}
        aria-busy={busy || undefined}
        disabled={disabled}
        onClick={() => onChange(!checked)}
        className={cn(
          'relative inline-flex h-8 w-[54px] shrink-0 items-center rounded-full transition-colors duration-200 motion-reduce:transition-none',
          // Área táctil de 48×48 px sin cambiar el aspecto del interruptor.
          "after:absolute after:left-1/2 after:top-1/2 after:h-12 after:w-14 after:-translate-x-1/2 after:-translate-y-1/2 after:content-['']",
          'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sage-deep focus-visible:ring-offset-2 focus-visible:ring-offset-cream',
          'disabled:cursor-not-allowed disabled:opacity-60',
          checked ? 'bg-sage-deep' : 'bg-[#958977]'
        )}
      >
        <span
          aria-hidden="true"
          className={cn(
            'inline-block h-6 w-6 rounded-full bg-cream shadow-[0_1px_3px_rgba(40,30,20,.3)] transition-transform duration-300 ease-[cubic-bezier(.16,1,.3,1)] motion-reduce:transition-none',
            checked ? 'translate-x-[26px]' : 'translate-x-1'
          )}
        />
      </button>
    </div>
  )
}
