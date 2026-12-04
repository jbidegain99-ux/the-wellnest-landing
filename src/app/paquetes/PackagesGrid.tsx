'use client'

import * as React from 'react'
import { useRouter } from 'next/navigation'
import { useSession } from 'next-auth/react'
import { ArrowRight, Check, Users } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { cn } from '@/lib/utils'

interface Package {
  id: string
  slug: string | null
  name: string
  subtitle: string | null
  shortDescription: string
  fullDescription: string
  classCount: number
  price: number
  originalPrice: number | null
  discountPercent: number | null
  isShareable: boolean
  maxShares: number
  currency: string
  validityDays: number
  validityText: string | null
  bulletsTop: string[]
  bulletsBottom: string[]
  singlePurchaseOnly: boolean
  isFeatured: boolean
}

interface PackagesGridProps {
  packages: Package[]
  purchasedSinglePackageIds?: string[]
}

export function PackagesGrid({ packages, purchasedSinglePackageIds = [] }: PackagesGridProps) {
  const [isAddingToCart, setIsAddingToCart] = React.useState<string | null>(null)
  const { data: session } = useSession()
  const router = useRouter()

  // Format price with currency
  const formatPrice = (price: number, currency: string) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: currency,
      minimumFractionDigits: 2,
    }).format(price)
  }

  // Precio en dos partes (entero y centavos) para mostrar los centavos más pequeños.
  // El texto completo es el mismo que formatPrice.
  const splitPrice = (price: number, currency: string) => {
    const full = formatPrice(price, currency)
    const dot = full.lastIndexOf('.')
    return dot === -1 ? { whole: full, cents: '' } : { whole: full.slice(0, dot), cents: full.slice(dot) }
  }

  // Notas de alcance ("Aplica solo para…", "Combina entre…") se ven como etiqueta de contorno
  const isScopeNote = (text: string) => /\b(solo|combina)\b/i.test(text)

  // Format validity text
  const formatValidity = (days: number, text: string | null) => {
    if (text) return text
    if (days === 1) return '1 día de vigencia'
    return `${days} días de vigencia`
  }

  const [cartError, setCartError] = React.useState<string | null>(null)
  const [claimedSingleIds, setClaimedSingleIds] = React.useState<string[]>([])
  const [claimSuccess, setClaimSuccess] = React.useState<string | null>(null)

  const handleClaimTrial = async (pkg: Package) => {
    if (!session) {
      router.push('/login?redirect=/paquetes')
      return
    }

    setIsAddingToCart(pkg.id)
    setCartError(null)

    try {
      const response = await fetch('/api/packages/claim-trial', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ packageId: pkg.id }),
      })

      const data = await response.json()

      if (response.ok) {
        setClaimedSingleIds(prev => [...prev, pkg.id])
        setClaimSuccess(`Has adquirido "${pkg.name}" exitosamente. Revisa tu email para más detalles.`)
        setTimeout(() => setClaimSuccess(null), 6000)
      } else {
        if (data.code === 'SINGLE_PURCHASE_LIMIT') {
          setClaimedSingleIds(prev => [...prev, pkg.id])
        }
        setCartError(data.error)
      }
    } catch (error) {
      console.error('Error claiming trial:', error)
      setCartError('Error al procesar la solicitud. Intenta de nuevo.')
    } finally {
      setIsAddingToCart(null)
    }
  }

  const handleAddToCart = async (pkg: Package) => {
    if (!session) {
      router.push('/login?redirect=/paquetes')
      return
    }

    setIsAddingToCart(pkg.id)
    setCartError(null)

    try {
      const response = await fetch('/api/cart', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ packageId: pkg.id }),
      })

      if (response.ok) {
        router.push('/carrito')
      } else {
        const data = await response.json()
        if (data.code === 'SINGLE_PURCHASE_LIMIT') {
          setClaimedSingleIds(prev => [...prev, pkg.id])
        }
        // Mostrar SIEMPRE el error para no fallar en silencio.
        setCartError(data.error || 'No pudimos agregar el paquete al carrito. Intenta de nuevo.')
      }
    } catch (error) {
      console.error('Error adding to cart:', error)
      setCartError('No pudimos agregar el paquete al carrito. Revisa tu conexión e intenta de nuevo.')
    } finally {
      setIsAddingToCart(null)
    }
  }

  // Auto-clear cart error after 5s
  React.useEffect(() => {
    if (cartError) {
      const timer = setTimeout(() => setCartError(null), 5000)
      return () => clearTimeout(timer)
    }
  }, [cartError])

  if (packages.length === 0) {
    return (
      <section className="bg-cream py-[clamp(56px,6.4vw,92px)]">
        <div className="sol-wrap">
          <p className="rounded-[28px] border border-line bg-[#FFFDF9] px-6 py-12 text-center text-earthTone">
            No hay paquetes disponibles en este momento.
          </p>
        </div>
      </section>
    )
  }

  return (
    <section className="bg-cream pb-[clamp(64px,7.4vw,108px)] pt-[clamp(56px,6.4vw,92px)]">
      <div className="sol-wrap">
        {claimSuccess && (
          <div role="status" className="sticky top-24 z-10 mb-6 rounded-2xl shadow-sm border border-sage/50 bg-sage-wash p-4 text-center text-sm font-medium text-sage-deep">
            {claimSuccess}
          </div>
        )}
        {cartError && (
          <div role="alert" className="sticky top-24 z-10 mb-6 rounded-2xl shadow-sm border border-red-200 bg-red-50 p-4 text-center text-sm font-medium text-red-800">
            {cartError}
          </div>
        )}
        <div className="grid grid-cols-[repeat(auto-fit,minmax(min(340px,100%),1fr))] gap-4 md:gap-[22px]">
          {packages.map((pkg) => {
            const hasDiscount = pkg.originalPrice && pkg.discountPercent
            const isAlreadyPurchased = pkg.singlePurchaseOnly && (purchasedSinglePackageIds.includes(pkg.id) || claimedSingleIds.includes(pkg.id))
            const isFreeTrial = pkg.price === 0
            const isHot = pkg.isFeatured
            const price = splitPrice(pkg.price, pkg.currency)

            // Build main features from bulletsTop or defaults
            const mainFeatures = pkg.bulletsTop.length > 0
              ? pkg.bulletsTop
              : [
                  `${pkg.classCount} ${pkg.classCount === 1 ? 'clase' : 'clases'}`,
                  formatValidity(pkg.validityDays, pkg.validityText),
                ]

            // Use bulletsBottom for benefits or fallback to shortDescription split
            const benefits = pkg.bulletsBottom.length > 0
              ? pkg.bulletsBottom
              : [pkg.shortDescription]

            const chipFilled = isHot ? 'bg-linen/[.12]' : 'bg-[#F0E8DA]'
            const chipOutline = isHot ? 'border border-linen/40 text-mist' : 'border border-[#C9B48F] text-[#6B5A3C]'

            return (
              <article
                key={pkg.id}
                className={cn(
                  'relative flex w-full flex-col rounded-[28px] border px-[22px] pb-[22px] pt-6 md:px-7 md:pb-7 md:pt-[30px]',
                  isHot ? 'border-ink-700 bg-ink-700 text-linen' : 'border-line bg-[#FFFDF9]'
                )}
              >
                {/* Featured badge */}
                {isHot && (
                  <span className="absolute right-6 top-[26px] inline-flex h-7 items-center rounded-full bg-sand px-3 text-[12.5px] font-bold text-[#241F16]">
                    Más popular
                  </span>
                )}

                <h2 className={cn('text-[23px] font-semibold leading-tight', isHot && 'pr-28')}>
                  {pkg.name}
                </h2>

                {/* Subtitle */}
                {pkg.subtitle && (
                  <p className={cn('mt-1.5 text-[15.5px]', isHot ? 'text-mist-dark' : 'text-earthTone')}>
                    {pkg.subtitle}
                  </p>
                )}

                {/* Price section */}
                <div className="mt-[18px] md:mt-[22px]">
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
                    <p className="text-[46px] font-light leading-none tracking-[-.03em] tabular-nums md:text-[54px]">
                      {price.whole}
                      {price.cents && (
                        <span className="text-2xl font-normal tracking-normal">{price.cents}</span>
                      )}
                    </p>
                    {hasDiscount && (
                      <span className="inline-flex items-center rounded-full bg-sand px-2.5 py-0.5 text-xs font-bold text-[#241F16]">
                        {pkg.discountPercent}% OFF
                      </span>
                    )}
                  </div>
                  {hasDiscount && pkg.originalPrice && (
                    <p className={cn('mt-2 text-sm line-through', isHot ? 'text-mist-muted' : 'text-[#7A6C5F]')}>
                      {formatPrice(pkg.originalPrice, pkg.currency)}
                    </p>
                  )}
                </div>

                {/* Main features + shareable */}
                <div className="mt-4 flex flex-wrap gap-2">
                  {mainFeatures.map((feature, i) => (
                    <span
                      key={i}
                      className={cn(
                        'inline-flex min-h-8 items-center rounded-full px-3 py-1 text-sm font-semibold leading-snug',
                        isScopeNote(feature) ? chipOutline : chipFilled
                      )}
                    >
                      {feature}
                    </span>
                  ))}
                  {pkg.isShareable && (
                    <span className={cn('inline-flex min-h-8 items-center gap-1.5 rounded-full px-3 py-1 text-sm font-semibold leading-snug', chipOutline)}>
                      <Users className="h-3.5 w-3.5 flex-none" aria-hidden="true" />
                      Compartible — lleva un invitado
                    </span>
                  )}
                </div>

                {/* Full Description */}
                <p className={cn('mt-4 text-[15.5px] leading-relaxed md:mt-5', isHot ? 'text-mist-dark' : 'text-earthTone')}>
                  {pkg.fullDescription}
                </p>

                {/* Benefits */}
                <ul
                  className={cn(
                    'mt-4 flex flex-col gap-2 border-t pt-4 text-[15.5px] md:mt-5 md:gap-2.5 md:pt-5',
                    isHot ? 'border-linen/[.16]' : 'border-line'
                  )}
                >
                  {benefits.map((benefit, i) => (
                    <li key={i} className="flex items-start gap-3">
                      <span
                        aria-hidden="true"
                        className={cn(
                          'ml-[5px] mr-[3px] mt-[5px] h-[11px] w-1.5 flex-none rotate-45 border-b-2 border-r-2',
                          isHot ? 'border-sage' : 'border-[#6B7F5E]'
                        )}
                      />
                      <span>{benefit}</span>
                    </li>
                  ))}
                </ul>

                <div className="mt-auto pt-5 md:pt-7">
                  {isAlreadyPurchased ? (
                    /* Already purchased indicator */
                    <div
                      className={cn(
                        'flex h-[52px] items-center justify-center gap-2 rounded-full text-[15.5px] font-semibold',
                        isHot ? 'bg-linen/[.12] text-linen' : 'bg-sage-wash text-sage-deep'
                      )}
                    >
                      <Check className="h-4 w-4" aria-hidden="true" />
                      Ya adquirido
                    </div>
                  ) : isFreeTrial ? (
                    <Button
                      variant={isHot ? 'default' : 'outline'}
                      className={cn('group h-[52px] w-full px-[26px] text-[15.5px]', isHot && 'focus-visible:ring-offset-ink-700')}
                      isLoading={isAddingToCart === pkg.id}
                      onClick={() => handleClaimTrial(pkg)}
                    >
                      Obtener gratis
                      <ArrowRight className="h-[18px] w-[18px] transition-transform duration-300 group-hover:translate-x-1 motion-reduce:transition-none" aria-hidden="true" />
                    </Button>
                  ) : (
                    <Button
                      variant={isHot ? 'default' : 'outline'}
                      className={cn('group h-[52px] w-full px-[26px] text-[15.5px]', isHot && 'focus-visible:ring-offset-ink-700')}
                      isLoading={isAddingToCart === pkg.id}
                      onClick={() => handleAddToCart(pkg)}
                    >
                      Comprar
                      <ArrowRight className="h-[18px] w-[18px] transition-transform duration-300 group-hover:translate-x-1 motion-reduce:transition-none" aria-hidden="true" />
                    </Button>
                  )}
                </div>
              </article>
            )
          })}
        </div>
      </div>
    </section>
  )
}
