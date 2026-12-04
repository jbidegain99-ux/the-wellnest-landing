'use client'

import * as React from 'react'
import Link from 'next/link'
import { useSearchParams, useRouter } from 'next/navigation'
import { Package, Calendar, AlertCircle, ArrowRight, Loader2, CheckCircle2, X, Users, Sparkles, Clock } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { formatDate, getDaysRemaining } from '@/lib/utils'
import { AccountBody, AccountHeader } from '@/components/dashboard/AccountHeader'

interface SharedWith {
  userName: string | null
  isOriginal: boolean
}

interface Purchase {
  id: string
  packageId: string
  packageName: string
  classesTotal: number
  classesRemaining: number
  classesUsed: number
  expiresAt: string
  purchasedAt: string
  status: string
  isPrivate?: boolean
  isShared?: boolean
  isChild?: boolean
  sharedByName?: string | null
  sharedWith?: SharedWith[]
  // Bundle metadata
  bundleGroupId?: string | null
  bundleParentPackageId?: string | null
  bundleParentName?: string | null
  bundleParentClassCount?: number | null
  disciplineName?: string | null
}

interface BundleGroup {
  kind: 'bundle'
  groupId: string
  parentName: string
  parentClassCount: number
  expiresAt: string
  children: Array<{
    purchaseId: string
    disciplineName: string
    remaining: number
    total: number
  }>
}

interface SinglePurchase {
  kind: 'single'
  purchase: Purchase
}

type GroupedItem = BundleGroup | SinglePurchase

function groupActivePurchases(purchases: Purchase[]): GroupedItem[] {
  const grouped: GroupedItem[] = []
  const bundleMap = new Map<string, BundleGroup>()

  for (const p of purchases) {
    if (p.bundleGroupId && p.bundleParentName) {
      let bundle = bundleMap.get(p.bundleGroupId)
      if (!bundle) {
        bundle = {
          kind: 'bundle',
          groupId: p.bundleGroupId,
          parentName: p.bundleParentName,
          parentClassCount: p.bundleParentClassCount ?? 0,
          expiresAt: p.expiresAt,
          children: [],
        }
        bundleMap.set(p.bundleGroupId, bundle)
        grouped.push(bundle)
      }
      bundle.children.push({
        purchaseId: p.id,
        disciplineName: p.disciplineName ?? p.packageName,
        remaining: p.classesRemaining,
        total: p.classesTotal,
      })
    } else {
      grouped.push({ kind: 'single', purchase: p })
    }
  }
  return grouped
}

interface PurchasesData {
  activePurchases: Purchase[]
  historyPurchases: Purchase[]
  totalActive: number
  totalClassesRemaining: number
}

export default function PaquetesPage() {
  return (
    <React.Suspense fallback={
      <>
        <AccountHeader title="Mis paquetes" />
        <div className="flex items-center justify-center py-20" role="status">
          <Loader2 className="h-8 w-8 animate-spin text-sage-deep" aria-hidden="true" />
          <span className="sr-only">Cargando…</span>
        </div>
      </>
    }>
      <PaquetesContent />
    </React.Suspense>
  )
}

interface PrivateSessionRequestSummary {
  id: string
  status: 'PENDING' | 'CONFIRMED' | 'REJECTED' | 'CANCELLED'
  purchase: { id: string }
}

