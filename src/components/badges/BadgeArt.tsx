import Image from 'next/image'
import { renderBadgeSvg } from '@/lib/progress/badges/art'
import type { BadgeState } from '@/lib/progress/badges/types'
import { medalImage } from '@/components/badges/medals'

interface BadgeArtProps {
  badge: BadgeState
  /** Por defecto: bloqueada si aún no se ganó. */
  locked?: boolean
  /** Avance 0–1 para el arco de las bloqueadas. */
  progress?: number
  size?: number
  className?: string
  /** Entrada con escala y destello (se desactiva con prefers-reduced-motion). */
  animate?: boolean
  /** Sufijo para los ids del SVG cuando la misma insignia aparece dos veces en la página (ej. `useId()`). */
  idSuffix?: string
  /** Fondo sobre el que va: cambia los colores del arco de avance. */
  tone?: 'light' | 'dark'
}

/** Arco de avance alrededor de la medalla (viewBox 120, radio 50, desde arriba en sentido horario). */
function ProgressArc({ ratio, tone }: { ratio: number; tone: 'light' | 'dark' }) {
  const track = tone === 'dark' ? 'rgba(245,240,232,.16)' : '#E4DACB'
  const arc = tone === 'dark' ? '#D9BC8E' : '#C4A77D'
  const r = Math.min(Math.max(ratio, 0), 0.999)
  const a = r * 2 * Math.PI
  const x = 60 + 50 * Math.sin(a)
  const y = 60 - 50 * Math.cos(a)
  const large = r > 0.5 ? 1 : 0
  return (
    <svg viewBox="0 0 120 120" aria-hidden="true" className="absolute inset-0 h-full w-full">
      <circle cx="60" cy="60" r="50" fill="none" stroke={track} strokeWidth="2.2" />
      <path
        d={`M60 10 A50 50 0 ${large} 1 ${x.toFixed(2)} ${y.toFixed(2)}`}
        fill="none"
        stroke={arc}
        strokeWidth="2.2"
        strokeLinecap="round"
      />
      <circle cx="60" cy="10" r="1.1" fill={arc} />
      <circle cx={x.toFixed(2)} cy={y.toFixed(2)} r="1.1" fill={arc} />
    </svg>
  )
}

/**
 * Medalla de un logro. Usa la ilustración WebP cuando existe (`medals.ts`) y,
 * si no, el SVG de `renderBadgeSvg` (contenido propio, sin datos de usuario).
 * Sin hooks: sirve en componentes de servidor y de cliente.
 */
export function BadgeArt({
  badge,
  locked,
  progress,
  size = 96,
  className,
  animate = false,
  idSuffix,
  tone = 'light',
}: BadgeArtProps) {
  const isLocked = locked ?? badge.earnedAt === null
  const classes = ['relative inline-block shrink-0 leading-none [&>svg]:block [&>svg]:h-full [&>svg]:w-full', animate ? 'badge-art-enter' : '', className ?? '']
    .filter(Boolean)
    .join(' ')
  const label = `${badge.title}, ${isLocked ? 'bloqueado' : 'ganado'}`
  const src = medalImage(badge.id, isLocked)

  if (src) {
    const ratio = isLocked && progress !== undefined ? progress : 0
    const withRing = ratio > 0
    return (
      <span role="img" aria-label={label} className={classes} style={{ width: size, height: size }}>
        <Image
          src={src}
          alt=""
          width={384}
          height={384}
          sizes={`${size}px`}
          draggable={false}
          className="block h-full w-full select-none object-contain"
          style={withRing ? { transform: 'scale(.8)' } : undefined}
        />
        {withRing && <ProgressArc ratio={ratio} tone={tone} />}
      </span>
    )
  }

  const svg = renderBadgeSvg(badge, { locked: isLocked, progress: isLocked ? progress : undefined, size, idSuffix })
  return (
    <span
      role="img"
      aria-label={label}
      className={classes}
      style={{ width: size, height: size }}
      dangerouslySetInnerHTML={{ __html: svg }}
    />
  )
}
