import Image from 'next/image'
import { PageHeader } from '@/components/sol/PageHeader'
import { prisma } from '@/lib/prisma'

export const metadata = {
  title: 'Nuestro Equipo | Wellnest',
  description:
    'Conoce al equipo de instructores y profesionales de Wellnest. Expertos apasionados por tu bienestar.',
}

// Force dynamic rendering - always fetch fresh data
export const dynamic = 'force-dynamic'
export const revalidate = 0

async function getInstructors() {
  const instructors = await prisma.instructor.findMany({
    where: {
      isActive: true,
    },
    orderBy: {
      order: 'asc',
    },
  })
  return instructors
}

/**
 * Encuadre de cada retrato (solo presentación). Se busca por nombre de archivo;
 * una foto nueva subida desde el admin usa el encuadre por defecto.
 */
const PORTRAIT_POSITION: Record<string, string> = {
  'florence-cervantes': '50% 12%',
  'kevin-cano': '50% 8%',
  'nicolle-soundy': '40% 58%',
  'adriana-bidegain': '50% 12%',
  'denisse-soundy': '50% 12%',
  'eugenia-rivas': '50% 50%',
  'valeria-cortez': '62% 30%',
  'meghan-sofia': '50% 70%',
}

function portraitPosition(src: string): string {
  const file = src.split('?')[0].split('/').pop() ?? ''
  const key = file.replace(/\.[a-z0-9]+$/i, '')
  return PORTRAIT_POSITION[key] ?? '50% 20%'
}

function initials(name: string): string {
  return name.trim().slice(0, 2).toUpperCase()
}

const values = [
  {
    title: 'Crecimiento',
    text: 'Acompañamos tu proceso. Creemos en el potencial de cada persona para transformarse y evolucionar a su propio ritmo.',
  },
  {
    title: 'Autenticidad',
    text: 'Honramos lo real. Cada disciplina y cada guía comparte su esencia con presencia, conocimiento y cuidado en cada detalle.',
  },
  {
    title: 'Comunidad',
    text: 'Creamos un espacio de pertenencia. Fomentamos conexiones genuinas que sostienen tu bienestar y este es tu lugar seguro.',
  },
]

export default async function EquipoPage() {
  const teamMembers = await getInstructors()
  const withPortrait = teamMembers.filter(
    (m): m is (typeof teamMembers)[number] & { image: string } => Boolean(m.image)
  )
  const withoutPortrait = teamMembers.filter((m) => !m.image)

  return (
    <div className="bg-cream text-foreground">
      <PageHeader
        title="Nuestro equipo"
        subtitle="Conoce a las personas que dan vida a Wellnest. Un equipo apasionado y altamente preparado, que cuida cada detalle para guiarte con presencia, técnica y calidez en tu camino de bienestar."
        image="/images/sol/telas-aro.jpg"
        imageAlt="Telas claras en el techo del estudio y el aro aéreo colgando"
        imagePosition="50% 86%"
        className="[&_img]:brightness-[.58]"
      />

      {teamMembers.length === 0 ? (
        <section className="pb-[clamp(64px,7.6vw,108px)] pt-[clamp(56px,6.4vw,92px)]">
          <div className="sol-wrap py-12 text-center text-earthTone">
            No hay miembros del equipo para mostrar.
          </div>
        </section>
      ) : (
        <>
          {withPortrait.length > 0 && (
            <section
              className={`pt-[clamp(56px,6.4vw,92px)] ${
                withoutPortrait.length > 0 ? 'pb-[clamp(48px,5.6vw,80px)]' : 'pb-[clamp(64px,7.6vw,108px)]'
              }`}
            >
              <div className="sol-wrap grid grid-cols-[repeat(auto-fit,minmax(min(300px,100%),1fr))] gap-x-[26px] gap-y-9 md:gap-y-11">
                {withPortrait.map((member) => (
                  <article key={member.id} className="group">
                    <div className="relative aspect-[1/1.04] overflow-hidden rounded-[28px] bg-[#2A2B22] md:aspect-[4/5]">
                      <Image
                        src={member.image}
                        alt={member.name}
                        fill
                        className="object-cover transition-transform duration-[1100ms] ease-[cubic-bezier(.16,1,.3,1)] motion-safe:group-hover:scale-[1.035]"
                        style={{ objectPosition: portraitPosition(member.image) }}
                        sizes="(max-width: 700px) 89vw, (max-width: 1100px) 44vw, 400px"
                      />
                    </div>
                    <h2 className="mt-5 text-2xl font-medium leading-[1.2]">{member.name}</h2>
                    {member.headline && (
                      <p className="mt-1.5 text-[15px] font-medium leading-normal text-[#6B5A3C]">
                        {member.headline}
                      </p>
                    )}
                    {member.tags && member.tags.length > 0 && (
                      <div className="mt-3.5 flex flex-wrap gap-1.5">
                        {member.tags.map((tag) => (
                          <span
                            key={tag}
                            className="inline-flex h-[30px] items-center rounded-full bg-[#F0E8DA] px-3 text-[13.5px] font-semibold"
                          >
                            {tag}
                          </span>
                        ))}
                      </div>
                    )}
                    {member.shortBio && (
                      <p className="mt-3.5 text-[15.5px] text-earthTone [text-wrap:pretty]">{member.shortBio}</p>
                    )}
                  </article>
                ))}
              </div>
            </section>
          )}

          {withoutPortrait.length > 0 && (
            <section
              className={`pb-[clamp(64px,7.6vw,108px)] ${withPortrait.length === 0 ? 'pt-[clamp(56px,6.4vw,92px)]' : ''}`}
            >
              <div className="sol-wrap grid grid-cols-[repeat(auto-fit,minmax(min(260px,100%),1fr))] gap-4">
                {withoutPortrait.map((member) => (
                  <article
                    key={member.id}
                    className="flex items-center gap-4 rounded-[22px] border border-line bg-[#FFFDF9] px-5 py-[18px]"
                  >
                    <span
                      className="flex h-[54px] w-[54px] flex-none items-center justify-center self-start rounded-full bg-line text-base font-semibold"
                      aria-hidden="true"
                    >
                      {initials(member.name)}
                    </span>
                    <div className="min-w-0">
                      <h2 className="text-lg font-semibold leading-[1.25]">{member.name}</h2>
                      {member.headline && (
                        <p className="text-[14.5px] text-earthTone">{member.headline}</p>
                      )}
                      {member.tags && member.tags.length > 0 && (
                        <p className="text-[14.5px] text-earthTone">{member.tags.join(' · ')}</p>
                      )}
                      {member.shortBio && (
                        <p className="mt-1.5 text-[14px] text-earthTone [text-wrap:pretty]">{member.shortBio}</p>
                      )}
                    </div>
                  </article>
                ))}
              </div>
            </section>
          )}
        </>
      )}

      {/* Valores */}
      <section className="bg-linen py-[clamp(64px,7.6vw,110px)]">
        <div className="sol-wrap">
          <h2 className="sol-h2">Nuestros valores</h2>
          <div className="mt-[clamp(32px,3.6vw,52px)] grid grid-cols-[repeat(auto-fit,minmax(min(280px,100%),1fr))] gap-x-11 gap-y-7">
            {values.map((v) => (
              <div key={v.title}>
                <h3 className="border-t border-line-dark pt-[22px] text-[22px] font-medium">{v.title}</h3>
                <p className="mt-2.5 text-[16.5px] text-earthTone">{v.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  )
}
