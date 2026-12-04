import Link from 'next/link'
import Image from 'next/image'
import { ArrowRight, ChevronDown, Info } from 'lucide-react'
import { PageHeader } from '@/components/sol/PageHeader'
import { LeafIcon } from '@/components/home/DisciplinesList'
import { cn } from '@/lib/utils'

// Duración estándar para todas las disciplinas (centralizado)
const DEFAULT_CLASS_DURATION = '45 min'

interface Discipline {
  /** Ancla de la página: /clases#<id> (lo usan el inicio y el Footer) */
  id: string
  name: string
  tagline: string
  description: string
  note?: string
  benefits: string[]
  duration: string
  level: string
  /** Foto del rediseño "Sol"; sin foto se dibuja la hoja (Nutrición) */
  image?: string
  imageAlt?: string
  imagePosition?: string
}

// Base discipline data - Copy exacto del documento Wellnest
const disciplines: Discipline[] = [
  {
    id: 'yoga',
    image: '/images/sol/yoga-mudra-luna.jpg',
    imageAlt: 'Mano en mudra frente a la lámpara de luna',
    imagePosition: '60% 30%',
    name: 'Yoga',
    tagline: 'Encuentra tu balance interior',
    description:
      'El yoga es una experiencia de presencia: movimiento consciente, respiración y calma. En cada clase te guiamos con cuidado y técnica para que habites tu cuerpo, sueltes tensión y cultives equilibrio—desde donde estés hoy.',
    benefits: [
      'Mayor flexibilidad y fuerza funcional',
      'Reduce el estrés y aquieta la mente',
      'Mejora el enfoque y la claridad mental',
      'Favorece un descanso más profundo',
      'Apoya tu sistema inmunológico y bienestar integral',
    ],
    duration: DEFAULT_CLASS_DURATION,
    level: 'Todos los niveles',
  },
  {
    id: 'pilates',
    image: '/images/sol/pilates-aro.jpg',
    imageAlt: 'Manos sosteniendo un aro de pilates',
    imagePosition: '56% 40%',
    name: 'Pilates Mat',
    tagline: 'Fortalece tu centro, estiliza tu postura',
    description:
      'Pilates Mat es una práctica en Mat que fortalece el core profundo, mejora la alineación y cultiva un movimiento controlado y elegante. Te guiamos con precisión para que sientas un cuerpo más estable, ligero y armonioso.',
    note: 'Nuestras clases son Pilates Mat, no utilizamos máquinas reformer.',
    benefits: [
      'Core profundo más fuerte y estable',
      'Mejor postura y alineación corporal',
      'Flexibilidad segura y progresiva',
      'Definición muscular estilizada',
      'Tonificación equilibrada',
    ],
    duration: DEFAULT_CLASS_DURATION,
    level: 'Todos los niveles',
  },
  {
    id: 'pole',
    image: '/images/sol/pole-barra.jpg',
    imageAlt: 'Mano sujetando la barra de pole',
    imagePosition: '46% 62%',
    name: 'Pole Fitness',
    tagline: 'Desafía tus límites, empodera tu energía',
    description:
      'Pole es fuerza y arte en un mismo movimiento: construyes potencia, control y confianza, mientras exploras tu expresión con elegancia. Te acompañamos paso a paso en un espacio seguro y motivador, para que celebres tu progreso—sin prisa, sin presión.',
    benefits: [
      'Aumenta fuerza, resistencia y tono muscular',
      'Mejora coordinación, movilidad y control corporal',
      'Desarrolla confianza y conexión con tu cuerpo',
      'Potencia la postura y la estabilidad del core',
    ],
    duration: DEFAULT_CLASS_DURATION,
    level: 'Todos los niveles',
  },
  {
    id: 'aro-telas',
    image: '/images/sol/aro-persona.jpg',
    imageAlt: 'Alumna en el aro aéreo bajo las telas del techo del estudio',
    imagePosition: '48% 64%',
    name: 'Aro y Telas',
    tagline: 'Fluye con confianza',
    description:
      'Aro y Telas (aéreos) es una mezcla perfecta de potencia y ligereza: desarrollas fuerza real, control y flexibilidad mientras aprendés a moverte en el aire con técnica y gracia. Te guiamos paso a paso en un ambiente seguro y motivador, para que disfrutes el proceso, construyas confianza y celebres cada logro—sin prisa, sin presión.',
    benefits: [
      'Fuerza de agarre y antebrazos',
      'Estabilidad de hombros y espalda alta',
      'Técnica de subidas y control de descenso en telas',
      'Control de giros, balances y transiciones en aro',
      'Flexibilidad para líneas y aperturas en el aire',
    ],
    duration: DEFAULT_CLASS_DURATION,
    level: 'Todos los niveles',
  },
  {
    id: 'terapia-de-sonido',
    image: '/images/sol/sonido-campanas.jpg',
    imageAlt: 'Una mano junto a campanas de bronce',
    imagePosition: '46% 40%',
    name: 'Terapia de Sonido',
    tagline: 'Conecta con tu ser interior',
    description:
      'La Terapia de Sonido armoniza tu cuerpo a nivel celular, invitándote al descanso y la reconexión. A través de vibraciones, frecuencias y sonido consciente —acompañadas de meditación guiada— tu cuerpo y tu mente sueltan tensión, regulan emociones y regresan a su estado natural de equilibrio. Ideal si buscas pausar, respirar y recargar desde un espacio seguro y consciente.',
    benefits: [
      'Reduce estrés y ansiedad',
      'Mejora la calidad del sueño',
      'Regula el sistema nervioso',
      'Libera tensión física y mental',
      'Aporta claridad y bienestar emocional',
    ],
    duration: DEFAULT_CLASS_DURATION,
    level: 'Todos los niveles',
  },
  {
    id: 'nutricion',
    name: 'Nutrición',
    tagline: 'Cuidamos tu salud',
    image: '/images/sol/nutricion-mesa.jpg',
    imageAlt: 'Verduras frescas, hierbas y calabazas sobre una mesa de madera',
    imagePosition: '50% 60%',
    description:
      'En Wellnest integramos nutrición con nutricionistas especializadas para acompañarte con un enfoque completo: movimiento, hábitos y bienestar en un mismo lugar. Honramos tu estilo de vida, tus necesidades y tu ritmo, para que construyas hábitos reales, sostenibles y con consciencia.',
    benefits: [
      'Plan alimenticio personalizado, práctico y adaptable',
      'Mejora tu relación con la comida, sin culpa ni extremos',
      'Aumenta tu energía y vitalidad',
      'Apoya tus objetivos de peso saludable y bienestar integral',
      'Creas hábitos sostenibles que se mantienen en el tiempo',
    ],
    duration: DEFAULT_CLASS_DURATION,
    level: 'Consulta individual',
  },
]

