'use client'

import * as React from 'react'
import { format } from 'date-fns'
import { es } from 'date-fns/locale'
import {
  RefreshCw,
  Check,
  X,
  Clock,
  DollarSign,
  Loader2,
  AlertCircle,
} from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { Textarea } from '@/components/ui/Textarea'
import { Input } from '@/components/ui/Input'

interface RefundRequest {
  id: string
  userId: string
  purchaseId: string
  amount: number
  eligible: boolean
  status: 'PENDING' | 'PROCESSING' | 'REFUNDED' | 'REJECTED'
  reason: string
  policySnapshot: string | null
  notes: string | null
  createdAt: string
  refundedAt: string | null
  user: { id: string; name: string; email: string }
  purchase: {
    id: string
    finalPrice: number
    classesRemaining: number
    package: { name: string; classCount: number }
  }
}

interface StatusCounts {
  PENDING: number
  PROCESSING: number
  REFUNDED: number
  REJECTED: number
}

const statusLabels = {
  PENDING: { label: 'Pendiente', color: 'bg-[#F6EBD9] text-[#7A5A2E]' },
  PROCESSING: { label: 'En proceso', color: 'bg-sand/25 text-foreground' },
  REFUNDED: { label: 'Reembolsado', color: 'bg-sage-wash text-sage-deep' },
  REJECTED: { label: 'Rechazado', color: 'bg-[#F6E3E1] text-[#8E3F3A]' },
}

