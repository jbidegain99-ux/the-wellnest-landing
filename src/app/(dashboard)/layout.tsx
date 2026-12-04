'use client'

import * as React from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useSession, signOut } from 'next-auth/react'
import { redirect } from 'next/navigation'
import { LogOut } from 'lucide-react'
import { cn } from '@/lib/utils'

interface NavBadges {
  activePaquetes: number
  proximasReservas: number
  listaEspera: number
}

const navigation = [
  { name: 'Mi perfil', href: '/perfil', badgeKey: null },
  { name: 'Mi progreso', href: '/perfil/progreso', badgeKey: null },
  { name: 'Mis logros', href: '/perfil/logros', badgeKey: null },
  { name: 'Mis paquetes', href: '/perfil/paquetes', badgeKey: 'activePaquetes' as const },
  { name: 'Sesión privada', href: '/perfil/sesion-privada', badgeKey: null },
  { name: 'Próximas reservas', href: '/perfil/reservas', badgeKey: 'proximasReservas' as const },
  { name: 'Lista de espera', href: '/perfil/espera', badgeKey: 'listaEspera' as const },
  { name: 'Historial', href: '/perfil/historial', badgeKey: null },
  // 'Mis Invitaciones' (programa de referidos) eliminado por decisión de
  // negocio 2026-06-10: no habrá promoción de referidos. El modelo Referral
  // queda en el schema solo como dato histórico.
]

function isActiveTab(pathname: string, href: string): boolean {
  if (href === '/perfil') return pathname === '/perfil'
  return pathname === href || pathname.startsWith(`${href}/`)
}

/** Pestañas de la cuenta, en la franja oscura bajo el menú principal. */
function AccountTabs({ pathname, badges }: { pathname: string; badges: NavBadges | null }) {
  const activeRef = React.useRef<HTMLAnchorElement>(null)

  // En móvil la fila se desplaza: la pestaña actual queda a la vista.
  React.useEffect(() => {
    activeRef.current?.scrollIntoView({ block: 'nearest', inline: 'nearest' })
  }, [pathname])

  return (
    <div className="relative z-[3] bg-ink pt-20 text-linen">
      <nav
        aria-label="Mi cuenta"
        className="mx-auto flex w-full gap-x-6 overflow-x-auto border-t border-linen/[.14] px-[5.5%] [scrollbar-width:none] md:w-[min(1240px,89%)] md:gap-x-[30px] md:px-0 [&::-webkit-scrollbar]:hidden"
      >
        {navigation.map((item) => {
          const active = isActiveTab(pathname, item.href)
          const count = item.badgeKey && badges ? badges[item.badgeKey] : 0
          return (
            <Link
              key={item.href}
              href={item.href}
              ref={active ? activeRef : undefined}
              aria-current={active ? 'page' : undefined}
              className={cn(
                'inline-flex min-h-[56px] flex-none items-center gap-2 whitespace-nowrap border-b-2 text-[15px] transition-colors duration-200',
                'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-sand',
                active
                  ? 'border-sand font-semibold text-linen'
                  : 'border-transparent font-medium text-mist-dark hover:text-linen'
              )}
            >
              {item.name}
              {count > 0 && (
                <span className="inline-flex h-[21px] min-w-[21px] items-center justify-center rounded-full bg-linen/[.16] px-1.5 text-[12.5px] font-semibold text-linen">
                  {count}
                </span>
              )}
            </Link>
          )
        })}
        <button
          type="button"
          onClick={() => signOut({ callbackUrl: '/' })}
          className={cn(
            'inline-flex min-h-[56px] flex-none items-center gap-2 whitespace-nowrap border-b-2 border-transparent text-[15px] font-medium text-mist-dark transition-colors duration-200 hover:text-linen md:ml-auto',
            'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-sand'
          )}
        >
          <LogOut className="h-4 w-4" aria-hidden="true" />
          Cerrar sesión
        </button>
      </nav>
    </div>
  )
}

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const { data: session, status } = useSession()
  const pathname = usePathname()
  const [badges, setBadges] = React.useState<NavBadges | null>(null)

  React.useEffect(() => {
    if (status !== 'authenticated') return

    fetch('/api/user/nav-badges')
      .then((res) => {
        if (res.ok) return res.json()
        return null
      })
      .then((data) => {
        if (data) setBadges(data)
      })
      .catch(() => {
        // Silently ignore badge fetch errors
      })
  }, [status])

  if (status === 'loading') {
    return (
      <div className="min-h-screen flex items-center justify-center bg-cream" role="status">
        <div className="animate-spin h-8 w-8 border-4 border-sage-deep border-t-transparent rounded-full" aria-hidden="true" />
        <span className="sr-only">Cargando…</span>
      </div>
    )
  }

  if (!session) {
    redirect('/login?redirect=/perfil')
  }

  const isAccount = pathname === '/perfil' || pathname.startsWith('/perfil/')

  // Reservar, carrito y checkout: sin pestañas de cuenta, con su contenedor de siempre.
  if (!isAccount) {
    return (
      <div className="min-h-screen bg-cream pt-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <main className="min-w-0">{children}</main>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-cream text-foreground">
      <AccountTabs pathname={pathname} badges={badges} />
      <main className="min-w-0">{children}</main>
    </div>
  )
}
