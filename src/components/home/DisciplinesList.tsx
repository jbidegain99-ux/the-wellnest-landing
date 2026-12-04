import Link from 'next/link'
import Image from 'next/image'
import { ArrowRight } from 'lucide-react'

interface HomeDiscipline {
  /** Ancla en /clases (coincide con los `id` de esa página y con el Footer) */
  slug: string
  title: string
  shortDescription: string
  /** Miniatura redonda; sin foto se dibuja la hoja (Nutrición) */
  image?: string
  imagePosition?: string
}

// Copy del documento Wellnest (el mismo que tenía el carrusel). Fotos del rediseño "Sol".
const disciplines: HomeDiscipline[] = [
  {
    slug: 'yoga',
    title: 'Yoga',
    shortDescription: 'Encuentra tu balance interior',
    image: '/images/sol/yoga-mudra-luna.jpg',
    imagePosition: '60% 24%',
  },
  {
    slug: 'pilates',
    title: 'Pilates Mat',
    shortDescription: 'Fortalece tu centro, estiliza tu postura',
    image: '/images/sol/pilates-aro.jpg',
    imagePosition: '58% 34%',
  },
  {
    slug: 'pole',
    title: 'Pole Fitness',
    shortDescription: 'Desafía tus límites, empodera tu energía',
    image: '/images/sol/pole-barra.jpg',
    imagePosition: '46% 66%',
  },
  {
    slug: 'aro-telas',
    title: 'Aro y Telas',
    shortDescription: 'Fluye con confianza',
    image: '/images/sol/telas-techo.jpg',
    imagePosition: '40% 50%',
  },
  {
    slug: 'terapia-de-sonido',
    title: 'Terapia de Sonido',
    shortDescription: 'Conecta con tu ser interior',
    image: '/images/sol/sonido-campanas.jpg',
    imagePosition: '46% 58%',
  },
  {
    slug: 'nutricion',
    title: 'Nutrición',
    shortDescription: 'Cuidamos tu salud',
    image: '/images/sol/nutricion-mesa.jpg',
    imagePosition: '58% 40%',
  },
]

/** Hoja del lienzo, para una disciplina sin foto. Foto de Nutrición: Pexels 7890188 (licencia Pexels, libre de uso). */
export function LeafIcon({ className, strokeWidth = 1.5 }: { className?: string; strokeWidth?: number }) {
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden="true"
      focusable="false"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      <path d="M7 19C4 12 9 5 20 4C21 13 16 19 7 19Z" />
      <path d="M4 21.5C6.5 16 10 12.5 15 10" />
    </svg>
  )
}

/** "Nuestras disciplinas" del inicio: foto grande + lista con miniaturas redondas */
export function DisciplinesList() {
  return (
    <section
      id="disciplinas"
      className="pb-[clamp(64px,7.6vw,110px)] pt-[clamp(72px,8.6vw,124px)]"
    >
      <div className="sol-wrap">
        <div className="mb-[clamp(40px,4.6vw,66px)] flex flex-wrap items-end justify-between gap-x-16 gap-y-5">
          <h2 className="sol-h2 flex-[1_1_360px]">Nuestras disciplinas</h2>
          <p className="max-w-[540px] flex-[1_1_420px] text-earthTone [text-wrap:pretty]">
            Explora prácticas cuidadosamente seleccionadas y elige la que mejor acompañe tu ritmo
            hoy. Con un solo paquete, accede a todas cuando lo desees.
          </p>
        </div>

        <div className="flex flex-wrap items-stretch gap-[clamp(28px,5vw,76px)]">
          <div className="relative min-h-[420px] min-w-0 flex-[1_1_380px] overflow-hidden rounded-[32px] bg-line">
            <Image
              src="/images/sol/telas-aro.jpg"
              alt="Telas claras en el techo del estudio y el aro aéreo colgando"
              fill
              sizes="(max-width: 900px) 89vw, 40vw"
              className="object-cover object-[52%_100%]"
            />
          </div>

          <div className="flex min-w-0 flex-[1.3_1_460px] flex-col">
            <ul>
              {disciplines.map((d, i) => (
                <li key={d.slug}>
                  <Link
                    href={`/clases#${d.slug}`}
                    className={`sol-row ${i === disciplines.length - 1 ? 'border-b border-line' : ''}`}
                  >
                    {d.image ? (
                      <Image
                        src={d.image}
                        alt=""
                        width={68}
                        height={68}
                        className="h-[68px] w-[68px] flex-none rounded-full object-cover"
                        style={{ objectPosition: d.imagePosition }}
                      />
                    ) : (
                      <span className="flex h-[68px] w-[68px] flex-none items-center justify-center rounded-full bg-[#DDE6D5] text-sage-deep">
                        <LeafIcon className="h-[26px] w-[26px]" />
                      </span>
                    )}
                    <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                      <span className="text-[clamp(22px,1.95vw,28px)] font-medium leading-[1.2] text-foreground">
                        {d.title}
                      </span>
                      <span className="text-[15.5px] text-earthTone">{d.shortDescription}</span>
                    </span>
                    <span className="sol-row-arrow" aria-hidden="true">
                      <ArrowRight className="h-[18px] w-[18px]" strokeWidth={1.75} />
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
            <div className="mt-[34px] flex">
              <Link href="/clases" className="sol-btn sol-btn-md sol-btn-line">
                Descubre todas nuestras clases
                <ArrowRight className="h-[18px] w-[18px]" strokeWidth={1.75} aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
