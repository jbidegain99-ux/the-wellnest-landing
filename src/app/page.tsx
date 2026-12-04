import Link from 'next/link'
import Image from 'next/image'
import { ArrowRight } from 'lucide-react'
import { DisciplinesList } from '@/components/home/DisciplinesList'
import { HomeProgressStrip } from '@/components/progress/HomeProgressStrip'

const benefits = [
  {
    title: 'Paquetes flexibles',
    description: 'Usa tus clases en cualquier disciplina según tu estado de ánimo.',
  },
  {
    title: 'Bienestar integral',
    description: 'Múltiples disciplinas en un solo lugar para tu cuerpo, mente y espíritu.',
  },
  {
    title: 'Experiencia premium',
    description: 'Un espacio diseñado para tu comodidad y relajación total.',
  },
  {
    title: 'Comunidad acogedora',
    description: 'Únete a una comunidad que te apoya en tu viaje de bienestar.',
  },
]

const heroDisciplines = ['Yoga', 'Pilates Mat', 'Pole', 'Aro y Telas', 'Sound Bath', 'Nutrition']

function Arrow() {
  return <ArrowRight className="h-[18px] w-[18px]" strokeWidth={1.75} aria-hidden="true" />
}

export default function HomePage() {
  return (
    <div className="bg-cream text-[17px] leading-[1.6] text-foreground">
      {/* Hero: arranca arriba de todo, bajo el Navbar fijo y transparente (pt-20 = su alto).
          Foto fija del diseño, fundida hacia la izquierda en escritorio y hacia abajo en móvil. */}
      <section className="relative z-[3] flex min-h-[clamp(660px,55.5vw,940px)] flex-col bg-ink pt-20 text-linen">
        <div className="absolute inset-0 overflow-hidden">
          <div className="sol-rise absolute right-0 top-0 h-[350px] w-full [mask-image:linear-gradient(180deg,#000_62%,transparent_100%)] md:right-[-18.2%] md:h-full md:w-[83.4%] md:[mask-image:linear-gradient(90deg,transparent_0%,#000_24%)]">
            <Image
              src="/images/sol/hero-tambor-sol.jpg"
              alt="Manos sosteniendo un tambor de sonido con un sol calado"
              fill
              priority
              sizes="(max-width: 767px) 100vw, 84vw"
              className="object-cover object-[45%_40%] md:object-center"
            />
          </div>
          <div className="absolute inset-0 [background-image:linear-gradient(180deg,rgba(13,15,13,.6)_0%,rgba(13,15,13,0)_16%)] md:[background-image:linear-gradient(0deg,#0D0F0D_0%,rgba(13,15,13,.86)_9%,rgba(13,15,13,0)_32%),linear-gradient(180deg,rgba(13,15,13,.6)_0%,rgba(13,15,13,0)_18%)]" />
        </div>

        {/* Progreso de la usuaria con sesión (en el flujo, justo bajo el Navbar) */}
        <HomeProgressStrip />

        {/* En móvil el texto va bajo la foto: el pt deja su espacio (menos si está la franja) */}
        <div className="sol-wrap relative z-[2] flex flex-1 flex-col justify-end pb-7 pt-[240px] max-md:[.home-strip~&]:pt-[176px] md:justify-center md:pb-11 md:pt-5">
          <h1 className="sol-h1 max-w-[9.2em]">Donde cuerpo, mente y energía se reencuentran.</h1>
          <p className="sol-lead mt-[26px] max-w-[25em] text-mist">
            Yoga, pilates mat, pole, aro y telas, terapia de sonido y nutrición en un solo lugar.
            Usa tus clases en la disciplina que quieras.
          </p>
          <div className="mt-9 flex flex-wrap items-center gap-3.5">
            <Link href="/paquetes" className="sol-btn sol-btn-sage">
              Ver paquetes
              <Arrow />
            </Link>
            <Link href="/horarios" className="sol-btn sol-btn-ghost">
              Ver horarios
            </Link>
          </div>
        </div>

        <div className="sol-wrap relative z-[2] flex flex-wrap items-center justify-between gap-x-8 gap-y-2 border-t border-linen/[.18] pb-[26px] pt-5 text-[12.5px] font-semibold uppercase leading-[1.6] tracking-[0.2em]">
          <span className="text-sand">The Soul Hub</span>
          <ul className="flex flex-wrap gap-x-[26px] gap-y-1.5 text-mist" aria-label="Disciplinas">
            {heroDisciplines.map((name) => (
              <li key={name}>{name}</li>
            ))}
          </ul>
        </div>
      </section>

      <DisciplinesList />

      {/* ¿Por qué elegirnos? */}
      <section className="bg-linen py-[clamp(72px,8.6vw,124px)]">
        <div className="sol-wrap flex flex-wrap items-center gap-[clamp(36px,6vw,92px)]">
          <div className="flex min-w-0 flex-[1_1_320px] justify-center">
            <div className="relative aspect-square w-[min(460px,100%)] overflow-hidden rounded-[32px] bg-[#8A8480]">
              <Image
                src="/images/sol/telas-estudio.jpg"
                alt="Clase de telas aéreas en el estudio, con las lunas iluminadas al fondo"
                fill
                sizes="(max-width: 767px) 89vw, 460px"
                className="object-cover object-[50%_45%]"
              />
            </div>
          </div>
          <div className="min-w-0 flex-[1.35_1_480px]">
            <h2 className="sol-h2">¿Por qué elegirnos?</h2>
            <p className="mt-[18px] max-w-[30em] text-earthTone [text-wrap:pretty]">
              En Wellnest creemos que el bienestar es una elección consciente para cada persona.
            </p>
            <div className="mt-9 flex flex-col">
              {benefits.map((benefit, i) => (
                <div
                  key={benefit.title}
                  className={`flex flex-wrap gap-x-8 gap-y-1.5 border-t border-line-strong py-5 ${
                    i === benefits.length - 1 ? 'border-b' : ''
                  }`}
                >
                  <h3 className="flex-[0_0_210px] text-[19px] font-semibold leading-[1.35]">
                    {benefit.title}
                  </h3>
                  <p className="flex-[1_1_260px] text-[16.5px] text-earthTone">{benefit.description}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="relative flex min-h-[clamp(460px,37vw,560px)] items-center overflow-hidden bg-ink-700 text-linen">
        <Image
          src="/images/sol/cuencos-tambor.jpg"
          alt="Cuencos tibetanos, un tambor de sol y un cuenco de cuarzo sobre un tapete"
          fill
          sizes="100vw"
          className="object-cover object-[60%_60%]"
        />
        <div className="absolute inset-0 bg-ink/[.74] md:bg-transparent md:[background-image:linear-gradient(90deg,rgba(13,15,13,.9)_0%,rgba(13,15,13,.72)_42%,rgba(13,15,13,.25)_100%)]" />
        <div className="sol-wrap relative py-16">
          <h2 className="sol-h2 max-w-[11em] text-[clamp(32px,3.9vw,60px)]">Comienza tu viaje de bienestar</h2>
          <p className="mt-5 max-w-[29em] text-mist [text-wrap:pretty]">
            Únete a nuestra comunidad y descubre el poder de cuidar de ti mismo. Tu primera clase te
            está esperando.
          </p>
          <div className="mt-8 flex flex-wrap gap-3.5">
            <Link href="/registro" className="sol-btn sol-btn-sage">
              Crear cuenta gratis
            </Link>
            <Link href="/contacto" className="sol-btn sol-btn-ghost">
              Contáctanos
            </Link>
          </div>
        </div>
      </section>

      {/* Visítanos */}
      <section className="py-[clamp(72px,8.6vw,124px)]">
        <div className="sol-wrap flex flex-wrap items-center gap-[clamp(32px,5vw,76px)]">
          <div className="min-w-0 flex-[1_1_380px]">
            <h2 className="sol-h2">Visítanos</h2>
            <p className="mt-5 max-w-[30em] text-earthTone [text-wrap:pretty]">
              Wellnest está diseñado para ser tu equilibrio en medio de la ciudad. Un espacio único y
              acogedor para conectar y cuidar tu bienestar.
            </p>
            <dl className="mt-7 grid grid-cols-[auto_1fr] gap-x-[22px] gap-y-2.5 text-[16.5px]">
              <dt className="font-semibold">Dirección</dt>
              <dd className="text-earthTone">
                Presidente Plaza, Colonia San Benito, San Salvador, El Salvador
              </dd>
              <dt className="font-semibold">Horario</dt>
              <dd className="text-earthTone">Lunes a sábado, 6:00 AM – 8:00 PM</dd>
            </dl>
            <div className="mt-[34px] flex flex-wrap gap-3.5">
              <Link href="/contacto" className="sol-btn sol-btn-md sol-btn-sage">
                Cómo llegar
                <Arrow />
              </Link>
              <a
                href="https://www.google.com/maps/place/Presidente+Plaza,+San+Benito,+San+Salvador,+El+Salvador"
                target="_blank"
                rel="noopener noreferrer"
                className="sol-btn sol-btn-md sol-btn-line"
              >
                Abrir en Google Maps
              </a>
            </div>
          </div>
          <div className="relative min-h-[400px] min-w-0 flex-[1.15_1_440px] self-stretch overflow-hidden rounded-[32px] bg-line">
            <iframe
              src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3876.4!2d-89.2391!3d13.6928!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x8f6330c08f9f7b63%3A0x4a0c7c0a0c0a0c0a!2sPresidente%20Plaza%2C%20San%20Benito%2C%20San%20Salvador!5e0!3m2!1ses!2ssv!4v1700000000000"
              className="absolute inset-0 h-full w-full"
              style={{ border: 0 }}
              allowFullScreen
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              title="Ubicación Wellnest - Presidente Plaza, San Benito, San Salvador"
            />
          </div>
        </div>
      </section>
    </div>
  )
}
