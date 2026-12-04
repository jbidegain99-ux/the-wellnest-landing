import Link from 'next/link'
import type { Metadata } from 'next'
import { ArrowRight, CalendarDays, Instagram, MapPin } from 'lucide-react'
import { PageHeader } from '@/components/sol/PageHeader'
import { listActiveEvents, canBuy, type PublicEvent } from '@/lib/events/catalog'
import { eventDateSentence, eventHref, partitionEvents, priceLabel } from '@/lib/events/format'

export const metadata: Metadata = {
  title: 'Eventos | Wellnest',
  description: 'Shows, talleres y experiencias especiales de Wellnest en San Salvador.',
}

export const dynamic = 'force-dynamic'

const INSTAGRAM_URL = 'https://www.instagram.com/wellnest.stu'

function EventArticle({ event, past }: { event: PublicEvent; past: boolean }) {
  const open = canBuy(event)
  const badge = past ? 'Finalizado' : open ? `Entrada ${priceLabel(event.priceCents)}` : event.ticketsEnabled ? 'Venta cerrada' : 'Próximamente'
  const cta = past ? 'Ver evento' : open ? 'Ver evento y comprar entrada' : 'Ver evento'
  const href = eventHref(event)
  return (
    <article className="group flex flex-wrap items-center gap-[clamp(28px,4.6vw,68px)]">
      <Link
        href={href}
        tabIndex={-1}
        aria-hidden="true"
        className="relative aspect-[4/5] min-w-0 flex-[0_1_380px] overflow-hidden rounded-[28px] bg-[#2A1414]"
      >
        {event.imageUrl ? (
          /* eslint-disable-next-line @next/next/no-img-element */
          <img
            src={event.imageUrl}
            alt=""
            className="absolute inset-0 h-full w-full object-cover transition-transform duration-[1100ms] ease-[cubic-bezier(.16,1,.3,1)] motion-safe:group-hover:scale-[1.035]"
          />
        ) : (
          <span className="absolute inset-0 flex items-center justify-center bg-line text-6xl font-light text-sage-deep">
            {event.name.charAt(0)}
          </span>
        )}
      </Link>
      <div className="min-w-0 flex-[1_1_400px]">
        <span
          className={`inline-flex h-8 items-center rounded-full px-3.5 text-[13.5px] font-bold ${
            !past && open ? 'bg-sage-wash text-sage-ink' : 'bg-[#F0E8DA] text-foreground'
          }`}
        >
          {badge}
        </span>
        <h3 className="mt-[18px] text-[clamp(32px,3.4vw,50px)] font-light leading-[1.08] tracking-[-0.022em] text-foreground [text-wrap:balance]">
          {event.name}
        </h3>
        <ul className="mt-[22px] flex flex-col gap-2.5 text-[16.5px] font-medium text-foreground">
          <li className="flex items-start gap-3">
            <CalendarDays className="mt-1 h-[18px] w-[18px] flex-none text-[#6B5A3C]" strokeWidth={1.75} aria-hidden="true" />
            <span>{eventDateSentence(event.startsAt)}</span>
          </li>
          <li className="flex items-start gap-3">
            <MapPin className="mt-1 h-[18px] w-[18px] flex-none text-[#6B5A3C]" strokeWidth={1.75} aria-hidden="true" />
            <span>{event.venue}</span>
          </li>
        </ul>
        {event.summary && (
          <p className="mt-[22px] max-w-[31em] text-earthTone [text-wrap:pretty]">{event.summary}</p>
        )}
        <div className="mt-[30px] flex">
          <Link href={href} className={`sol-btn sol-btn-md ${past || !open ? 'sol-btn-line' : 'sol-btn-sage'}`}>
            {cta}
            <ArrowRight className="h-[18px] w-[18px]" strokeWidth={1.75} aria-hidden="true" />
          </Link>
        </div>
      </div>
    </article>
  )
}

export default async function EventosPage() {
  const { upcoming, past } = partitionEvents(await listActiveEvents(), new Date())

  return (
    <div className="bg-cream text-foreground">
      <PageHeader
        title="Eventos"
        subtitle="Shows, talleres y experiencias especiales para vivir el movimiento fuera de la clase."
        image="/images/sol/cuencos-tambor.jpg"
        imageAlt="Cuencos tibetanos, un tambor de sol y un cuenco de cuarzo sobre un tapete"
        imagePosition="74% 62%"
      />

      <section className={`pt-[clamp(48px,5.6vw,80px)] ${past.length === 0 ? 'pb-[clamp(72px,8.4vw,120px)]' : ''}`}>
        <div className="sol-wrap">
          {upcoming.length === 0 ? (
            <div className="flex flex-wrap items-center justify-between gap-x-12 gap-y-6 rounded-[32px] bg-linen p-[clamp(28px,4vw,52px)]">
              <div className="min-w-0 flex-[1_1_380px]">
                <h2 className="text-[clamp(26px,2.5vw,36px)] font-normal leading-[1.15] tracking-[-0.015em]">
                  Pronto anunciaremos nuevos eventos.
                </h2>
                <p className="mt-2.5 text-earthTone">Seguinos en Instagram para enterarte primero.</p>
              </div>
              <a
                href={INSTAGRAM_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="sol-btn sol-btn-md sol-btn-line"
              >
                <Instagram className="h-[18px] w-[18px]" strokeWidth={1.75} aria-hidden="true" />
                Seguir en Instagram
              </a>
            </div>
          ) : (
            <>
              <h2 className="sol-h2">Próximos eventos</h2>
              <div className="mt-[clamp(32px,3.8vw,54px)] flex flex-col gap-[clamp(48px,6vw,88px)]">
                {upcoming.map((e) => <EventArticle key={e.id} event={e} past={false} />)}
              </div>
            </>
          )}
        </div>
      </section>

      {past.length > 0 && (
        <section className="pb-[clamp(72px,8.4vw,120px)] pt-[clamp(60px,7vw,100px)]">
          <div className="sol-wrap">
            <h2 className="sol-h2">Eventos pasados</h2>
            <div className="mt-[clamp(32px,3.8vw,54px)] flex flex-col gap-[clamp(48px,6vw,88px)]">
              {past.map((e) => <EventArticle key={e.id} event={e} past />)}
            </div>
          </div>
        </section>
      )}
    </div>
  )
}
