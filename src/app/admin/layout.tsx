'use client'

import * as React from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useSession } from 'next-auth/react'
import { redirect } from 'next/navigation'
import {
  LayoutDashboard,
  Package,
  Calendar,
  Users,
  UserCheck,
  Tag,
  Settings,
  Menu,
  X,
  ArrowLeft,
  Image,
  RefreshCcw,
  ScanLine,
  Ticket,
  Shapes,
  DollarSign,
  Target,
  Landmark,
  Sparkles,
} from 'lucide-react'
import { cn } from '@/lib/utils'

const navigation = [
  { name: 'Dashboard', href: '/admin', icon: LayoutDashboard },
  { name: 'Paquetes', href: '/admin/paquetes', icon: Package },
  { name: 'Horarios', href: '/admin/horarios', icon: Calendar },
  { name: 'Disciplinas', href: '/admin/disciplinas', icon: Shapes },
  { name: 'Asistencias', href: '/admin/asistencias', icon: ScanLine },
  { name: 'Eventos', href: '/admin/eventos', icon: Ticket },
  { name: 'Ventas', href: '/admin/ventas', icon: DollarSign },
  { name: 'Finanzas', href: '/admin/finanzas', icon: Landmark },
  { name: 'Sesiones Privadas', href: '/admin/sesiones-privadas', icon: Sparkles },
  { name: 'Oportunidades', href: '/admin/oportunidades', icon: Target },
  { name: 'Usuarios', href: '/admin/usuarios', icon: Users },
  { name: 'Instructores', href: '/admin/instructores', icon: UserCheck },
  { name: 'Promociones', href: '/admin/promociones', icon: Tag },
  { name: 'Reembolsos', href: '/admin/reembolsos', icon: RefreshCcw },
  { name: 'Brand Assets', href: '/admin/assets', icon: Image },
  { name: 'Configuración', href: '/admin/configuracion', icon: Settings },
]

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const { data: session, status } = useSession()
  const pathname = usePathname()
  const [sidebarOpen, setSidebarOpen] = React.useState(false)

  if (status === 'loading') {
    return (
      <div className="min-h-screen flex items-center justify-center bg-cream">
        <div className="animate-spin h-8 w-8 border-2 border-sage-deep border-t-transparent rounded-full motion-reduce:animate-none" />
      </div>
    )
  }

  if (!session || session.user?.role !== 'ADMIN') {
    redirect('/')
  }

  return (
    <div className="min-h-screen bg-cream text-foreground">
      {/* Mobile header */}
      <div className="lg:hidden fixed top-0 left-0 right-0 z-50 bg-ink-800 text-linen border-b border-linen/10">
        <div className="flex items-center justify-between h-16 px-4">
          <Link
            href="/"
            className="flex items-center gap-2 text-sm text-mist-dark hover:text-linen transition-colors rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sand"
          >
            <ArrowLeft className="h-4 w-4" strokeWidth={1.6} />
            <span>Volver al sitio</span>
          </Link>
          <span className="font-logo text-lg tracking-[0.12em] text-linen" aria-hidden="true">
            wellnest.
          </span>
          <button
            onClick={() => setSidebarOpen(!sidebarOpen)}
            aria-label={sidebarOpen ? 'Cerrar menú' : 'Abrir menú'}
            aria-expanded={sidebarOpen}
            className="h-10 w-10 flex items-center justify-center rounded-full text-linen hover:bg-linen/10 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sand"
          >
            {sidebarOpen ? (
              <X className="h-5 w-5" strokeWidth={1.6} />
            ) : (
              <Menu className="h-5 w-5" strokeWidth={1.6} />
            )}
          </button>
        </div>
      </div>

      {/* Sidebar */}
      <aside
        className={cn(
          'fixed inset-y-0 left-0 z-40 w-64 bg-ink-800 text-linen transform transition-transform duration-300 motion-reduce:transition-none lg:translate-x-0',
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        )}
      >
        <div className="flex flex-col h-full pt-16 lg:pt-0">
          {/* Logo */}
          <div className="px-7 pt-8 pb-6">
            <Link
              href="/admin"
              className="inline-block rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sand"
            >
              <span className="font-logo text-[26px] font-normal tracking-[0.12em] text-linen">
                wellnest.
              </span>
            </Link>
            <p className="mt-1.5 text-[11px] font-semibold tracking-[0.2em] uppercase text-sand">
              Panel de administración
            </p>
          </div>

          {/* Navigation */}
          <nav className="flex-1 px-3 pb-4 space-y-0.5 overflow-y-auto [scrollbar-width:thin] [scrollbar-color:rgba(245,240,232,0.15)_transparent]">
            {navigation.map((item) => {
              const Icon = item.icon
              const isActive =
                pathname === item.href ||
                (item.href !== '/admin' && pathname.startsWith(item.href))

              return (
                <Link
                  key={item.name}
                  href={item.href}
                  onClick={() => setSidebarOpen(false)}
                  aria-current={isActive ? 'page' : undefined}
                  className={cn(
                    'relative flex items-center gap-3 pl-5 pr-4 py-2.5 rounded-xl text-[14.5px] font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sand',
                    isActive
                      ? 'bg-linen/10 text-linen'
                      : 'text-mist-dark hover:bg-linen/[0.06] hover:text-linen'
                  )}
                >
                  {isActive && (
                    <span
                      aria-hidden="true"
                      className="absolute left-1.5 top-1/2 -translate-y-1/2 h-5 w-[3px] rounded-full bg-sand"
                    />
                  )}
                  <Icon
                    className={cn('h-[18px] w-[18px] flex-none', isActive ? 'text-sand' : 'text-mist-muted')}
                    strokeWidth={1.6}
                  />
                  {item.name}
                </Link>
              )
            })}
          </nav>

          {/* Footer */}
          <div className="px-7 py-5 border-t border-linen/10">
            <Link
              href="/"
              className="flex items-center gap-2 text-sm text-mist-dark hover:text-linen transition-colors rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sand"
            >
              <ArrowLeft className="h-4 w-4" strokeWidth={1.6} />
              Volver al sitio
            </Link>
          </div>
        </div>
      </aside>

      {/* Backdrop */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-30 bg-ink/60 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Main content */}
      <main className="lg:ml-64 min-h-screen pt-16 lg:pt-0">
        <div className="px-5 py-7 sm:px-6 lg:px-10 lg:py-10">{children}</div>
      </main>
    </div>
  )
}
