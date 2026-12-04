'use client'

import * as React from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useSession, signOut } from 'next-auth/react'
import { Menu, X, User, ShoppingBag } from 'lucide-react'
import { cn } from '@/lib/utils'
import { hidesSiteChrome } from '@/lib/events/routes'
import { MiniProgressRing } from '@/components/progress/MiniProgressRing'
import { useProgressGlance } from '@/components/progress/ProgressGlanceProvider'
import { navbarProgressLabel, weekText } from '@/lib/progress/glanceText'

const navigation = [
  { name: 'Inicio', href: '/' },
  { name: 'Clases', href: '/clases' },
  { name: 'Paquetes', href: '/paquetes' },
  { name: 'Horarios', href: '/horarios' },
  { name: 'Eventos', href: '/eventos' },
  { name: 'Equipo', href: '/equipo' },
  { name: 'Contacto', href: '/contacto' },
]

/**
 * Anillo fino con los minutos activos de la semana alrededor del botón de la
 * usuaria, y un punto arena si hay logros sin ver. Va en posición absoluta sobre
 * el botón: no cambia su tamaño (sin saltos mientras carga). El texto del
 * progreso lleva `descriptionId`: el botón lo usa en aria-describedby, así su
 * nombre accesible queda limpio ("Abrir menú", "Mi cuenta").
 */
function AccountProgressRing({ size, descriptionId }: { size: number; descriptionId: string }) {
  const { glance, loading, unseen } = useProgressGlance()
  if (!glance && !loading) return null
  const ratio = glance ? glance.week.activeMinutes / glance.week.targetMinutes : 0
  return (
    <>
      <MiniProgressRing
        ratio={ratio}
        size={size}
        stroke={2.5}
        trackColor="rgba(245,240,232,.26)"
        arcColor="#B9CCA6"
        className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2"
      />
      {unseen.length > 0 && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute right-px top-px h-[11px] w-[11px] rounded-full bg-sand-light shadow-[0_0_0_2px_#0D0F0D]"
        />
      )}
      {glance && (
        <span id={descriptionId} className="sr-only">
          {navbarProgressLabel(glance, unseen.length)}
        </span>
      )}
    </>
  )
}

/** Panel oscuro de los menús (cuenta y móvil). */
const panelClass =
  'absolute right-0 top-[58px] z-30 flex w-[min(300px,84vw)] flex-col rounded-[22px] border border-linen/15 bg-ink-600 p-2.5 text-linen shadow-[0_24px_50px_-20px_rgba(0,0,0,.6)]'
const panelLinkClass =
  'flex min-h-12 items-center justify-between gap-3 rounded-[14px] px-4 text-[16.5px] font-medium hover:bg-linen/10'

function AccountLinks({ onSignOut }: { onSignOut: () => void }) {
  const { data: session } = useSession()
  const { glance, unseen } = useProgressGlance()
  return (
    <>
      {glance && (
        <div className="px-4 pb-3 pt-2.5 text-sm leading-snug text-mist-dark">
          <strong className="block text-[15.5px] font-semibold text-linen">{weekText(glance)}</strong>
          Minutos activos de lunes a domingo
        </div>
      )}
      <Link href="/perfil" className={panelLinkClass}>Mi perfil</Link>
      <Link href="/perfil/progreso" className={panelLinkClass}>Mi progreso</Link>
      <Link href="/perfil/logros" className={panelLinkClass}>
        Mis logros
        {unseen.length > 0 && (
          <span className="rounded-full bg-sand-light px-2.5 py-0.5 text-[12.5px] font-semibold text-ink-700">
            {unseen.length === 1 ? '1 nuevo' : `${unseen.length} nuevos`}
          </span>
        )}
      </Link>
      <Link href="/reservar" className={panelLinkClass}>Reservar clases</Link>
      <Link href="/carrito" className={panelLinkClass}>Carrito</Link>
      {session?.user?.role === 'ADMIN' && (
        <Link href="/admin" className={panelLinkClass}>Panel admin</Link>
      )}
      <div className="mx-4 my-2 h-px bg-linen/15" />
      <button type="button" onClick={onSignOut} className={cn(panelLinkClass, 'w-full text-left')}>
        Cerrar sesión
      </button>
    </>
  )
}

