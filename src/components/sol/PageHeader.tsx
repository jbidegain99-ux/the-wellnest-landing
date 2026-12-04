import Image from 'next/image'
import { cn } from '@/lib/utils'

interface PageHeaderProps {
  title: string
  subtitle?: React.ReactNode
  /** Foto a la derecha, se funde hacia el fondo oscuro. Sin personas (regla de José). */
  image?: string
  imageAlt?: string
  /** Posición de la foto (object-position) */
  imagePosition?: string
  children?: React.ReactNode
  className?: string
}

/**
 * Encabezado oscuro de las páginas internas (diseño "Sol"). El Navbar es fijo
 * y transparente sobre este fondo: el `pt-20` deja su espacio.
 */
export function PageHeader({
  title,
  subtitle,
  image,
  imageAlt = '',
  imagePosition = '50% 50%',
  children,
  className,
}: PageHeaderProps) {
  return (
    <header className={cn('relative z-[3] bg-ink text-linen pt-20', className)}>
      {image && (
        <div className="absolute inset-0 overflow-hidden" aria-hidden={imageAlt ? undefined : true}>
          <Image
            src={image}
            alt={imageAlt}
            fill
            priority
            sizes="(max-width: 760px) 100vw, 64vw"
            className="sol-rise object-cover opacity-[.42] md:opacity-100 md:!left-auto md:!w-[64%] [mask-image:none] md:[mask-image:linear-gradient(90deg,transparent_0%,#000_58%)]"
            style={{ objectPosition: imagePosition }}
          />
          <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(13,15,13,.66)_0%,rgba(13,15,13,.12)_36%,rgba(13,15,13,.3)_100%)]" />
        </div>
      )}
      <div className="sol-wrap relative z-[2] pb-[clamp(48px,6vw,92px)] pt-[clamp(30px,4.4vw,66px)]">
        <h1 className="sol-h1 max-w-[11em]">{title}</h1>
        {subtitle && <p className="sol-lead mt-5 max-w-[30em] text-mist">{subtitle}</p>}
        {children}
      </div>
    </header>
  )
}
