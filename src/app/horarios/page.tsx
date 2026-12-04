'use client'

import * as React from 'react'
import Link from 'next/link'
import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import { ChevronLeft, ChevronRight, Loader2, ChevronDown } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/Select'
import {
  Modal,
  ModalContent,
  ModalHeader,
  ModalTitle,
  ModalFooter,
} from '@/components/ui/Modal'
import { cn, getWeekDays, getMonthName, formatClassType } from '@/lib/utils'
import { format, addDays, startOfWeek, endOfWeek } from 'date-fns'
import { es } from 'date-fns/locale'
import { getDisciplineHexColor } from '@/config/disciplineColors'
import { PageHeader } from '@/components/sol/PageHeader'

interface Discipline {
  id: string
  name: string
  slug: string
}

interface Instructor {
  id: string
  name: string
}

interface ClassData {
  id: string
  dateTime: string
  duration: number
  maxCapacity: number
  currentCount: number
  classType: string | null
  discipline: Discipline
  complementaryDiscipline?: Discipline | null
  instructor: Instructor
  _count?: {
    reservations: number
  }
}

// Colores importados desde @/config/disciplineColors (fuente única de verdad)

interface ActivePurchase {
  hasActivePackage: boolean
  classesRemaining: number
}

// Punto de color de la disciplina
function DisciplineDot({ slug, muted }: { slug: string; muted?: boolean }) {
  return (
    <i
      aria-hidden="true"
      className={cn('mt-[5px] h-[9px] w-[9px] flex-none rounded-full', muted && 'opacity-55')}
      style={{ backgroundColor: getDisciplineHexColor(slug) }}
    />
  )
}

// Mobile Class Card Component
function MobileClassCard({
  cls,
  now,
  onClick,
}: {
  cls: ClassData
  now: Date
  onClick: () => void
}) {
  const reservationCount = cls._count?.reservations ?? cls.currentCount
  const isFull = reservationCount >= cls.maxCapacity
  const spotsLeft = cls.maxCapacity - reservationCount
  const isPast = new Date(cls.dateTime) < now
  const isDisabled = isPast

  return (
    <button
      type="button"
      onClick={onClick}
      disabled={isDisabled}
      className={cn(
        'grid min-h-[88px] w-full grid-cols-[66px_minmax(0,1fr)] gap-x-3.5 gap-y-0.5 rounded-2xl border px-4 py-3.5 text-left text-[15px] leading-snug transition-[border-color,box-shadow] duration-200',
        isPast
          ? 'cursor-not-allowed border-line bg-transparent text-[#6F6358]'
          : 'cursor-pointer border-line bg-[#FFFDF9] text-earthTone hover:border-sage hover:shadow-[0_10px_24px_-16px_rgba(69,60,52,.5)] active:scale-[0.98] motion-reduce:active:scale-100'
      )}
    >
      {/* Time - prominent, columna izquierda */}
      <span className="col-start-1 row-span-5 row-start-1 flex flex-col self-center">
        <span className={cn('text-[21px] font-medium leading-tight tabular-nums', isPast ? 'text-[#6F6358]' : 'text-foreground')}>
          {format(new Date(cls.dateTime), 'HH:mm')}
        </span>
        <span className="text-xs">{cls.duration} min</span>
      </span>

      {/* Discipline */}
      <span className={cn('col-start-2 flex flex-wrap items-start gap-x-2 gap-y-1 font-bold', isPast ? 'text-[#6F6358]' : 'text-foreground')}>
        <span className="inline-flex items-start gap-[7px]">
          <DisciplineDot slug={cls.discipline.slug} muted={isPast} />
          {cls.discipline.name}
        </span>
        {cls.complementaryDiscipline && (
          <span className="inline-flex items-start gap-[7px]">
            <span className="font-normal" aria-hidden="true">+</span>
            <DisciplineDot slug={cls.complementaryDiscipline.slug} muted={isPast} />
            {cls.complementaryDiscipline.name}
          </span>
        )}
      </span>

      {/* Class type subtitle */}
      {cls.classType && (
        <em className={cn('col-start-2 not-italic', isPast ? 'text-[#6F6358]' : 'text-[#6B5A3C]')}>
          {formatClassType(cls.classType)}
        </em>
      )}

      {/* Instructor */}
      <span className="col-start-2 truncate">{cls.instructor.name}</span>

      {/* Spots status */}
      <span
        className={cn(
          'col-start-2 mt-1 text-[13.5px]',
          isPast ? 'font-medium' : 'font-bold',
          !isPast && (isFull ? 'text-[#8A4B3C]' : 'text-[#4C5E41]')
        )}
      >
        {isPast
          ? 'Clase finalizada'
          : isFull
            ? 'Lleno'
            : `${spotsLeft} ${spotsLeft === 1 ? 'cupo disponible' : 'cupos disponibles'}`}
      </span>
    </button>
  )
}