function PaquetesContent() {
  const searchParams = useSearchParams()
  const router = useRouter()
  const [data, setData] = React.useState<PurchasesData | null>(null)
  const [privateRequests, setPrivateRequests] = React.useState<PrivateSessionRequestSummary[]>([])
  const [isLoading, setIsLoading] = React.useState(true)
  const [error, setError] = React.useState<string | null>(null)
  const [showSuccessToast, setShowSuccessToast] = React.useState(false)

  // Check for payment success query param
  React.useEffect(() => {
    if (searchParams.get('payment') === 'success') {
      setShowSuccessToast(true)
      // Clean up URL
      router.replace('/perfil/paquetes', { scroll: false })
      // Auto-hide after 3 seconds
      const timer = setTimeout(() => {
        setShowSuccessToast(false)
      }, 3000)
      return () => clearTimeout(timer)
    }
  }, [searchParams, router])

  React.useEffect(() => {
    const fetchAll = async () => {
      try {
        const [purchasesRes, requestsRes] = await Promise.all([
          fetch('/api/user/purchases'),
          fetch('/api/private-sessions'),
        ])
        if (!purchasesRes.ok) {
          throw new Error('Error al cargar los paquetes')
        }
        const result = await purchasesRes.json()
        setData(result)
        if (requestsRes.ok) {
          const r = await requestsRes.json()
          setPrivateRequests(r.requests || [])
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Error desconocido')
      } finally {
        setIsLoading(false)
      }
    }

    fetchAll()
  }, [])

  if (isLoading) {
    return (
      <>
        <AccountHeader title="Mis paquetes" />
        <div className="flex items-center justify-center py-20" role="status">
          <Loader2 className="h-8 w-8 animate-spin text-sage-deep" aria-hidden="true" />
          <span className="sr-only">Cargando…</span>
        </div>
      </>
    )
  }

  if (error) {
    return (
      <>
        <AccountHeader title="Mis paquetes" />
        <div className="text-center px-4 py-20">
          <AlertCircle className="h-12 w-12 mx-auto text-red-500 mb-4" aria-hidden="true" />
          <p className="text-earthTone">{error}</p>
          <Button onClick={() => window.location.reload()} className="mt-4">
            Reintentar
          </Button>
        </div>
      </>
    )
  }

  const activePurchases = data?.activePurchases || []
  const historyPurchases = data?.historyPurchases || []

  return (
    <>
      <AccountHeader title="Mis paquetes" subtitle="Administra tus paquetes de clases.">
        <Link href="/paquetes" className="sol-btn sol-btn-md sol-btn-sage focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sand focus-visible:ring-offset-2 focus-visible:ring-offset-ink mt-7 max-sm:w-full">
          <Package className="h-[18px] w-[18px]" aria-hidden="true" />
          Comprar paquete
        </Link>
      </AccountHeader>
      <AccountBody className="space-y-8">
      {/* Success Toast */}
      {showSuccessToast && (
        <div className="fixed top-4 right-4 z-50 animate-in slide-in-from-top-2 fade-in duration-300">
          <div className="bg-white border border-primary/20 shadow-lg rounded-xl p-4 flex items-center gap-3 min-w-[320px]">
            <div className="w-10 h-10 rounded-full bg-sage-wash flex items-center justify-center flex-shrink-0">
              <CheckCircle2 className="h-6 w-6 text-sage-deep" />
            </div>
            <div className="flex-1">
              <p className="font-semibold text-foreground">Pago exitoso</p>
              <p className="text-sm text-earthTone">Tu paquete ha sido activado</p>
            </div>
            <button
              onClick={() => setShowSuccessToast(false)}
              className="p-1 hover:bg-beige rounded-full transition-colors"
            >
              <X className="h-4 w-4 text-[#A89C8A]" />
            </button>
          </div>
        </div>
      )}


      {/* Private Flow CTA — shown when user has at least one active private package.
          Banner content reflects whether a request is already in flight. */}
      {(() => {
        const privatePurchases = activePurchases.filter((p) => p.isPrivate)
        if (privatePurchases.length === 0) return null

        const activeRequest = privateRequests.find(
          (r) =>
            (r.status === 'PENDING' || r.status === 'CONFIRMED') &&
            privatePurchases.some((p) => p.id === r.purchase.id)
        )

        const isPending = activeRequest?.status === 'PENDING'
        const isConfirmed = activeRequest?.status === 'CONFIRMED'

        const Icon = isPending ? Clock : Sparkles
        const title = isPending
          ? 'Solicitud pendiente'
          : isConfirmed
          ? 'Sesión privada confirmada'
          : 'Tienes una sesión privada disponible'
        const subtitle = isPending
          ? 'Estamos coordinando tu sesión. Te avisaremos por correo cuando esté confirmada.'
          : isConfirmed
          ? 'Revisa los detalles de tu próxima sesión 1:1.'
          : 'Solicita tu sesión 1:1 con disciplina, instructor y horario a medida.'

        return (
          <Link
            href="/perfil/sesion-privada"
            className="block rounded-[22px] border border-primary/30 bg-gradient-to-r from-primary/5 to-beige p-5 hover:shadow-md transition-all"
          >
            <div className="flex items-center justify-between gap-4">
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-full bg-sage-wash flex items-center justify-center flex-shrink-0">
                  <Icon className="h-5 w-5 text-sage-deep" />
                </div>
                <div>
                  <p className="font-semibold text-foreground">{title}</p>
                  <p className="text-sm text-earthTone mt-0.5">{subtitle}</p>
                </div>
              </div>
              <ArrowRight className="h-5 w-5 text-sage-deep flex-shrink-0" />
            </div>
          </Link>
        )
      })()}

      {/* Active Packages */}
      <section>
        <h2 className="text-[22px] font-medium leading-tight tracking-[-0.01em] text-foreground mb-4">
          Paquetes Activos
        </h2>

        {activePurchases.length === 0 ? (
          <Card>
            <CardContent className="py-12 text-center">
              <Package className="h-12 w-12 mx-auto text-[#A89C8A] mb-4" />
              <h3 className="font-medium text-foreground mb-2">
                No tienes paquetes activos
              </h3>
              <p className="text-earthTone mb-6">
                Compra un paquete para empezar a reservar clases
              </p>
              <Link href="/paquetes">
                <Button>Ver Paquetes</Button>
              </Link>
            </CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {groupActivePurchases(activePurchases).map((item) => {
              if (item.kind === 'bundle') {
                const expiresDate = new Date(item.expiresAt)
                const daysRemaining = getDaysRemaining(expiresDate)
                const totalRemaining = item.children.reduce((s, c) => s + c.remaining, 0)
                const isLowClasses = totalRemaining <= 2
                const isExpiringSoon = daysRemaining <= 7
                return (
                  <Card key={item.groupId} className="overflow-hidden">
                    <div className="h-2 bg-primary" />
                    <CardHeader>
                      <div className="flex justify-between items-start">
                        <CardTitle>{item.parentName}</CardTitle>
                        <Badge variant="success">Activo</Badge>
                      </div>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div className="space-y-2">
                        {item.children.map((c) => (
                          <div key={c.purchaseId}>
                            <div className="flex justify-between text-sm mb-1">
                              <span className="text-foreground">{c.disciplineName}</span>
                              <span className="font-medium">
                                {c.remaining} / {c.total}
                              </span>
                            </div>
                            <div className="h-1.5 bg-beige rounded-full overflow-hidden">
                              <div
                                className="h-full bg-sage-deep rounded-full transition-all"
                                style={{ width: `${(c.remaining / c.total) * 100}%` }}
                              />
                            </div>
                          </div>
                        ))}
                      </div>

                      <div className="flex justify-between text-sm pt-2 border-t border-line">
                        <span className="text-earthTone">Total clases restantes</span>
                        <span className="font-medium">
                          {totalRemaining} de {item.parentClassCount}
                        </span>
                      </div>

                      <div className="flex items-center gap-2 text-sm">
                        <Calendar className="h-4 w-4 text-earthTone" />
                        <span className="text-earthTone">
                          Vence el {formatDate(expiresDate)}
                        </span>
                        {isExpiringSoon && (
                          <Badge variant="warning">{daysRemaining} días</Badge>
                        )}
                      </div>

                      {(isLowClasses || isExpiringSoon) && (
                        <div className="flex items-start gap-2 p-3 bg-[var(--color-warning)]/10 rounded-lg text-sm">
                          <AlertCircle className="h-4 w-4 text-[var(--color-warning)] mt-0.5" />
                          <span className="text-foreground">
                            {isLowClasses && isExpiringSoon
                              ? 'Pocas clases y poco tiempo restante'
                              : isLowClasses
                              ? 'Te quedan pocas clases'
                              : 'Tu paquete vence pronto'}
                          </span>
                        </div>
                      )}

                      <Link href="/reservar">
                        <Button variant="outline" className="w-full">
                          Reservar Clase
                          <ArrowRight className="h-4 w-4 ml-2" />
                        </Button>
                      </Link>
                    </CardContent>
                  </Card>
                )
              }

              const purchase = item.purchase
              const expiresDate = new Date(purchase.expiresAt)
              const daysRemaining = getDaysRemaining(expiresDate)
              const isLowClasses = purchase.classesRemaining <= 2
              const isExpiringSoon = daysRemaining <= 7

              return (
                <Card key={purchase.id} className="overflow-hidden">
                  <div className="h-2 bg-primary" />
                  <CardHeader>
                    <div className="flex justify-between items-start">
                      <CardTitle>{purchase.packageName}</CardTitle>
                      <div className="flex gap-1">
                        {purchase.isShared && (
                          <Badge variant="secondary">
                            <Users className="h-3 w-3 mr-1" />
                            Compartido
                          </Badge>
                        )}
                        <Badge variant="success">Activo</Badge>
                      </div>
                    </div>
                    {purchase.isChild && purchase.sharedByName && (
                      <p className="text-xs text-earthTone mt-1">
                        Compartido por {purchase.sharedByName}
                      </p>
                    )}
                    {!purchase.isChild && purchase.sharedWith && purchase.sharedWith.length > 0 && (
                      <p className="text-xs text-earthTone mt-1">
                        Compartido con {purchase.sharedWith.map((s) => s.userName || 'Sin nombre').join(', ')}
                      </p>
                    )}
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div>
                      <div className="flex justify-between text-sm mb-2">
                        <span className="text-earthTone">Clases restantes</span>
                        <span className="font-medium">
                          {purchase.classesRemaining} de {purchase.classesTotal}
                        </span>
                      </div>
                      <div className="h-2 bg-beige rounded-full overflow-hidden">
                        <div
                          className="h-full bg-sage-deep rounded-full transition-all"
                          style={{
                            width: `${(purchase.classesRemaining / purchase.classesTotal) * 100}%`,
                          }}
                        />
                      </div>
                    </div>

                    <div className="flex items-center gap-2 text-sm">
                      <Calendar className="h-4 w-4 text-earthTone" />
                      <span className="text-earthTone">
                        Vence el {formatDate(expiresDate)}
                      </span>
                      {isExpiringSoon && (
                        <Badge variant="warning">{daysRemaining} días</Badge>
                      )}
                    </div>

                    {(isLowClasses || isExpiringSoon) && (
                      <div className="flex items-start gap-2 p-3 bg-[var(--color-warning)]/10 rounded-lg text-sm">
                        <AlertCircle className="h-4 w-4 text-[var(--color-warning)] mt-0.5" />
                        <span className="text-foreground">
                          {isLowClasses && isExpiringSoon
                            ? 'Pocas clases y poco tiempo restante'
                            : isLowClasses
                            ? 'Te quedan pocas clases'
                            : 'Tu paquete vence pronto'}
                        </span>
                      </div>
                    )}

                    <Link href={`/reservar?packageId=${purchase.id}`}>
                      <Button variant="outline" className="w-full">
                        Reservar Clase
                        <ArrowRight className="h-4 w-4 ml-2" />
                      </Button>
                    </Link>
                  </CardContent>
                </Card>
              )
            })}
          </div>
        )}
      </section>

      {/* Purchase History */}
      {historyPurchases.length > 0 && (
        <section>
          <h2 className="text-[22px] font-medium leading-tight tracking-[-0.01em] text-foreground mb-4">
            Historial de Compras
          </h2>

          <Card>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-beige">
                  <tr>
                    <th className="text-left py-3 px-4 text-sm font-medium text-earthTone">
                      Paquete
                    </th>
                    <th className="text-left py-3 px-4 text-sm font-medium text-earthTone">
                      Fecha de Compra
                    </th>
                    <th className="text-left py-3 px-4 text-sm font-medium text-earthTone">
                      Clases Usadas
                    </th>
                    <th className="text-left py-3 px-4 text-sm font-medium text-earthTone">
                      Estado
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-beige">
                  {historyPurchases.map((purchase) => (
                    <tr key={purchase.id}>
                      <td className="py-3 px-4 font-medium text-foreground">
                        {purchase.packageName}
                      </td>
                      <td className="py-3 px-4 text-earthTone">
                        {formatDate(new Date(purchase.purchasedAt))}
                      </td>
                      <td className="py-3 px-4 text-earthTone">
                        {purchase.classesUsed} de {purchase.classesTotal}
                      </td>
                      <td className="py-3 px-4">
                        <Badge
                          variant={
                            purchase.classesRemaining === 0 ? 'default' : 'error'
                          }
                        >
                          {purchase.classesRemaining === 0 ? 'Usado' : 'Vencido'}
                        </Badge>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        </section>
      )}
      </AccountBody>
    </>
  )
}