export const metadata = {
  title: 'Clases y Disciplinas | Wellnest',
  description:
    'Descubre nuestras disciplinas: Yoga, Pilates Mat, Pole Fitness, Terapia de Sonido y Nutrición. Bienestar integral en El Salvador.',
}

function Arrow() {
  return <ArrowRight className="h-[18px] w-[18px]" strokeWidth={1.75} aria-hidden="true" />
}

function BenefitList({ benefits, dark }: { benefits: string[]; dark: boolean }) {
  return (
    <ul
      className={cn(
        'mt-3.5 grid grid-cols-[repeat(auto-fit,minmax(min(240px,100%),1fr))] gap-x-7 gap-y-2.5 text-base',
        dark ? 'text-[#E9E2D5]' : 'text-foreground'
      )}
    >
      {benefits.map((benefit) => (
        <li
          key={benefit}
          className="flex items-start gap-2.5 before:mt-2.5 before:h-[7px] before:w-[7px] before:flex-none before:rounded-full before:bg-sage before:content-['']"
        >
          {benefit}
        </li>
      ))}
    </ul>
  )
}

interface DisciplineArticleProps {
  discipline: Discipline
  /** Foto a la derecha en escritorio */
  alt?: boolean
  /** Sin línea superior (primera de su sección) */
  first?: boolean
  /** Sección oscura (Terapia de Sonido) */
  dark?: boolean
}

