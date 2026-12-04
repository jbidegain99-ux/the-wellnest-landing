import Link from 'next/link'
import { Eye, EyeOff } from 'lucide-react'
import { cn } from '@/lib/utils'

/**
 * Piezas de presentación compartidas por login, registro y recuperación de
 * contraseña (diseño "Sol"). Solo estilos: la lógica vive en cada página.
 */

/** Fondo crema; deja el espacio del Navbar fijo de 80 px. */
export function AuthShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen items-start justify-center bg-cream px-[5.5%] pb-[clamp(56px,8vw,110px)] pt-[calc(80px+clamp(36px,6vw,80px))] text-foreground">
      {children}
    </div>
  )
}

export function AuthBrand() {
  return (
    <Link
      href="/"
      aria-label="wellnest, ir al inicio"
      className="inline-block rounded-lg text-[27px] leading-none tracking-[.12em] text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sand focus-visible:ring-offset-4 focus-visible:ring-offset-cream"
    >
      wellnest.
    </Link>
  )
}

export function AuthIntro({ title, subtitle }: { title: string; subtitle?: string }) {
  return (
    <div className="mb-8 text-center">
      <AuthBrand />
      <h1 className="mt-7 text-[clamp(30px,3.2vw,40px)] font-light leading-[1.1] tracking-[-0.02em] [text-wrap:balance]">
        {title}
      </h1>
      {subtitle && <p className="mx-auto mt-3 max-w-[26em] text-earthTone [text-wrap:pretty]">{subtitle}</p>}
    </div>
  )
}

export const authCardClass =
  'rounded-[32px] border border-line bg-[#FFFDF9] p-[clamp(24px,3.4vw,40px)] shadow-[0_28px_60px_-40px_rgba(69,60,52,.45)]'

export const authLabelClass = 'mb-2 block text-[14.5px] font-semibold text-foreground'

/** Clases para `<Input className>`: borde `line`, radio grande, foco `sand`. */
export function authFieldClass(hasError = false): string {
  return cn(
    'h-[52px] rounded-2xl bg-cream text-base text-foreground placeholder:text-[#8B7E72] focus:ring-2',
    hasError ? 'focus:ring-[#C17E7E]/30' : 'border-line-dark focus:border-sand focus:ring-sand/40'
  )
}

export const authLinkClass =
  'font-semibold text-sage-deep underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sand rounded'

export const authErrorClass = 'mb-6 rounded-2xl border border-[#E7C9C4] bg-[#F7E9E7] p-4 text-sm text-[#8A3F3F]'

export const authNoticeClass = 'mb-6 rounded-2xl bg-sage-wash p-4 text-sm text-sage-ink'

export const authSubmitClass = 'h-[52px] w-full text-base'

/** Botón ver/ocultar contraseña, centrado en el campo de 52 px. */
export function PasswordToggle({ shown, onToggle }: { shown: boolean; onToggle: () => void }) {
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-label={shown ? 'Ocultar contraseña' : 'Mostrar contraseña'}
      aria-pressed={shown}
      className="absolute right-2 top-0 flex h-[52px] w-10 items-center justify-center rounded-xl text-[#8B7E72] hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sand"
    >
      {shown ? <EyeOff className="h-5 w-5" aria-hidden="true" /> : <Eye className="h-5 w-5" aria-hidden="true" />}
    </button>
  )
}

/** Círculo con ícono para los estados de éxito/error. */
export function AuthStatusIcon({ tone, children }: { tone: 'ok' | 'error'; children: React.ReactNode }) {
  return (
    <div
      className={cn(
        'mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-full',
        tone === 'ok' ? 'bg-sage-wash text-sage-deep' : 'bg-[#F7E9E7] text-[#A85C5C]'
      )}
      aria-hidden="true"
    >
      {children}
    </div>
  )
}

/** Esqueleto de carga para los Suspense de login y reset-password. */
export function AuthSkeleton() {
  return (
    <div className="w-full max-w-md text-center">
      <span className="text-[27px] leading-none tracking-[.12em] text-foreground">wellnest.</span>
      <div className={cn(authCardClass, 'mt-8')}>
        <div className="space-y-4 motion-safe:animate-pulse">
          <div className="mx-auto h-6 w-3/4 rounded-full bg-line" />
          <div className="h-[52px] w-full rounded-2xl bg-line" />
          <div className="h-[52px] w-full rounded-2xl bg-line" />
        </div>
      </div>
    </div>
  )
}