// Mobile Day Accordion Component
function MobileDayAccordion({
  date,
  classes,
  isToday,
  weekDays,
  now,
  onClassClick,
}: {
  date: Date
  classes: ClassData[]
  isToday: boolean
  weekDays: string[]
  now: Date
  onClassClick: (cls: ClassData) => void
}) {
  const [isOpen, setIsOpen] = React.useState(false)

  const dayName = weekDays[date.getDay()]
  const dayNumber = date.getDate()
  const monthName = format(date, 'MMM', { locale: es })
  const panelId = `day-panel-${format(date, 'yyyy-MM-dd')}`
  // `inert` debe renderizarse como atributo string ("") y no como booleano:
  // React 18.3 no lo tiene en su allowlist booleana y un valor boolean dispara
  // un warning en consola. Cuando el día está abierto se omite (undefined).
  const inertWhenClosed = (!isOpen ? '' : undefined) as unknown as boolean | undefined

  return (
    <div
      className={cn(
        'overflow-hidden rounded-[22px] border',
        isToday ? 'border-sage-deep/40 bg-linen' : 'border-line bg-[#FFFDF9]'
      )}
    >
      {/* Day Header */}
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        aria-expanded={isOpen}
        aria-controls={panelId}
        className={cn(
          'flex min-h-[60px] w-full items-center justify-between gap-3 px-4 py-3 text-left transition-colors',
          isToday ? 'hover:bg-[#EFE8DC]' : 'hover:bg-linen'
        )}
      >
        <span className="flex min-w-0 items-center gap-2.5 text-[17px] font-semibold text-foreground">
          <span>{dayName}</span>
          <span
            className={cn(
              'inline-flex items-center justify-center tabular-nums',
              isToday && 'h-[34px] min-w-[34px] rounded-full bg-sage-deep px-1 text-base text-cream'
            )}
          >
            {dayNumber}
          </span>
          <span className="text-sm font-medium capitalize text-earthTone">{monthName}</span>
          {isToday && <span className="text-sm font-semibold text-sage-deep">Hoy</span>}
        </span>

        <span className="flex flex-none items-center gap-2">
          <span
            className={cn(
              'rounded-full px-2.5 py-1 text-[13px] font-semibold',
              classes.length > 0 ? 'bg-[#F0E8DA] text-foreground' : 'text-earthTone'
            )}
          >
            {classes.length} {classes.length === 1 ? 'clase' : 'clases'}
          </span>
          <ChevronDown
            aria-hidden="true"
            className={cn(
              'h-5 w-5 text-earthTone transition-transform duration-300 motion-reduce:transition-none',
              isOpen && 'rotate-180'
            )}
          />
        </span>
      </button>

      {/* Classes List — animación de altura suave (grid 0fr → 1fr) */}
      <div
        id={panelId}
        aria-hidden={!isOpen}
        inert={inertWhenClosed}
        className={cn(
          'grid transition-[grid-template-rows] duration-300 ease-out motion-reduce:transition-none',
          isOpen ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'
        )}
      >
        <div className="overflow-hidden">
          <div className="space-y-2.5 border-t border-[#E0D5C2] px-3 pb-3.5 pt-3">
            {classes.length === 0 ? (
              <p className="py-4 text-center text-sm text-earthTone">
                No hay clases programadas
              </p>
            ) : (
              classes.map((cls) => (
                <MobileClassCard
                  key={cls.id}
                  cls={cls}
                  now={now}
                  onClick={() => onClassClick(cls)}
                />
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

export default function HorariosPage() {
  const { data: session } = useSession()
  const router = useRouter()

  const [selectedDiscipline, setSelectedDiscipline] = React.useState('all')
  const [disciplines, setDisciplines] = React.useState<Discipline[]>([])
  const [classes, setClasses] = React.useState<ClassData[]>([])
  const [isLoading, setIsLoading] = React.useState(true)
  const [hasLoadError, setHasLoadError] = React.useState(false)
  const [currentWeekStart, setCurrentWeekStart] = React.useState(() => {
    return startOfWeek(new Date(), { weekStartsOn: 1 })
  })

  // For booking flow
  const [activePurchase, setActivePurchase] = React.useState<ActivePurchase | null>(null)
  const [showLoginModal, setShowLoginModal] = React.useState(false)
  const [showNoPackageModal, setShowNoPackageModal] = React.useState(false)

  const weekDays = getWeekDays()

  const getWeekDates = () => {
    const dates = []
    for (let i = 0; i < 7; i++) {
      dates.push(addDays(currentWeekStart, i))
    }
    return dates
  }

  const weekDates = getWeekDates()

  // Memoize weekEnd to prevent infinite loop in useEffect
  // (endOfWeek creates a new Date object on every render)
  const weekEnd = React.useMemo(
    () => endOfWeek(currentWeekStart, { weekStartsOn: 1 }),
    [currentWeekStart]
  )

  // Fetch disciplines on mount
  React.useEffect(() => {
    const fetchDisciplines = async () => {
      try {
        const response = await fetch('/api/disciplines')
        if (response.ok) {
          const data = await response.json()
          setDisciplines(data)
        }
      } catch (error) {
        console.error('Error fetching disciplines:', error)
      }
    }
    fetchDisciplines()
  }, [])

  // Fetch active purchase for logged-in users
  React.useEffect(() => {
    const fetchActivePurchase = async () => {
      if (!session) return
      try {
        const response = await fetch('/api/user/active-purchase')
        if (response.ok) {
          const data = await response.json()
          setActivePurchase(data)
        } else {
          // Error del servidor = estado desconocido: NO bloquear con el modal
          // de "sin paquete"; el backend re-valida al reservar.
          setActivePurchase(null)
        }
      } catch (error) {
        console.error('Error fetching active purchase:', error)
        setActivePurchase(null)
      }
    }
    fetchActivePurchase()
  }, [session])

  // Fetch classes for current week
  const fetchClasses = React.useCallback(async () => {
    setIsLoading(true)
    setHasLoadError(false)
    try {
      const startDate = format(currentWeekStart, 'yyyy-MM-dd')
      const endDate = format(weekEnd, 'yyyy-MM-dd')

      let url = `/api/classes?startDate=${startDate}&endDate=${endDate}`
      if (selectedDiscipline !== 'all') {
        const discipline = disciplines.find(d => d.slug === selectedDiscipline)
        if (discipline) {
          url += `&disciplineId=${discipline.id}`
        }
      }

      const response = await fetch(url)
      if (response.ok) {
        const data = await response.json()
        setClasses(data)
      } else {
        // Un error del servidor NO significa "sin clases" — mostrarlo
        // como tal evita el falso negativo de calendario vacío.
        setHasLoadError(true)
      }
    } catch (error) {
      console.error('Error fetching classes:', error)
      setHasLoadError(true)
    } finally {
      setIsLoading(false)
    }
  }, [currentWeekStart, selectedDiscipline, disciplines, weekEnd])

  React.useEffect(() => {
    fetchClasses()
  }, [fetchClasses])

  const goToPreviousWeek = () => {
    setCurrentWeekStart(addDays(currentWeekStart, -7))
  }

  const goToNextWeek = () => {
    setCurrentWeekStart(addDays(currentWeekStart, 7))
  }

  const getClassesForDay = (date: Date) => {
    return classes
      .filter((cls) => {
        const classDate = new Date(cls.dateTime)
        return (
          classDate.getDate() === date.getDate() &&
          classDate.getMonth() === date.getMonth() &&
          classDate.getFullYear() === date.getFullYear()
        )
      })
      .sort((a, b) => new Date(a.dateTime).getTime() - new Date(b.dateTime).getTime())
  }

  const isToday = (date: Date) => {
    const today = new Date()
    return (
      date.getDate() === today.getDate() &&
      date.getMonth() === today.getMonth() &&
      date.getFullYear() === today.getFullYear()
    )
  }

  const formatClassTime = (dateTime: string) => {
    const date = new Date(dateTime)
    return format(date, 'HH:mm')
  }

  // Compute current time for isPast checks — always fresh on every render
  const now = new Date()

  const handleClassClick = (cls: ClassData) => {
    const reservationCount = cls._count?.reservations ?? cls.currentCount
    const isFull = reservationCount >= cls.maxCapacity
    const isPast = new Date(cls.dateTime) < now

    if (isPast) return

    // Not logged in - show login modal (works for both reserve and waitlist)
    if (!session) {
      setShowLoginModal(true)
      return
    }

    // For non-full classes, require an active package to proceed.
    // Full classes go to /reservar where the waitlist-confirm modal handles
    // the no-package case with a warning (per spec).
    // Si activePurchase es null (fetch fallido o aún cargando) el estado es
    // desconocido: dejamos pasar al flujo normal y el backend re-valida.
    if (
      !isFull &&
      activePurchase &&
      (!activePurchase.hasActivePackage || activePurchase.classesRemaining <= 0)
    ) {
      setShowNoPackageModal(true)
      return
    }

    // Logged in - redirect to /reservar (handles confirm, waitlist-confirm, waitlist-info).
    router.push(`/reservar?classId=${cls.id}`)
  }

  return (
    <>
      <PageHeader
        title="Horarios"
        subtitle="Encuentra la clase perfecta para tu día. Filtra por disciplina y reserva tu espacio."
        image="/images/sol/yoga-mudra-luna.jpg"
        imagePosition="60% 21%"
      />

      {/* Schedule */}
      <section className="bg-cream pb-[clamp(56px,6.4vw,92px)] pt-[clamp(40px,4.6vw,66px)]">
        <div className="sol-wrap">
          {/* Controls */}
          <div className="mb-[26px] flex flex-wrap items-center justify-between gap-x-6 gap-y-4">
            {/* Week navigation */}
            <div className="flex items-center gap-3.5">
              <button
                type="button"
                onClick={goToPreviousWeek}
                className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-line-dark text-foreground transition-colors hover:bg-[#F0E8DA] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sand focus-visible:ring-offset-2"
                aria-label="Semana anterior"
              >
                <ChevronLeft className="h-[18px] w-[18px]" aria-hidden="true" />
              </button>
              <span className="min-w-[160px] text-center text-xl font-medium text-foreground">
                {getMonthName(currentWeekStart.getMonth())}{' '}
                {currentWeekStart.getFullYear()}
              </span>
              <button
                type="button"
                onClick={goToNextWeek}
                className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-line-dark text-foreground transition-colors hover:bg-[#F0E8DA] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sand focus-visible:ring-offset-2"
                aria-label="Semana siguiente"
              >
                <ChevronRight className="h-[18px] w-[18px]" aria-hidden="true" />
              </button>
            </div>

            {/* Filter */}
            <div className="w-full sm:w-[280px]">
              <Select
                value={selectedDiscipline}
                onValueChange={setSelectedDiscipline}
              >
                <SelectTrigger
                  aria-label="Filtrar por disciplina"
                  className="h-12 rounded-full border-line-dark bg-[#FFFDF9] pl-5 pr-[18px] text-[15.5px] font-semibold text-foreground focus:border-sand focus:ring-sand/30"
                >
                  <SelectValue placeholder="Filtrar por disciplina" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Todas las disciplinas</SelectItem>
                  {disciplines.map((discipline) => (
                    <SelectItem key={discipline.id} value={discipline.slug}>
                      {discipline.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Loading State */}
          {isLoading ? (
            <div className="flex items-center justify-center py-12" role="status" aria-label="Cargando horarios">
              <Loader2 className="h-8 w-8 animate-spin text-sage-deep" aria-hidden="true" />
            </div>
          ) : hasLoadError ? (
            <div className="rounded-[28px] border border-line bg-[#FFFDF9] px-6 py-12 text-center" role="alert">
              <p className="mb-4 text-earthTone">
                No pudimos cargar los horarios. Revisa tu conexión e intenta de nuevo.
              </p>
              <Button variant="outline" onClick={fetchClasses} className="min-h-[44px]">
                Reintentar
              </Button>
            </div>
          ) : (
            <>
              {/* Mobile Agenda View - Only visible on < lg */}
              <div className="space-y-3 lg:hidden">
                {weekDates.map((date) => (
                  <MobileDayAccordion
                    key={format(date, 'yyyy-MM-dd')}
                    date={date}
                    classes={getClassesForDay(date)}
                    isToday={isToday(date)}
                    weekDays={weekDays}
                    now={now}
                    onClassClick={handleClassClick}
                  />
                ))}
              </div>

              {/* Desktop Calendar Grid - Only visible on >= lg */}
              <div className="hidden min-h-[400px] grid-cols-7 gap-2.5 lg:grid">
                {weekDates.map((date, dayIndex) => {
                  const dayClasses = getClassesForDay(date)
                  const today = isToday(date)
                  return (
                    <div
                      key={dayIndex}
                      className={cn(
                        'flex min-w-0 flex-col gap-2 rounded-[22px] px-1.5 pb-2.5 pt-1.5',
                        today && 'bg-linen'
                      )}
                    >
                      {/* Day header */}
                      <div className="mb-1 flex flex-col items-center gap-1 border-b border-[#E0D5C2] pb-3.5 pt-2.5 text-sm font-medium text-earthTone">
                        <span>{weekDays[date.getDay()]}</span>
                        <span
                          className={cn(
                            'flex h-10 min-w-10 items-center justify-center rounded-full font-medium leading-none tabular-nums',
                            today ? 'bg-sage-deep text-xl text-cream' : 'text-2xl text-foreground'
                          )}
                        >
                          {date.getDate()}
                        </span>
                      </div>

                      {dayClasses.length === 0 ? (
                        <p className="py-4 text-center text-xs text-earthTone">
                          Sin clases
                        </p>
                      ) : (
                        dayClasses.map((cls) => {
                          const reservationCount = cls._count?.reservations ?? cls.currentCount
                          const isFull = reservationCount >= cls.maxCapacity
                          const spotsLeft = cls.maxCapacity - reservationCount
                          const isPast = new Date(cls.dateTime) < now
                          const isDisabled = isPast

                          return (
                            <button
                              type="button"
                              key={cls.id}
                              onClick={() => handleClassClick(cls)}
                              disabled={isDisabled}
                              title={isFull ? 'Clase llena — toca para unirte a la lista de espera' : undefined}
                              className={cn(
                                'flex w-full flex-col gap-[3px] rounded-2xl border p-3 text-left text-[13.5px] leading-[1.35] transition-[border-color,box-shadow] duration-200',
                                isPast
                                  ? 'cursor-not-allowed border-line bg-transparent text-[#6F6358]'
                                  : 'cursor-pointer border-line bg-[#FFFDF9] text-earthTone hover:border-sage hover:shadow-[0_10px_24px_-16px_rgba(69,60,52,.5)]'
                              )}
                            >
                              <span className={cn('flex flex-col gap-0.5 font-bold', isPast ? 'text-[#6F6358]' : 'text-foreground')}>
                                <span className="flex items-start gap-[7px]">
                                  <DisciplineDot slug={cls.discipline.slug} muted={isPast} />
                                  <span className="min-w-0 break-words">{cls.discipline.name}</span>
                                </span>
                                {cls.complementaryDiscipline && (
                                  <span className="flex items-start gap-[7px]">
                                    <DisciplineDot slug={cls.complementaryDiscipline.slug} muted={isPast} />
                                    <span className="min-w-0 break-words">+ {cls.complementaryDiscipline.name}</span>
                                  </span>
                                )}
                              </span>
                              {cls.classType && (
                                <em className={cn('truncate not-italic', isPast ? 'text-[#6F6358]' : 'text-[#6B5A3C]')}>
                                  {formatClassType(cls.classType)}
                                </em>
                              )}
                              <span className={cn('mt-0.5 text-xl font-medium leading-tight tabular-nums', isPast ? 'text-[#6F6358]' : 'text-foreground')}>
                                {formatClassTime(cls.dateTime)}
                              </span>
                              <span className="truncate">{cls.instructor.name.split(' ')[0]}</span>
                              <span
                                className={cn(
                                  'mt-1 text-[12.5px]',
                                  isPast ? 'font-medium' : 'font-bold',
                                  !isPast && (isFull ? 'text-[#8A4B3C]' : 'text-[#4C5E41]')
                                )}
                              >
                                {isPast
                                  ? 'Finalizada'
                                  : isFull
                                    ? 'Lleno'
                                    : `${spotsLeft} ${spotsLeft === 1 ? 'cupo disponible' : 'cupos disponibles'}`}
                              </span>
                            </button>
                          )
                        })
                      )}
                    </div>
                  )
                })}
              </div>
            </>
          )}

          {/* Legend */}
          {disciplines.length > 0 && (
            <ul
              aria-label="Colores por disciplina"
              className="mt-7 flex flex-wrap gap-x-[22px] gap-y-2.5 text-[14.5px] text-earthTone"
            >
              {disciplines.map((discipline) => (
                <li key={discipline.id} className="flex items-center gap-2">
                  <i
                    aria-hidden="true"
                    className="h-[11px] w-[11px] rounded-full"
                    style={{ backgroundColor: getDisciplineHexColor(discipline.slug) }}
                  />
                  {discipline.name}
                </li>
              ))}
            </ul>
          )}

          {/* CTA for non-logged users */}
          {!session && (
            <div className="mt-[clamp(40px,4.6vw,66px)] flex flex-wrap items-center justify-between gap-x-12 gap-y-6 rounded-[32px] bg-linen p-[clamp(28px,4vw,52px)]">
              <div className="min-w-0 flex-[1_1_380px]">
                <h2 className="text-[clamp(26px,2.5vw,36px)] font-normal leading-[1.15] tracking-[-.015em] text-foreground">
                  ¿Quieres reservar una clase?
                </h2>
                <p className="mt-2.5 text-earthTone">
                  Crea una cuenta gratuita para reservar tu espacio y administrar
                  tus clases.
                </p>
              </div>
              <div className="flex w-full flex-col gap-3.5 sm:w-auto sm:flex-row sm:flex-wrap">
                <Link href="/registro" className="sol-btn sol-btn-md sol-btn-sage">
                  Crear cuenta
                </Link>
                <Link href="/login" className="sol-btn sol-btn-md sol-btn-line">
                  Ya tengo cuenta
                </Link>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Login Required Modal */}
      <Modal open={showLoginModal} onOpenChange={setShowLoginModal}>
        <ModalContent className="max-w-md mx-4">
          <ModalHeader>
            <ModalTitle>Inicia sesión para reservar</ModalTitle>
          </ModalHeader>
          <div className="py-4">
            <p className="text-gray-600">
              Para reservar una clase, necesitas iniciar sesión o crear una cuenta gratuita.
            </p>
          </div>
          <ModalFooter className="flex-col sm:flex-row gap-2">
            <Button variant="outline" onClick={() => setShowLoginModal(false)} className="w-full sm:w-auto min-h-[44px]">
              Cancelar
            </Button>
            <Link href="/login" className="w-full sm:w-auto">
              <Button className="w-full min-h-[44px]">Iniciar Sesión</Button>
            </Link>
          </ModalFooter>
        </ModalContent>
      </Modal>

      {/* No Package Modal */}
      <Modal open={showNoPackageModal} onOpenChange={setShowNoPackageModal}>
        <ModalContent className="max-w-md mx-4">
          <ModalHeader>
            <ModalTitle>Necesitas un paquete activo</ModalTitle>
          </ModalHeader>
          <div className="py-4">
            <p className="text-gray-600">
              {activePurchase?.classesRemaining === 0
                ? 'Ya no te quedan clases en tu paquete actual. Adquiere un nuevo paquete para seguir reservando.'
                : 'Para reservar clases, necesitas adquirir un paquete. Explora nuestras opciones y encuentra el paquete perfecto para ti.'}
            </p>
          </div>
          <ModalFooter className="flex-col sm:flex-row gap-2">
            <Button variant="outline" onClick={() => setShowNoPackageModal(false)} className="w-full sm:w-auto min-h-[44px]">
              Cancelar
            </Button>
            <Link href="/paquetes" className="w-full sm:w-auto">
              <Button className="w-full min-h-[44px]">Ver Paquetes</Button>
            </Link>
          </ModalFooter>
        </ModalContent>
      </Modal>
    </>
  )
}
