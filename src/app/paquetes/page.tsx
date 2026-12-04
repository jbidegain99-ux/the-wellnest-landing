import { prisma } from '@/lib/prisma'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { Info } from 'lucide-react'
import { PageHeader } from '@/components/sol/PageHeader'
import { PackagesGrid } from './PackagesGrid'

export const metadata = {
  title: 'Paquetes de Clases | Wellnest',
  description:
    'Descubre nuestros paquetes de clases flexibles. Usa tus clases en cualquier disciplina: Yoga, Mat Pilates, Pole Fitness, Terapia de Sonido.',
}

// Force dynamic rendering - always fetch fresh data
export const dynamic = 'force-dynamic'
export const revalidate = 0

async function getPackages() {
  const packages = await prisma.package.findMany({
    where: { isActive: true, isHidden: false },
    orderBy: { order: 'asc' },
    select: {
      id: true,
      slug: true,
      name: true,
      subtitle: true,
      shortDescription: true,
      fullDescription: true,
      classCount: true,
      price: true,
      currency: true,
      validityDays: true,
      validityText: true,
      bulletsTop: true,
      bulletsBottom: true,
      originalPrice: true,
      discountPercent: true,
      isShareable: true,
      maxShares: true,
      singlePurchaseOnly: true,
      isFeatured: true,
    },
  })
  return packages
}

export default async function PaquetesPage() {
  const packages = await getPackages()

  // Check which singlePurchaseOnly packages the logged-in user has already purchased
  let purchasedSinglePackageIds: string[] = []
  const session = await getServerSession(authOptions)
  if (session?.user?.id) {
    const singlePurchaseIds = packages.filter(p => p.singlePurchaseOnly).map(p => p.id)
    if (singlePurchaseIds.length > 0) {
      const existingPurchases = await prisma.purchase.findMany({
        where: {
          userId: session.user.id,
          packageId: { in: singlePurchaseIds },
        },
        select: { packageId: true },
      })
      purchasedSinglePackageIds = existingPurchases.map(p => p.packageId)
    }
  }

  return (
    <>
      <PageHeader
        title="Paquetes de clases Wellnest"
        subtitle="Elige el paquete que mejor se adapte a ti. Recuerda: puedes usar tus clases en cualquier disciplina."
        image="/images/sol/sonido-campanas.jpg"
        imagePosition="50% 44%"
      />

      {/* Packages Grid - Client Component for interactivity */}
      <PackagesGrid packages={packages} purchasedSinglePackageIds={purchasedSinglePackageIds} />

      {/* Cómo funcionan */}
      <section className="bg-linen py-[clamp(64px,7.6vw,110px)]">
        <div className="sol-wrap">
          <h2 className="sol-h2">¿Cómo funcionan los paquetes?</h2>
          <div className="mt-[clamp(32px,3.6vw,52px)] grid grid-cols-[repeat(auto-fit,minmax(min(280px,100%),1fr))] gap-x-11 gap-y-7">
            <div>
              <h3 className="border-t border-line-dark pt-[22px] text-xl font-semibold">Flexibilidad total</h3>
              <p className="mt-2 text-[16.5px] text-earthTone">
                Usa tus clases en cualquier disciplina (Yoga, Mat Pilates, Pole Fitness, Terapia de Sonido).
              </p>
            </div>
            <div>
              <h3 className="border-t border-line-dark pt-[22px] text-xl font-semibold">Vigencia clara</h3>
              <p className="mt-2 text-[16.5px] text-earthTone">
                Cada paquete tiene una vigencia específica desde la fecha de compra.
              </p>
            </div>
            <div>
              <h3 className="border-t border-line-dark pt-[22px] text-xl font-semibold">Fácil de usar</h3>
              <p className="mt-2 text-[16.5px] text-earthTone">
                Reserva desde tu perfil y presenta tu código QR al llegar al estudio.
              </p>
            </div>
          </div>
          <p className="mt-9 flex items-start gap-2.5 text-[15.5px] text-foreground">
            <Info className="mt-1 h-[18px] w-[18px] flex-none" strokeWidth={1.75} aria-hidden="true" />
            <span>
              <strong className="font-semibold">Nota:</strong> Las consultas de nutrición requieren pago
              adicional y no están incluidas en los paquetes de clases.
            </span>
          </p>
        </div>
      </section>
    </>
  )
}