function DisciplineArticle({ discipline, alt = false, first = false, dark = false }: DisciplineArticleProps) {
  return (
    <article
      id={discipline.id}
      className={cn(
        'flex scroll-mt-20 flex-wrap items-center gap-6 py-10 md:gap-[clamp(28px,5vw,80px)] md:py-[clamp(52px,6vw,88px)]',
        alt && 'flex-row-reverse',
        !first && !dark && 'border-t border-line'
      )}
    >
      <div
        className={cn(
          'relative aspect-[4/3.1] min-w-0 flex-[1_1_360px] overflow-hidden rounded-[32px] md:aspect-[5/5.5]',
          dark ? 'bg-[#0B1110]' : 'bg-line'
        )}
      >
        {discipline.image ? (
          <Image
            src={discipline.image}
            alt={discipline.imageAlt ?? ''}
            fill
            sizes="(max-width: 900px) 89vw, 45vw"
            className="object-cover"
            style={{ objectPosition: discipline.imagePosition }}
          />
        ) : (
          <div className="absolute inset-0 flex items-center justify-center bg-[#DDE6D5] text-[#4C5E41]">
            <LeafIcon className="h-16 w-16" strokeWidth={1} />
          </div>
        )}
      </div>

      <div className="min-w-0 flex-[1.15_1_440px]">
        <h2 className="sol-h2">{discipline.name}</h2>
        <p
          className={cn(
            'mt-2.5 text-[clamp(18px,1.5vw,21px)] font-medium',
            dark ? 'text-sand' : 'text-[#6B5A3C]'
          )}
        >
          {discipline.tagline}
        </p>
        <p
          className={cn(
            'mt-5 max-w-[34em] text-base [text-wrap:pretty] md:text-[17px]',
            dark ? 'text-mist-dark' : 'text-earthTone'
          )}
        >
          {discipline.description}
        </p>

        {discipline.note && (
          <p className="mt-[18px] flex max-w-[34em] items-start gap-2.5 rounded-2xl bg-linen px-4 py-3 text-[15px] text-foreground">
            <Info className="mt-[3px] h-[18px] w-[18px] flex-none" strokeWidth={1.75} aria-hidden="true" />
            <span>{discipline.note}</span>
          </p>
        )}

        <div className="mt-6 flex flex-wrap gap-2.5">
          {[discipline.duration, discipline.level].map((meta) => (
            <span
              key={meta}
              className={cn(
                'inline-flex h-9 items-center rounded-full px-3.5 text-[14.5px] font-semibold',
                dark ? 'bg-linen/10 text-linen' : 'bg-[#F0E8DA] text-foreground'
              )}
            >
              {meta}
            </span>
          ))}
        </div>

        {/* Beneficios: siempre a la vista en escritorio; plegables en móvil */}
        <div className="mt-7 hidden md:block">
          <h3
            className={cn(
              'text-[13.5px] font-bold uppercase tracking-[0.14em]',
              dark ? 'text-mist-dark' : 'text-earthTone'
            )}
          >
            Beneficios
          </h3>
          <BenefitList benefits={discipline.benefits} dark={dark} />
        </div>
        <details className="group mt-7 md:hidden">
          <summary
            className={cn(
              'flex min-h-12 cursor-pointer list-none items-center justify-between gap-3 rounded-full border px-[18px] text-[13.5px] font-bold uppercase tracking-[0.1em] [&::-webkit-details-marker]:hidden',
              dark ? 'border-linen/30 text-mist-dark' : 'border-line-dark text-earthTone'
            )}
          >
            Beneficios
            <ChevronDown
              className="h-[18px] w-[18px] transition-transform duration-300 group-open:rotate-180 motion-reduce:transition-none"
              strokeWidth={1.75}
              aria-hidden="true"
            />
          </summary>
          <BenefitList benefits={discipline.benefits} dark={dark} />
        </details>

        <div className="mt-[30px] flex">
          <Link
            href="/horarios"
            className={cn('sol-btn sol-btn-md', dark ? 'sol-btn-ghost' : 'sol-btn-line')}
          >
            Ver horarios
            <Arrow />
          </Link>
        </div>
      </div>
    </article>
  )
}

export default function ClasesPage() {
  const sonidoIndex = disciplines.findIndex((d) => d.id === 'terapia-de-sonido')
  const before = disciplines.slice(0, sonidoIndex)
  const sonido = disciplines[sonidoIndex]
  const after = disciplines.slice(sonidoIndex + 1)

  return (
    <div className="bg-cream text-[17px] leading-[1.6] text-foreground">
      <PageHeader
        title="Nuestras disciplinas"
        subtitle="Explora las diferentes prácticas que ofrecemos y encuentra la que resuene contigo. Con nuestros paquetes flexibles, puedes disfrutar de todas."
        image="/images/sol/mano-luna.jpg"
        imagePosition="100% 40%"
      />

      <section>
        <div className="sol-wrap">
          {before.map((discipline, i) => (
            <DisciplineArticle key={discipline.id} discipline={discipline} alt={i % 2 === 1} first={i === 0} />
          ))}
        </div>
      </section>

      {sonido && (
        <section className="bg-ink-800 text-linen">
          <div className="sol-wrap">
            <DisciplineArticle discipline={sonido} dark />
          </div>
        </section>
      )}

      {after.length > 0 && (
        <section>
          <div className="sol-wrap">
            {after.map((discipline, i) => (
              <DisciplineArticle
                key={discipline.id}
                discipline={discipline}
                alt={i % 2 === 0}
                first={i === 0}
              />
            ))}
          </div>
        </section>
      )}

      {/* CTA */}
      <section className="bg-linen py-[clamp(60px,7vw,100px)]">
        <div className="sol-wrap flex flex-wrap items-center justify-between gap-x-16 gap-y-7">
          <div className="min-w-0 flex-[1_1_420px]">
            <h2 className="sol-h2">¿Lista para comenzar?</h2>
            <p className="mt-[18px] max-w-[32em] text-earthTone [text-wrap:pretty]">
              Con un solo paquete de clases, puedes asistir a cualquiera de nuestras disciplinas. Elige
              según tu estado de ánimo.
            </p>
          </div>
          <div className="flex flex-wrap gap-3.5">
            <Link href="/paquetes" className="sol-btn sol-btn-sage">
              Ver paquetes
              <Arrow />
            </Link>
            <Link href="/registro" className="sol-btn sol-btn-line">
              Crear cuenta
            </Link>
          </div>
        </div>
      </section>
    </div>
  )
}