export default function AdminReembolsosPage() {
  const [requests, setRequests] = React.useState<RefundRequest[]>([])
  const [statusCounts, setStatusCounts] = React.useState<StatusCounts>({
    PENDING: 0,
    PROCESSING: 0,
    REFUNDED: 0,
    REJECTED: 0,
  })
  const [isLoading, setIsLoading] = React.useState(true)
  const [hasLoadError, setHasLoadError] = React.useState(false)
  const [selectedRequest, setSelectedRequest] = React.useState<RefundRequest | null>(null)
  const [actionNotes, setActionNotes] = React.useState('')
  const [customAmount, setCustomAmount] = React.useState<string>('')
  const [isProcessing, setIsProcessing] = React.useState(false)
  const [filter, setFilter] = React.useState<string | null>(null)

  const fetchRequests = async () => {
    setIsLoading(true)
    setHasLoadError(false)
    try {
      const url = filter ? `/api/admin/refunds?status=${filter}` : '/api/admin/refunds'
      const response = await fetch(url)
      if (response.ok) {
        const data = await response.json()
        setRequests(data.refundRequests)
        setStatusCounts(data.statusCounts)
      } else {
        // Un error del servidor NO significa "sin solicitudes" — mostrarlo
        // como tal evita el falso negativo.
        setHasLoadError(true)
      }
    } catch (error) {
      console.error('Error fetching requests:', error)
      setHasLoadError(true)
    } finally {
      setIsLoading(false)
    }
  }

  React.useEffect(() => {
    fetchRequests()
  }, [filter])

  const handleAction = async (action: 'approve' | 'reject' | 'processing') => {
    if (!selectedRequest) return

    setIsProcessing(true)
    try {
      const response = await fetch('/api/admin/refunds', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          refundId: selectedRequest.id,
          action,
          notes: actionNotes,
          customAmount: customAmount ? parseFloat(customAmount) : undefined,
        }),
      })

      if (response.ok) {
        await fetchRequests()
        setSelectedRequest(null)
        setActionNotes('')
        setCustomAmount('')
      }
    } catch (error) {
      console.error('Error processing refund:', error)
    } finally {
      setIsProcessing(false)
    }
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-[34px] sm:text-[40px] font-light leading-[1.1] tracking-[-0.02em] text-foreground">
            Reembolsos
          </h1>
          <p className="text-earthTone mt-1">
            Gestiona las solicitudes de reembolso
          </p>
        </div>
        <Button onClick={fetchRequests} variant="outline">
          <RefreshCw className="h-4 w-4 mr-2" />
          Actualizar
        </Button>
      </div>

      {/* Status Filters */}
      <div className="flex flex-wrap gap-3">
        <button
          onClick={() => setFilter(null)}
          className={`px-4 py-2 rounded-full border text-sm font-semibold transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-sage-deep ${
            filter === null
              ? 'bg-sage border-sage text-sage-ink'
              : 'bg-white border-line text-earthTone hover:bg-beige'
          }`}
        >
          Todas ({Object.values(statusCounts).reduce((a, b) => a + b, 0)})
        </button>
        {Object.entries(statusLabels).map(([status, { label }]) => (
          <button
            key={status}
            onClick={() => setFilter(status)}
            className={`px-4 py-2 rounded-full border text-sm font-semibold transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-sage-deep ${
              filter === status
                ? 'bg-sage border-sage text-sage-ink'
                : 'bg-white border-line text-earthTone hover:bg-beige'
            }`}
          >
            {label} ({statusCounts[status as keyof StatusCounts]})
          </button>
        ))}
      </div>

      {/* Requests List */}
      {isLoading ? (
        <div className="flex justify-center py-12">
          <Loader2 className="h-8 w-8 animate-spin text-sage-deep" />
        </div>
      ) : hasLoadError ? (
        <Card>
          <CardContent className="py-12 text-center">
            <AlertCircle className="h-12 w-12 mx-auto text-earthTone/60 mb-4" />
            <p className="text-earthTone/80 mb-6">
              No pudimos cargar las solicitudes de reembolso. Intenta de nuevo.
            </p>
            <Button variant="outline" onClick={fetchRequests}>
              Reintentar
            </Button>
          </CardContent>
        </Card>
      ) : requests.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center">
            <p className="text-earthTone/80">No hay solicitudes de reembolso</p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4">
          {requests.map((request) => (
            <Card
              key={request.id}
              className={`cursor-pointer hover:bg-beige/60 ${
                selectedRequest?.id === request.id ? 'ring-2 ring-sage-deep' : ''
              }`}
              onClick={() => setSelectedRequest(request)}
            >
              <CardContent className="p-6">
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-3">
                      <span className="font-semibold text-foreground">
                        {request.user.name}
                      </span>
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                          statusLabels[request.status].color
                        }`}
                      >
                        {statusLabels[request.status].label}
                      </span>
                      {request.eligible && request.status === 'PENDING' && (
                        <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-sage-wash text-sage-deep">
                          Elegible
                        </span>
                      )}
                    </div>
                    <p className="text-sm text-earthTone/80">{request.user.email}</p>
                    <p className="text-sm">
                      <span className="text-earthTone/80">Paquete:</span>{' '}
                      {request.purchase.package.name}
                    </p>
                    <p className="text-xs text-earthTone/60">
                      {format(new Date(request.createdAt), "d 'de' MMMM, yyyy 'a las' HH:mm", { locale: es })}
                    </p>
                  </div>

                  <div className="flex items-center gap-6">
                    <div className="text-right">
                      <p className="text-[28px] font-light leading-none tracking-[-0.02em] text-foreground tabular-nums">
                        ${request.amount.toFixed(2)}
                      </p>
                      <p className="text-xs text-earthTone/80">
                        de ${request.purchase.finalPrice.toFixed(2)}
                      </p>
                    </div>
                  </div>
                </div>

                {request.notes && (
                  <div className="mt-4 p-3 bg-beige rounded-2xl text-sm text-earthTone">
                    <strong>Notas:</strong> {request.notes}
                  </div>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Action Modal */}
      {selectedRequest && (selectedRequest.status === 'PENDING' || selectedRequest.status === 'PROCESSING') && (
        <Card className="sticky bottom-4 border-line-strong shadow-[0_18px_40px_-24px_rgba(69,60,52,0.45)]">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <DollarSign className="h-5 w-5 text-sage-deep" />
              Procesar Solicitud
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.12em] text-earthTone">Usuario</p>
                <p className="font-medium">{selectedRequest.user.name}</p>
              </div>
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.12em] text-earthTone">Paquete</p>
                <p className="font-medium">{selectedRequest.purchase.package.name}</p>
              </div>
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.12em] text-earthTone">Clases restantes</p>
                <p className="font-medium">
                  {selectedRequest.purchase.classesRemaining} / {selectedRequest.purchase.package.classCount}
                </p>
              </div>
            </div>

            {!selectedRequest.eligible && (
              <div className="p-3 bg-[#F6EBD9] border border-[#EAD9BC] rounded-2xl flex gap-2">
                <AlertCircle className="h-5 w-5 text-[#7A5A2E] flex-shrink-0" />
                <p className="text-sm text-[#7A5A2E]">
                  Esta solicitud está fuera de la política de cancelación.
                </p>
              </div>
            )}

            <Input
              label="Monto a reembolsar (opcional)"
              type="number"
              step="0.01"
              placeholder={`Sugerido: $${selectedRequest.amount.toFixed(2)}`}
              value={customAmount}
              onChange={(e) => setCustomAmount(e.target.value)}
            />

            <Textarea
              label="Notas (opcional)"
              placeholder="Agrega notas sobre esta decisión..."
              value={actionNotes}
              onChange={(e) => setActionNotes(e.target.value)}
            />

            <div className="flex flex-wrap gap-3">
              <Button
                onClick={() => handleAction('approve')}
                isLoading={isProcessing}
              >
                <Check className="h-4 w-4 mr-2" />
                Aprobar Reembolso
              </Button>
              <Button
                onClick={() => handleAction('reject')}
                isLoading={isProcessing}
                variant="outline"
                className="border-[#E9C9C5] text-[#8E3F3A] hover:bg-[#F6E3E1]"
              >
                <X className="h-4 w-4 mr-2" />
                Rechazar
              </Button>
              {selectedRequest.status === 'PENDING' && (
                <Button
                  onClick={() => handleAction('processing')}
                  isLoading={isProcessing}
                  variant="outline"
                >
                  <Clock className="h-4 w-4 mr-2" />
                  Marcar en Proceso
                </Button>
              )}
              <Button
                variant="ghost"
                onClick={() => {
                  setSelectedRequest(null)
                  setActionNotes('')
                  setCustomAmount('')
                }}
              >
                Cancelar
              </Button>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
