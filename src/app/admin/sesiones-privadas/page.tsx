'use client'

import * as React from 'react'
import {
  Sparkles,
  Loader2,
  CheckCircle2,
  XCircle,
  Phone,
  Mail,
} from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'

interface Discipline {
  id: string
  name: string
}
interface Instructor {
  id: string
  name: string
}

interface RequestItem {
  id: string
  status: 'PENDING' | 'CONFIRMED' | 'REJECTED' | 'CANCELLED'
  preferredSlot1: string
  preferredSlot2: string | null
  preferredSlot3: string | null
  notes: string | null
  createdAt: string
  confirmedAt: string | null
  rejectedReason: string | null
  adminNotes: string | null
  user: { id: string; name: string | null; email: string; phone: string | null }
  purchase: {
    id: string
    classesRemaining: number
    expiresAt: string
    package: { name: string; price: number }
  }
  preferredDiscipline: { id: string; name: string; slug: string }
  preferredInstructor: { id: string; name: string } | null
  confirmedClasses: {
    id: string
    dateTime: string
    duration: number
    discipline: { name: string }
    instructor: { name: string }
  }[]
}

function formatDateTime(iso: string): string {
  try {
    return new Intl.DateTimeFormat('es-SV', {
      weekday: 'short',
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
      hour12: true,
      timeZone: 'America/El_Salvador',
    }).format(new Date(iso))
  } catch {
    return iso
  }
}