export function Navbar() {
  const [isOpen, setIsOpen] = React.useState(false)
  const [isScrolled, setIsScrolled] = React.useState(false)
  const [isUserMenuOpen, setIsUserMenuOpen] = React.useState(false)
  const pathname = usePathname()
  const { data: session, status } = useSession()
  const { glance } = useProgressGlance()
  const accountProgressId = React.useId()
  const menuProgressId = React.useId()
  const accountRef = React.useRef<HTMLDivElement>(null)
  const menuRef = React.useRef<HTMLDivElement>(null)

  // Sin navbar público en el admin (tiene su layout) ni en las páginas del evento
  const isAdminRoute = hidesSiteChrome(pathname)

  React.useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 20)
    handleScroll()
    window.addEventListener('scroll', handleScroll, { passive: true })
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  React.useEffect(() => {
    setIsOpen(false)
    setIsUserMenuOpen(false)
  }, [pathname])

  // Cierra los paneles al hacer clic fuera o con Escape
  React.useEffect(() => {
    if (!isOpen && !isUserMenuOpen) return
    const onPointer = (e: MouseEvent) => {
      const t = e.target as Node
      if (accountRef.current?.contains(t) || menuRef.current?.contains(t)) return
      setIsOpen(false)
      setIsUserMenuOpen(false)
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsOpen(false)
        setIsUserMenuOpen(false)
      }
    }
    document.addEventListener('mousedown', onPointer)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('mousedown', onPointer)
      document.removeEventListener('keydown', onKey)
    }
  }, [isOpen, isUserMenuOpen])

  if (isAdminRoute) {
    return null
  }

  const isHomePage = pathname === '/'
  const isActive = (href: string) => (href === '/' ? pathname === '/' : pathname?.startsWith(href))
  const handleSignOut = () => signOut()

  return (
    <nav
      aria-label="Principal"
      className={cn(
        'fixed left-0 right-0 top-0 z-50 text-linen transition-colors duration-300',
        // Transparente solo sobre la foto del inicio; en el resto, el mismo negro del
        // encabezado (así también se lee en páginas con fondo claro, como login o carrito)
        isHomePage && !isScrolled
          ? 'bg-transparent'
          : 'bg-ink/95 shadow-[0_1px_0_rgba(245,240,232,.08)] backdrop-blur-sm'
      )}
    >
      <div className="sol-wrap flex h-20 items-center justify-between gap-6">
        <Link href="/" aria-label="wellnest, ir al inicio" className="text-[27px] leading-none tracking-[0.12em]">
          wellnest.
        </Link>

        {/* Enlaces de escritorio */}
        <div className="hidden items-center gap-[30px] text-[15.5px] font-medium lg:flex">
          {navigation.map((item) => (
            <Link
              key={item.name}
              href={item.href}
              aria-current={isActive(item.href) ? 'page' : undefined}
              className={cn('sol-lnk', isActive(item.href) && 'text-sand')}
            >
              {item.name}
            </Link>
          ))}
        </div>

        <div className="flex items-center gap-2 lg:gap-[22px]">
          {status === 'loading' ? (
            <div className="hidden h-[46px] w-28 animate-pulse rounded-full bg-linen/10 lg:block" />
          ) : session ? (
            <div className="hidden items-center gap-2 lg:flex">
              <Link
                href="/carrito"
                aria-label="Carrito"
                className="flex h-[46px] w-[46px] items-center justify-center rounded-full transition-colors hover:bg-linen/10"
              >
                <ShoppingBag className="h-[21px] w-[21px]" strokeWidth={1.6} aria-hidden="true" />
              </Link>
              <div className="relative" ref={accountRef}>
                <button
                  type="button"
                  onClick={() => setIsUserMenuOpen((v) => !v)}
                  aria-label="Mi cuenta"
                  aria-haspopup="true"
                  aria-expanded={isUserMenuOpen}
                  aria-describedby={glance ? accountProgressId : undefined}
                  className="relative flex h-[46px] w-[46px] items-center justify-center rounded-full transition-colors hover:bg-linen/10"
                >
                  <User className="h-[21px] w-[21px]" strokeWidth={1.6} aria-hidden="true" />
                  <AccountProgressRing size={46} descriptionId={accountProgressId} />
                </button>
                {isUserMenuOpen && (
                  <div className={panelClass}>
                    <div className="px-4 pb-1 pt-2">
                      <p className="truncate text-[15.5px] font-semibold">{session.user?.name}</p>
                      <p className="truncate text-[13.5px] text-mist-dark">{session.user?.email}</p>
                    </div>
                    <div className="mx-4 my-2 h-px bg-linen/15" />
                    <AccountLinks onSignOut={handleSignOut} />
                  </div>
                )}
              </div>
            </div>
          ) : (
            <>
              <Link href="/login" className="sol-lnk hidden text-[15.5px] font-medium lg:inline">
                Iniciar sesión
              </Link>
              <Link href="/registro" className="sol-btn sol-btn-sm sol-btn-sage">
                Registrarse
              </Link>
            </>
          )}

          {/* Menú móvil */}
          <div className="relative lg:hidden" ref={menuRef}>
            <button
              type="button"
              onClick={() => setIsOpen((v) => !v)}
              aria-label={isOpen ? 'Cerrar menú' : 'Abrir menú'}
              aria-expanded={isOpen}
              aria-describedby={session && glance ? menuProgressId : undefined}
              className={cn(
                'relative flex h-[46px] w-[46px] items-center justify-center rounded-full',
                !session && 'border border-linen/50'
              )}
            >
              {isOpen ? <X className="h-5 w-5" aria-hidden="true" /> : <Menu className="h-5 w-5" aria-hidden="true" />}
              {session && <AccountProgressRing size={46} descriptionId={menuProgressId} />}
            </button>
            {isOpen && (
              <div className={cn(panelClass, 'max-h-[calc(100vh-96px)] overflow-y-auto')}>
                {navigation.map((item) => (
                  <Link
                    key={item.name}
                    href={item.href}
                    aria-current={isActive(item.href) ? 'page' : undefined}
                    className={cn(panelLinkClass, isActive(item.href) && 'text-sand')}
                  >
                    {item.name}
                  </Link>
                ))}
                <div className="mx-4 my-2 h-px bg-linen/15" />
                {session ? (
                  <AccountLinks onSignOut={handleSignOut} />
                ) : (
                  <Link href="/login" className={panelLinkClass}>Iniciar sesión</Link>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </nav>
  )
}
