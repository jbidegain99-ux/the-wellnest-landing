'use client'

import Link from 'next/link'
import { ChevronRight } from 'lucide-react'
import { MiniProgressRing } from '@/components/progress/MiniProgressRing'
import { useProgressGlance } from '@/components/progress/ProgressGlanceProvider'
import { glanceStripParts } from '@/lib/progress/glanceText'

/**
 * Franja de progreso en la home (rediseño "Sol"): píldora oscura dentro del hero,
 * justo bajo el Navbar fijo. Sin sesión, mientras carga o si falla: no aparece.
 * Va en el flujo del hero (que es flex-col). La clase marcadora `home-strip` la usa
 * el hero (`[.home-strip~&]`) para quitar en móvil el espacio que ella ya ocupa.
 * En móvil es un bloque a lo ancho con dos líneas y chevron; desde md, una píldora.
 */
export function HomeProgressStrip() {
  const { glance } = useProgressGlance()
  if (!glance) return null

  const firstClass = glance.totalClasses === 0
  const parts = glanceStripParts(glance)

  return (
    <div className="home-strip sol-wrap relative z-[4] flex md:-mt-0.5">
      <div className="glance-fade-in flex w-full min-w-0 items-center gap-3 rounded-[22px] border border-linen/[.22] bg-ink/[.74] py-[9px] pl-[11px] pr-3 text-[14.5px] leading-[1.35] text-linen backdrop-blur-sm transition-colors hover:border-linen/[.55] md:inline-flex md:min-h-12 md:w-auto md:max-w-full md:rounded-full md:py-2 md:pl-[9px] md:pr-2">
        {firstClass ? (
          <>
            <p className="min-w-0 flex-1 pl-1.5 md:flex-none">Reserva tu primera clase y empieza a sumar logros</p>
            <Link
              href="/reservar"
              className="shrink-0 rounded-full bg-sage px-4 py-1.5 text-sm font-semibold text-sage-ink transition-colors hover:bg-sage-light focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sand focus-visible:ring-offset-2 focus-visible:ring-offset-ink"
            >
              Reservar
            </Link>
          </>
        ) : (
          <Link
            href="/perfil/progreso"
            className="group flex min-w-0 flex-1 items-center gap-3 rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sand md:flex-none"
          >
            <MiniProgressRing
              ratio={glance.week.activeMinutes / glance.week.targetMinutes}
              size={30}
              stroke={3}
              trackColor="rgba(245,240,232,0.26)"
              arcColor="#B9CCA6"
              className="shrink-0"
            />
            <span className="min-w-0 flex-1 md:flex-none">
              {/* Móvil: la semana en una línea y la racha (o el próximo logro) en otra;
                  desde md, todo en una línea; el tercer dato solo en pantallas anchas */}
              <span className="block font-semibold md:inline">{parts[0]}</span>
              {parts.length > 1 && (
                <span className="block truncate text-mist md:inline">
                  <span aria-hidden="true" className="hidden px-[9px] text-linen/50 md:inline">
                    ·
                  </span>
                  {parts[1]}
                  {parts.slice(2).map((part) => (
                    <span key={part} className="hidden min-[1180px]:inline">
                      <span aria-hidden="true" className="px-[9px] text-linen/50">
                        ·
                      </span>
                      {part}
                    </span>
                  ))}
                </span>
              )}
            </span>
            <span className="hidden shrink-0 whitespace-nowrap pl-2 pr-2.5 font-semibold underline decoration-linen/45 underline-offset-[5px] transition-colors group-hover:decoration-linen md:inline">
              Ver mi progreso
            </span>
            <span className="sr-only md:hidden">Ver mi progreso</span>
            <ChevronRight className="h-[18px] w-[18px] shrink-0 text-mist-dark md:hidden" aria-hidden="true" />
          </Link>
        )}
      </div>
    </div>
  )
}
