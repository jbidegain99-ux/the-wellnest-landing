import { cn } from '@/lib/utils'

interface AccountHeaderProps {
  title: string
  subtitle?: React.ReactNode
  /** Contenido extra dentro de la franja oscura (botones, reto, recientes…). */
  children?: React.ReactNode
  className?: string
}

/**
 * Título de una página de la cuenta: sigue la franja oscura de las pestañas
 * (el layout de (dashboard) pone el menú y las pestañas encima).
 */
export function AccountHeader({ title, subtitle, children, className }: AccountHeaderProps) {
  return (
    <header className={cn('relative z-[2] overflow-hidden bg-ink text-linen', className)}>
      <div className="sol-wrap pb-[clamp(34px,4.4vw,60px)] pt-[clamp(30px,4.4vw,64px)]">
        <h1 className="text-[clamp(40px,4.7vw,70px)] font-light leading-[1.06] tracking-[-0.022em] [text-wrap:balance]">
          {title}
        </h1>
        {subtitle && (
          <p className="mt-4 max-w-[30em] text-[clamp(17px,1.35vw,19.5px)] leading-[1.55] text-mist [text-wrap:pretty]">
            {subtitle}
          </p>
        )}
        {children}
      </div>
    </header>
  )
}

/** Cuerpo crema de una página de la cuenta. */
export function AccountBody({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <div className={cn('sol-wrap pb-[clamp(64px,8vw,104px)] pt-[clamp(32px,4.4vw,64px)]', className)}>{children}</div>
  )
}
