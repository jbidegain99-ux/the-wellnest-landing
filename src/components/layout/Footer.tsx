'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Instagram, MapPin } from 'lucide-react'
import { hidesSiteChrome } from '@/lib/events/routes'

const navigation = {
  disciplinas: [
    { name: 'Yoga', href: '/clases#yoga' },
    { name: 'Pilates Mat', href: '/clases#pilates' },
    { name: 'Pole Fitness', href: '/clases#pole' },
    { name: 'Aro y Telas', href: '/clases#aro-telas' },
    { name: 'Terapia de Sonido', href: '/clases#terapia-de-sonido' },
    { name: 'Nutrición', href: '/clases#nutricion' },
  ],
  estudio: [
    { name: 'Paquetes', href: '/paquetes' },
    { name: 'Horarios', href: '/horarios' },
    { name: 'Eventos', href: '/eventos' },
    { name: 'Equipo', href: '/equipo' },
    { name: 'Contacto', href: '/contacto' },
  ],
  legal: [
    // /privacidad y /cancelacion no existen como páginas: ambas políticas
    // viven dentro de los Términos y Condiciones
    { name: 'Términos y Condiciones', href: '/terminos' },
    { name: 'Política de Privacidad', href: '/terminos' },
    { name: 'Política de Cancelación', href: '/terminos' },
  ],
}

const socialLinks = [
  { name: 'Instagram', href: 'https://www.instagram.com/wellnest.stu?igsh=NnFtZmIyZ3diaHZi', icon: Instagram },
]

export function Footer() {
  const pathname = usePathname()

  // Sin footer en el admin ni en las páginas del evento
  if (hidesSiteChrome(pathname)) {
    return null
  }

  return (
    <footer className="bg-ink-800 text-linen pb-[34px] pt-[76px]">
      <div className="sol-wrap">
        <div className="flex flex-wrap justify-between gap-x-16 gap-y-11">
          {/* Marca */}
          <div className="max-w-[400px] flex-[1_1_300px]">
            <Link href="/" className="inline-block text-[31px] leading-none tracking-[0.12em]">
              wellnest.
            </Link>
            <p className="mt-2.5 text-[12.5px] font-semibold tracking-[0.3em] text-sand">THE SOUL HUB</p>
            <p className="mt-[18px] text-[15.5px] text-mist-dark">
              Donde cuerpo, mente y energía se reencuentran. Tu santuario de bienestar integral en El Salvador.
            </p>
            <div className="mt-5 flex gap-3">
              {socialLinks.map((social) => {
                const Icon = social.icon
                return (
                  <a
                    key={social.name}
                    href={social.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`${social.name} de Wellnest`}
                    className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-linen/35 transition-colors hover:bg-linen/10"
                  >
                    <Icon className="h-5 w-5" strokeWidth={1.6} aria-hidden="true" />
                  </a>
                )
              })}
            </div>
          </div>

          <div className="flex flex-wrap gap-x-[clamp(40px,6vw,96px)] gap-y-10">
            <div className="flex flex-col gap-3 text-[15.5px]">
              <h3 className="mb-1 font-semibold">Disciplinas</h3>
              {navigation.disciplinas.map((item) => (
                <Link key={item.name} href={item.href} className="sol-lnk text-mist-dark hover:text-linen">
                  {item.name}
                </Link>
              ))}
            </div>
            <div className="flex flex-col gap-3 text-[15.5px]">
              <h3 className="mb-1 font-semibold">Estudio</h3>
              {navigation.estudio.map((item) => (
                <Link key={item.name} href={item.href} className="sol-lnk text-mist-dark hover:text-linen">
                  {item.name}
                </Link>
              ))}
            </div>
            <div className="flex max-w-[220px] flex-col gap-3 text-[15.5px]">
              <h3 className="mb-1 font-semibold">Contacto</h3>
              <div className="flex gap-2.5 text-mist-dark">
                <MapPin className="mt-1 h-[18px] w-[18px] flex-none" strokeWidth={1.6} aria-hidden="true" />
                <span>San Salvador, El Salvador</span>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-14 border-t border-linen/15" />
        <p className="mt-[26px] max-w-[78em] text-[13.5px] text-mist-muted">
          Aviso legal: Wellnest no se hace responsable por lesiones o condiciones médicas derivadas de la práctica de actividades físicas. Cada participante es responsable de conocer su estado de salud y practicar bajo su propia responsabilidad.{' '}
          <Link href="/terminos" className="font-semibold text-sand underline underline-offset-4">
            Ver Términos y Condiciones completos
          </Link>
        </p>
        <div className="mt-6 flex flex-wrap justify-between gap-x-7 gap-y-3 text-[13.5px] text-mist-muted">
          <span>© {new Date().getFullYear()} wellnest. Todos los derechos reservados.</span>
          <div className="flex flex-wrap gap-x-6 gap-y-2">
            {navigation.legal.map((item) => (
              <Link key={item.name} href={item.href} className="sol-lnk hover:text-linen">
                {item.name}
              </Link>
            ))}
          </div>
        </div>
      </div>
    </footer>
  )
}