export default function AdminSesionesPrivadasPage() {
  const [requests, setRequests] = React.useState<RequestItem[]>([])
  const [countsByStatus, setCountsByStatus] = React.useState<Record<string, number>>({})
  const [isLoading, setIsLoading] = React.useState(true)
  const [error, setError] = React.useState<string | null>(null)
  const [statusFilter, setStatusFilter] = React.useState<string>('PENDING')
  const [disciplines, setDisciplines] = React.useState<Discipline[]>([])
  const [instructors, setInstructors] = React.useState<Instructor[]>([])

  // Modal state for confirm/reject
  const [openRequestId, setOpenRequestId] = React.useState<string | null>(null)
  const [modalMode, setModalMode] = React.useState<'confirm' | 'reject' | null>(null)

  const fetchRequests = React.useCallback(async (status: string) => {
    setIsLoading(true)
    try {
      const url = new URL('/api/admin/private-sessions', window.location.origin)
      if (status) url.searchParams.set('status', status)
      const res = await fetch(url.toString())
      if (!res.ok) throw new Error('Error al cargar solicitudes')
      const data = await res.json()
      setRequests(data.requests || [])
      setCountsByStatus(data.countsByStatus || {})
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Error')
    } finally {
      setIsLoading(false)
    }
  }, [])

  React.useEffect(() => {
    fetchRequests(statusFilter)
  }, [fetchRequests, statusFilter])

  React.useEffect(() => {
    async function loadOptions() {
      const [d, i] = await Promise.all([fetch('/api/disciplines'), fetch('/api/instructors')])
      if (d.ok) {
        const dd = await d.json()
        setDisciplines(Array.isArray(dd) ? dd : dd.disciplines || [])
      }
      if (i.ok) {
        const ii = await i.json()
        setInstructors(Array.isArray(ii) ? ii : ii.instructors || [])
      }
    }
    loadOptions()
  }, [])

  const openRequest = requests.find((r) => r.id === openRequestId) || null

  function closeModal() {
    setOpenRequestId(null)
    setModalMode(null)
  }

  async function handleAction(payload: object) {
    if (!openRequestId) return
    try {
      const res = await fetch(`/api/admin/private-sessions/${openRequestId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })
      const data = await res.json()
      if (!res.ok) {
        alert(data.error || 'Error al procesar')
        return
      }
      closeModal()
      await fetchRequests(statusFilter)
    } catch {
      alert('Error de conexión')
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-[34px] sm:text-[40px] font-light leading-[1.1] tracking-[-0.02em] text-foreground flex items-center gap-3">
          <Sparkles className="h-7 w-7 text-sage-deep" />
          Sesiones Privadas
        </h1>
        <p className="text-earthTone mt-2">
          Solicitudes de sesiones 1:1 pendientes de confirmación.
        </p>
      </div>

      {/* Status filter */}
      <nav className="flex flex-wrap gap-1 bg-white border border-line rounded-full p-1 w-fit max-w-full">
        {(['PENDING', 'CONFIRMED', 'REJECTED'] as const).map((s) => {
          const active = s === statusFilter
          const count = countsByStatus[s] || 0
          const label =
            s === 'PENDING'
              ? 'Pendientes'
              : s === 'CONFIRMED'
              ? 'Confirmadas'
              : 'Rechazadas'
          return (
            <button
              key={s}
              onClick={() => setStatusFilter(s)}
              className={
                'px-4 py-2 text-sm font-semibold rounded-full transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-sage-deep ' +
                (active
                  ? 'bg-sage text-sage-ink'
                  : 'text-earthTone hover:bg-beige')
              }
            >
              {label} {count > 0 && <span className="ml-1 text-xs">({count})</span>}
            </button>
          )
        })}
      </nav>

      {isLoading ? (
        <div className="flex items-center justify-center py-20">
          <Loader2 className="h-8 w-8 animate-spin text-sage-deep" />
        </div>
      ) : error ? (
        <div className="p-4 bg-[#F6E3E1] border border-[#E9C9C5] rounded-2xl text-[#8E3F3A]">
          {error}
        </div>
      ) : requests.length === 0 ? (
        <Card>
          <CardContent className="py-16 text-center">
            <Sparkles className="h-10 w-10 text-earthTone/60 mx-auto mb-3" />
            <p className="text-earthTone/80">
              No hay solicitudes {statusFilter === 'PENDING' ? 'pendientes' : 'en este estado'}.
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {requests.map((r) => (
            <Card key={r.id}>
              <CardContent className="pt-6">
                <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-4">
                  <div className="flex-1 space-y-2">
                    <div className="flex items-center gap-2">
                      <StatusBadge status={r.status} />
                      <span className="text-xs text-earthTone/80">
                        {new Date(r.createdAt).toLocaleDateString('es-SV')}
                      </span>
                    </div>
                    <div>
                      <p className="font-semibold text-foreground">
                        {r.user.name || r.user.email}
                      </p>
                      <p className="text-xs text-earthTone/80 flex items-center gap-1">
                        <Mail className="h-3 w-3" /> {r.user.email}
                        {r.user.phone && (
                          <>
                            <span className="mx-1">·</span>
                            <Phone className="h-3 w-3" /> {r.user.phone}
                          </>
                        )}
                      </p>
                    </div>
                    <div className="text-sm">
                      <p>
                        <strong>Disciplina:</strong> {r.preferredDiscipline.name}
                      </p>
                      <p>
                        <strong>Instructor preferido:</strong>{' '}
                        {r.preferredInstructor?.name ?? (
                          <span className="text-earthTone/80">Sin preferencia</span>
                        )}
                      </p>
                      <p>
                        <strong>Paquete:</strong> {r.purchase.package.name}{' '}
                        ({r.purchase.classesRemaining} clase
                        {r.purchase.classesRemaining !== 1 ? 's' : ''} disponible
                        {r.purchase.classesRemaining !== 1 ? 's' : ''})
                      </p>
                    </div>
                    <div className="text-sm pt-2">
                      <p className="font-medium mb-1">Ventana preferida:</p>
                      <ul className="text-foreground space-y-0.5 list-disc list-inside text-xs">
                        <li>{formatDateTime(r.preferredSlot1)}</li>
                        {r.preferredSlot2 && <li>{formatDateTime(r.preferredSlot2)}</li>}
                        {r.preferredSlot3 && <li>{formatDateTime(r.preferredSlot3)}</li>}
                      </ul>
                    </div>
                    {r.notes && (
                      <div className="text-sm pt-2">
                        <p className="font-medium mb-1">Notas del cliente:</p>
                        <p className="text-foreground text-xs whitespace-pre-wrap bg-beige rounded-xl p-2.5">
                          {r.notes}
                        </p>
                      </div>
                    )}
                    {r.status === 'CONFIRMED' && r.confirmedClasses.length > 0 && (
                      <div className="mt-3 p-3 bg-sage-wash border border-sage/40 rounded-2xl text-sm">
                        <p className="font-medium text-sage-deep flex items-center gap-1.5">
                          <CheckCircle2 className="h-4 w-4" />
                          {r.confirmedClasses.length === 1
                            ? 'Confirmada'
                            : `${r.confirmedClasses.length} sesiones confirmadas`}
                        </p>
                        <ul className="text-sage-deep mt-1 text-xs space-y-0.5 list-disc list-inside">
                          {r.confirmedClasses.map((c) => (
                            <li key={c.id}>
                              {formatDateTime(c.dateTime)} · {c.instructor.name} · {c.discipline.name}
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                    {r.status === 'REJECTED' && r.rejectedReason && (
                      <div className="mt-3 p-3 bg-[#F6E3E1] border border-[#E9C9C5] rounded-2xl text-sm">
                        <p className="font-medium text-[#8E3F3A] flex items-center gap-1.5">
                          <XCircle className="h-4 w-4" /> Rechazada
                        </p>
                        <p className="text-[#8E3F3A] mt-1 text-xs">{r.rejectedReason}</p>
                      </div>
                    )}
                  </div>

                  {r.status === 'PENDING' && (
                    <div className="flex lg:flex-col gap-2">
                      <Button
                        onClick={() => {
                          setOpenRequestId(r.id)
                          setModalMode('confirm')
                        }}
                      >
                        <CheckCircle2 className="h-4 w-4 mr-2" />
                        Confirmar
                      </Button>
                      <Button
                        variant="outline"
                        onClick={() => {
                          setOpenRequestId(r.id)
                          setModalMode('reject')
                        }}
                      >
                        <XCircle className="h-4 w-4 mr-2" />
                        Rechazar
                      </Button>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Confirm modal */}
      {openRequest && modalMode === 'confirm' && (
        <ConfirmModal
          request={openRequest}
          disciplines={disciplines}
          instructors={instructors}
          onClose={closeModal}
          onConfirm={handleAction}
        />
      )}

      {/* Reject modal */}
      {openRequest && modalMode === 'reject' && (
        <RejectModal request={openRequest} onClose={closeModal} onReject={handleAction} />
      )}
    </div>
  )
}

function StatusBadge({ status }: { status: string }) {
  const config: Record<string, { label: string; className: string }> = {
    PENDING: { label: 'Pendiente', className: 'bg-[#F6EBD9] text-[#7A5A2E]' },
    CONFIRMED: { label: 'Confirmada', className: 'bg-sage-wash text-sage-deep' },
    REJECTED: { label: 'Rechazada', className: 'bg-[#F6E3E1] text-[#8E3F3A]' },
    CANCELLED: { label: 'Cancelada', className: 'bg-beige text-foreground' },
  }
  const c = config[status] || config.PENDING
  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold ${c.className}`}
    >
      {c.label}
    </span>
  )
}

function ConfirmModal({
  request,
  disciplines,
  instructors,
  onClose,
  onConfirm,
}: {
  request: RequestItem
  disciplines: Discipline[]
  instructors: Instructor[]
  onClose: () => void
  onConfirm: (payload: object) => Promise<void>
}) {
  const [disciplineId, setDisciplineId] = React.useState(request.preferredDiscipline.id)
  const [duration, setDuration] = React.useState(60)
  const [adminNotes, setAdminNotes] = React.useState('')
  const [isSubmitting, setIsSubmitting] = React.useState(false)

  const initialSlot = React.useMemo(() => {
    const d = new Date(request.preferredSlot1)
    const pad = (n: number) => String(n).padStart(2, '0')
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`
  }, [request.preferredSlot1])
  const [dateTime, setDateTime] = React.useState(initialSlot)
  const [instructorId, setInstructorId] = React.useState(
    request.preferredInstructor?.id || ''
  )

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!disciplineId || !instructorId || !dateTime) return
    setIsSubmitting(true)
    await onConfirm({
      action: 'confirm',
      disciplineId,
      instructorId,
      dateTime: new Date(dateTime).toISOString(),
      duration,
      adminNotes: adminNotes.trim() || null,
    })
    setIsSubmitting(false)
  }

  return (
    <div className="fixed inset-0 z-50 bg-ink/50 flex items-center justify-center p-4">
      <div className="bg-white rounded-[24px] border border-line shadow-[0_24px_60px_-30px_rgba(13,15,13,0.5)] max-w-lg w-full max-h-[90vh] overflow-y-auto">
        <div className="p-6 border-b border-line">
          <h2 className="text-2xl font-light tracking-[-0.01em] text-foreground">
            Confirmar sesión privada
          </h2>
          <p className="text-sm text-earthTone mt-1">
            {request.user.name || request.user.email}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div>
            <label className="block text-sm font-semibold text-earthTone mb-1">
              Disciplina <span className="text-[#8E3F3A]">*</span>
            </label>
            <select
              value={disciplineId}
              onChange={(e) => setDisciplineId(e.target.value)}
              className="w-full px-3 py-2 border border-line-strong rounded-xl bg-white focus:outline-none focus:ring-2 focus:ring-sage/40"
              required
            >
              {disciplines.map((d) => (
                <option key={d.id} value={d.id}>{d.name}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-semibold text-earthTone mb-1">
              Instructor <span className="text-[#8E3F3A]">*</span>
            </label>
            <select
              value={instructorId}
              onChange={(e) => setInstructorId(e.target.value)}
              className="w-full px-3 py-2 border border-line-strong rounded-xl bg-white focus:outline-none focus:ring-2 focus:ring-sage/40"
              required
            >
              <option value="">Selecciona un instructor</option>
              {instructors.map((i) => (
                <option key={i.id} value={i.id}>{i.name}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-semibold text-earthTone mb-1">
              Fecha y hora final <span className="text-[#8E3F3A]">*</span>
            </label>
            <input
              type="datetime-local"
              value={dateTime}
              onChange={(e) => setDateTime(e.target.value)}
              className="w-full px-3 py-2 border border-line-strong rounded-xl bg-white focus:outline-none focus:ring-2 focus:ring-sage/40"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-semibold text-earthTone mb-1">
              Duración (minutos)
            </label>
            <input
              type="number"
              min={15}
              max={180}
              step={15}
              value={duration}
              onChange={(e) => setDuration(parseInt(e.target.value, 10) || 60)}
              className="w-full px-3 py-2 border border-line-strong rounded-xl bg-white focus:outline-none focus:ring-2 focus:ring-sage/40"
            />
          </div>
          <div>
            <label className="block text-sm font-semibold text-earthTone mb-1">
              Notas internas <span className="text-earthTone/60">(opcional)</span>
            </label>
            <textarea
              value={adminNotes}
              onChange={(e) => setAdminNotes(e.target.value)}
              rows={2}
              className="w-full px-3 py-2 border border-line-strong rounded-xl bg-white focus:outline-none focus:ring-2 focus:ring-sage/40 resize-none"
            />
          </div>
          <div className="flex gap-3 pt-2">
            <Button type="button" variant="outline" onClick={onClose} disabled={isSubmitting}>
              Cancelar
            </Button>
            <Button type="submit" isLoading={isSubmitting} disabled={isSubmitting}>
              Confirmar y enviar email
            </Button>
          </div>
        </form>
      </div>
    </div>
  )
}

function RejectModal({
  request,
  onClose,
  onReject,
}: {
  request: RequestItem
  onClose: () => void
  onReject: (payload: object) => Promise<void>
}) {
  const [reason, setReason] = React.useState('')
  const [isSubmitting, setIsSubmitting] = React.useState(false)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setIsSubmitting(true)
    await onReject({
      action: 'reject',
      rejectedReason: reason.trim() || null,
    })
    setIsSubmitting(false)
  }

  return (
    <div className="fixed inset-0 z-50 bg-ink/50 flex items-center justify-center p-4">
      <div className="bg-white rounded-[24px] border border-line shadow-[0_24px_60px_-30px_rgba(13,15,13,0.5)] max-w-md w-full">
        <div className="p-6 border-b border-line">
          <h2 className="text-2xl font-light tracking-[-0.01em] text-foreground">
            Rechazar solicitud
          </h2>
          <p className="text-sm text-earthTone mt-1">
            {request.user.name || request.user.email}
          </p>
        </div>
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div>
            <label className="block text-sm font-semibold text-earthTone mb-1">
              Motivo para el cliente <span className="text-earthTone/60">(opcional)</span>
            </label>
            <textarea
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              rows={3}
              placeholder="Ej: No tenemos disponibilidad en esas fechas, por favor envía nuevas opciones."
              className="w-full px-3 py-2 border border-line-strong rounded-xl bg-white focus:outline-none focus:ring-2 focus:ring-sage/40 resize-none"
            />
          </div>
          <p className="text-xs text-earthTone/80">
            El paquete del usuario queda activo y puede enviar otra solicitud.
          </p>
          <div className="flex gap-3 pt-2">
            <Button type="button" variant="outline" onClick={onClose} disabled={isSubmitting}>
              Cancelar
            </Button>
            <Button type="submit" isLoading={isSubmitting} disabled={isSubmitting}>
              Rechazar
            </Button>
          </div>
        </form>
      </div>
    </div>
  )
}
