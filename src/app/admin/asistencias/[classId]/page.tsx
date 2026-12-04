'use client'

import * as React from 'react'
import { useParams, useRouter } from 'next/navigation'
import {
  ArrowLeft, ScanLine, UserCheck, Clock, User, Users,
  Check, X, Loader2, AlertCircle, Trash2, Hourglass, ChevronUp, ChevronDown,
} from 'lucide-react'
import { Card, CardContent } from '@/components/ui/Card'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import {
  Modal, ModalContent, ModalHeader, ModalTitle, ModalFooter,
} from '@/components/ui/Modal'
import { QRScanner } from '@/components/QRScanner'
import { cn, formatClassType } from '@/lib/utils'

interface ReservationData {
  id: string
  status: string
  checkedIn: boolean
  checkedInAt: string | null
  checkedInBy: string | null
  user: {
    id: string
    name: string
    email: string
    profileImage: string | null
  }
  guestName: string | null
  guestEmail: string | null
  guestStatus: string | null
}

interface WaitlistEntryData {
  id: string
  position: number
  createdAt: string
  user: {
    id: string
    name: string
    email: string
    phone: string | null
  }
}

interface ClassDetail {
  id: string
  dateTime: string
  duration: number
  classType: string | null
  maxCapacity: number
  discipline: { id: string; name: string; slug: string }
  instructor: { id: string; name: string }
  reservations: ReservationData[]
  waitlist: WaitlistEntryData[]
}

interface ScanResult {
  type: 'success' | 'error'
  message: string
  userName?: string
}

const disciplineColors: Record<string, string> = {
  yoga: 'bg-[#9CAF88]',
  pilates: 'bg-[#C4A77D]',
  pole: 'bg-[#E5E5E5]',
  soundbath: 'bg-[#F5E9DD]',
  'terapia-de-sonido': 'bg-[#F5E9DD]',
  nutricion: 'bg-[#6B7F5E]',
}

export default function ClassAttendancePage() {
  const params = useParams()
  const router = useRouter()
  const classId = params.classId as string

  const [classData, setClassData] = React.useState<ClassDetail | null>(null)
  const [isLoading, setIsLoading] = React.useState(true)
  const [scannerOpen, setScannerOpen] = React.useState(false)
  const [scanResult, setScanResult] = React.useState<ScanResult | null>(null)
  const [isProcessing, setIsProcessing] = React.useState(false)
  const [lastCheckedIn, setLastCheckedIn] = React.useState<{ name: string; discipline: string } | null>(null)
  const [cancelTarget, setCancelTarget] = React.useState<ReservationData | null>(null)
  const [isCancelling, setIsCancelling] = React.useState(false)
  const [cancelMessage, setCancelMessage] = React.useState<{ type: 'success' | 'error'; text: string } | null>(null)

  const fetchClassData = React.useCallback(async () => {
    try {
      const response = await fetch(`/api/admin/attendance/classes/${classId}`)
      if (response.ok) {
        const data = await response.json()
        setClassData(data)
      }
    } catch (error) {
      console.error('Error fetching class data:', error)
    } finally {
      setIsLoading(false)
    }
  }, [classId])

  React.useEffect(() => {
    fetchClassData()
  }, [fetchClassData])

  const handleQRScan = async (qrCode: string) => {
    if (isProcessing) return
    setIsProcessing(true)
    setScanResult(null)

    try {
      const response = await fetch('/api/admin/attendance/scan', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ qrCode, classId }),
      })

      const data = await response.json()

      if (response.ok) {
        // Close scanner modal (stops camera)
        setScannerOpen(false)
        setScanResult(null)
        // Show confirmation banner on main page
        setLastCheckedIn({ name: data.user.name, discipline: classData?.discipline.name || '' })
        setTimeout(() => setLastCheckedIn(null), 5000)
        // Refresh data
        await fetchClassData()
      } else {
        setScanResult({
          type: 'error',
          message: data.error || 'Error desconocido',
        })
      }
    } catch {
      setScanResult({
        type: 'error',
        message: 'Error de conexión',
      })
    } finally {
      setIsProcessing(false)
    }
  }

  // Guard de doble tap + error visible: antes el toggle era ciego (sin
  // feedback de fallo) y dos taps rapidos disparaban dos requests
  const [checkingInId, setCheckingInId] = React.useState<string | null>(null)

  const handleManualCheckIn = async (reservationId: string) => {
    if (checkingInId) return
    setCheckingInId(reservationId)
    try {
      const response = await fetch('/api/admin/attendance/manual', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ reservationId }),
      })

      if (response.ok) {
        await fetchClassData()
      } else {
        const data = await response.json().catch(() => null)
        setScanResult({
          type: 'error',
          message: data?.error || 'No se pudo registrar el check-in. Intenta de nuevo.',
        })
      }
    } catch (error) {
      console.error('Error manual check-in:', error)
      setScanResult({ type: 'error', message: 'Error de conexión al registrar check-in' })
    } finally {
      setCheckingInId(null)
    }
  }

  // Mover a alguien de lugar en la lista de espera. Un solo movimiento a la vez
  // para que el orden que se ve en pantalla sea el que quedó guardado.
  const [movingId, setMovingId] = React.useState<string | null>(null)

  const handleMoveWaitlist = async (waitlistId: string, toPosition: number) => {
    if (movingId) return
    setMovingId(waitlistId)
    setCancelMessage(null)
    try {
      const response = await fetch('/api/admin/attendance/waitlist', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ waitlistId, toPosition }),
      })
      const data = await response.json().catch(() => null)
      if (response.ok) {
        setCancelMessage({ type: 'success', text: data?.message || 'Lista de espera actualizada' })
        setTimeout(() => setCancelMessage(null), 5000)
      } else {
        setCancelMessage({ type: 'error', text: data?.error || 'No se pudo mover en la lista de espera' })
      }
      // Siempre recargar: si falló, el orden en pantalla puede estar desfasado
      await fetchClassData()
    } catch {
      setCancelMessage({ type: 'error', text: 'Error de conexión al mover en la lista de espera' })
    } finally {
      setMovingId(null)
    }
  }

  const handleCancelReservation = async () => {
    if (!cancelTarget) return
    setIsCancelling(true)
    setCancelMessage(null)

    try {
      const response = await fetch('/api/admin/attendance/cancel-reservation', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ reservationId: cancelTarget.id }),
      })

      const data = await response.json()

      if (response.ok) {
        setCancelMessage({ type: 'success', text: data.message })
        setCancelTarget(null)
        await fetchClassData()
        setTimeout(() => setCancelMessage(null), 5000)
      } else {
        setCancelMessage({ type: 'error', text: data.error || 'Error al cancelar' })
      }
    } catch {
      setCancelMessage({ type: 'error', text: 'Error de conexion' })
    } finally {
      setIsCancelling(false)
    }
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="h-8 w-8 animate-spin text-sage-deep" />
      </div>
    )
  }

  if (!classData) {
    return (
      <div className="text-center py-12">
        <AlertCircle className="h-12 w-12 mx-auto text-earthTone/60 mb-4" />
        <p className="text-earthTone">Clase no encontrada</p>
      </div>
    )
  }

  const classDate = new Date(classData.dateTime)
  const checkedInCount = classData.reservations.filter((r) => r.checkedIn).length
  const pendingCount = classData.reservations.filter((r) => !r.checkedIn).length

  return (
    <div className="space-y-6">
      {/* Back button */}
      <button
        onClick={() => router.push('/admin/asistencias')}
        className="flex items-center gap-2 text-sm font-medium text-earthTone hover:text-foreground transition-colors rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sage-deep"
      >
        <ArrowLeft className="h-4 w-4" strokeWidth={1.6} />
        Volver a Asistencias
      </button>

      {/* Class header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-3">
            <h1 className="text-[30px] lg:text-[34px] font-light leading-[1.15] tracking-[-0.02em] text-foreground">
              {classData.discipline.name}
            </h1>
            {classData.classType && (
              <span className="text-sm text-earthTone/80">({formatClassType(classData.classType)})</span>
            )}
          </div>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-earthTone mt-2">
            <span className="flex items-center gap-1">
              <Clock className="h-4 w-4" />
              {classDate.toLocaleTimeString('es-SV', { hour: '2-digit', minute: '2-digit', hour12: true, timeZone: 'America/El_Salvador' })}
              {' '}({classData.duration} min)
            </span>
            <span className="flex items-center gap-1">
              <User className="h-4 w-4" />
              {classData.instructor.name}
            </span>
            <span className="flex items-center gap-1">
              <Users className="h-4 w-4" />
              {classData.reservations.length}/{classData.maxCapacity}
            </span>
          </div>
        </div>

        <Button onClick={() => setScannerOpen(true)} className="gap-2">
          <ScanLine className="h-4 w-4" />
          Escanear QR
        </Button>
      </div>

      {/* Check-in confirmation banner */}
      {lastCheckedIn && (
        <div className="bg-sage-wash border border-sage-light rounded-2xl px-4 py-3 flex items-center gap-2">
          <Check className="h-4 w-4 text-sage-deep flex-shrink-0" />
          <span className="text-sage-deep text-sm font-medium">
            {lastCheckedIn.name} registrado — {lastCheckedIn.discipline}
          </span>
        </div>
      )}

      {/* Stats */}
      <div className="grid grid-cols-2 gap-4">
        <Card>
          <CardContent className="p-5 flex items-center gap-4">
            <div className="w-11 h-11 flex-none rounded-full bg-sage-wash flex items-center justify-center">
              <UserCheck className="h-5 w-5 text-sage-deep" />
            </div>
            <div>
              <p className="text-[28px] font-light leading-none tracking-[-0.02em] tabular-nums text-sage-deep">{checkedInCount}</p>
              <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-earthTone mt-1.5">Presentes</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-5 flex items-center gap-4">
            <div className="w-11 h-11 flex-none rounded-full bg-sand/10 flex items-center justify-center">
              <Clock className="h-5 w-5 text-[#7A5A2E]" />
            </div>
            <div>
              <p className="text-[28px] font-light leading-none tracking-[-0.02em] tabular-nums text-[#7A5A2E]">{pendingCount}</p>
              <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-earthTone mt-1.5">Pendientes</p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Reservations list */}
      <Card>
        <CardContent className="p-0">
          {classData.reservations.length === 0 ? (
            <div className="py-12 text-center">
              <Users className="h-12 w-12 mx-auto text-earthTone/60 mb-4" />
              <p className="text-earthTone">Sin reservaciones para esta clase</p>
            </div>
          ) : (
            <div className="divide-y divide-line">
              {classData.reservations.map((reservation) => (
                <div
                  key={reservation.id}
                  className="flex items-center justify-between p-4 hover:bg-linen transition-colors"
                >
                  <div className="flex items-center gap-3">
                    {/* Avatar initials */}
                    <div className={cn(
                      'w-10 h-10 rounded-full flex items-center justify-center text-sm font-medium',
                      reservation.checkedIn
                        ? 'bg-sage-wash text-sage-deep'
                        : 'bg-linen text-earthTone'
                    )}>
                      {reservation.user.name
                        .split(' ')
                        .map((n) => n[0])
                        .join('')
                        .substring(0, 2)
                        .toUpperCase()}
                    </div>
                    <div>
                      <p className="font-medium text-foreground">{reservation.user.name}</p>
                      <p className="text-xs text-earthTone/80">{reservation.user.email}</p>
                      {reservation.guestEmail && (
                        <p className="text-xs text-sage-deep mt-0.5">
                          + Invitado: {reservation.guestName || reservation.guestEmail}
                          {reservation.guestStatus && (
                            <span className={cn(
                              'ml-1',
                              reservation.guestStatus === 'ACCEPTED' ? 'text-sage-deep' :
                              reservation.guestStatus === 'DECLINED' ? 'text-[#93402F]' :
                              'text-[#7A5A2E]'
                            )}>
                              ({reservation.guestStatus === 'ACCEPTED' ? 'Aceptada' :
                                reservation.guestStatus === 'DECLINED' ? 'Declinada' : 'Pendiente'})
                            </span>
                          )}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    {reservation.checkedIn ? (
                      <>
                        <div className="text-right">
                          <Badge variant="success">Presente</Badge>
                          {reservation.checkedInAt && (
                            <p className="text-xs text-earthTone/80 mt-1">
                              {new Date(reservation.checkedInAt).toLocaleTimeString('es-SV', {
                                hour: '2-digit', minute: '2-digit', hour12: true,
                                timeZone: 'America/El_Salvador',
                              })}
                            </p>
                          )}
                        </div>
                        <button
                          onClick={() => handleManualCheckIn(reservation.id)}
                          disabled={checkingInId !== null}
                          className="p-1.5 rounded-lg text-earthTone/60 hover:text-[#93402F] hover:bg-[#FBF0ED] transition-colors disabled:opacity-50"
                          title="Deshacer check-in"
                        >
                          <X className="h-4 w-4" />
                        </button>
                      </>
                    ) : (
                      <button
                        onClick={() => handleManualCheckIn(reservation.id)}
                        disabled={checkingInId !== null}
                        className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-sm font-semibold text-sage-deep bg-sage-wash hover:bg-sage-light/60 transition-colors disabled:opacity-50"
                      >
                        <Check className="h-4 w-4" />
                        Check-in
                      </button>
                    )}
                    <button
                      onClick={() => setCancelTarget(reservation)}
                      className="p-1.5 rounded-lg text-earthTone/60 hover:text-[#93402F] hover:bg-[#FBF0ED] transition-colors"
                      title="Cancelar reserva y devolver clase"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Waitlist */}
      {classData.waitlist.length > 0 && (
        <Card>
          <CardContent className="p-0">
            <div className="flex items-center justify-between p-4 border-b border-line">
              <div className="flex items-center gap-2">
                <Hourglass className="h-4 w-4 text-[#7A5A2E]" />
                <h2 className="text-lg font-semibold text-foreground">Lista de espera</h2>
              </div>
              <Badge variant="warning">{classData.waitlist.length} en espera</Badge>
            </div>
            <p className="px-4 pt-3 text-xs text-earthTone/80">
              Si se libera un cupo, se asigna automáticamente a la primera de la lista que tenga un paquete válido. Usa las flechas para cambiar el orden.
            </p>
            <div className="divide-y divide-line">
              {classData.waitlist.map((entry) => (
                <div key={entry.id} className="flex items-center justify-between gap-3 p-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-sand/25 text-[#7A5A2E] flex items-center justify-center text-sm font-semibold">
                      #{entry.position}
                    </div>
                    <div>
                      <p className="font-medium text-foreground">{entry.user.name}</p>
                      <p className="text-xs text-earthTone/80">{entry.user.email}</p>
                      {entry.user.phone && (
                        <p className="text-xs text-earthTone/80">{entry.user.phone}</p>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <p className="text-xs text-earthTone/80 text-right">
                      Se anotó el{' '}
                      {new Date(entry.createdAt).toLocaleString('es-SV', {
                        day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit', hour12: true,
                        timeZone: 'America/El_Salvador',
                      })}
                    </p>
                    <div className="flex items-center gap-1">
                      {entry.position > 1 && (
                        <button
                          onClick={() => handleMoveWaitlist(entry.id, 1)}
                          disabled={movingId !== null}
                          className="px-3 py-1.5 rounded-full text-xs font-semibold text-sage-deep bg-sage-wash hover:bg-sage-light/60 transition-colors disabled:opacity-50"
                          title="Poner de primera en la lista"
                        >
                          Poner #1
                        </button>
                      )}
                      <button
                        onClick={() => handleMoveWaitlist(entry.id, entry.position - 1)}
                        disabled={movingId !== null || entry.position === 1}
                        className="p-1.5 rounded-lg text-earthTone/60 hover:text-foreground hover:bg-linen transition-colors disabled:opacity-30 disabled:hover:bg-transparent"
                        title="Subir un lugar"
                        aria-label={`Subir a ${entry.user.name} un lugar`}
                      >
                        <ChevronUp className="h-4 w-4" />
                      </button>
                      <button
                        onClick={() => handleMoveWaitlist(entry.id, entry.position + 1)}
                        disabled={movingId !== null || entry.position === classData.waitlist.length}
                        className="p-1.5 rounded-lg text-earthTone/60 hover:text-foreground hover:bg-linen transition-colors disabled:opacity-30 disabled:hover:bg-transparent"
                        title="Bajar un lugar"
                        aria-label={`Bajar a ${entry.user.name} un lugar`}
                      >
                        <ChevronDown className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Cancel success/error message */}
      {cancelMessage && (
        <div className={cn(
          'p-4 rounded-xl flex items-center gap-3',
          cancelMessage.type === 'success'
            ? 'bg-sage-wash border border-sage-light text-sage-deep'
            : 'bg-[#FBF0ED] border border-[#EBC9C1] text-[#93402F]'
        )}>
          {cancelMessage.type === 'success' ? (
            <Check className="h-5 w-5 flex-shrink-0" />
          ) : (
            <AlertCircle className="h-5 w-5 flex-shrink-0" />
          )}
          {cancelMessage.text}
        </div>
      )}

      {/* Cancel Confirmation Modal */}
      <Modal open={!!cancelTarget} onOpenChange={(open) => !open && setCancelTarget(null)}>
        <ModalContent className="sm:max-w-md">
          <ModalHeader>
            <ModalTitle>Cancelar reserva</ModalTitle>
          </ModalHeader>
          <div className="px-6 pb-2 space-y-3">
            <p className="text-earthTone">
              Estas a punto de cancelar la reserva de <strong>{cancelTarget?.user.name}</strong> ({cancelTarget?.user.email}) en esta clase.
            </p>
            <div className="p-3 bg-sage-wash border border-sage-light rounded-2xl text-sm text-sage-deep">
              Se le devolvera 1 clase a su paquete automaticamente.
            </div>
          </div>
          <ModalFooter>
            <Button variant="ghost" onClick={() => setCancelTarget(null)} disabled={isCancelling}>
              No, mantener
            </Button>
            <Button
              variant="destructive"
              onClick={handleCancelReservation}
              isLoading={isCancelling}
            >
              <Trash2 className="h-4 w-4 mr-1" />
              Cancelar reserva
            </Button>
          </ModalFooter>
        </ModalContent>
      </Modal>

      {/* QR Scanner Modal */}
      <Modal open={scannerOpen} onOpenChange={(open) => !open && setScannerOpen(false)}>
        <ModalContent className="sm:max-w-md">
          <ModalHeader>
            <ModalTitle>Escanear QR de Asistencia</ModalTitle>
          </ModalHeader>

          <div className="space-y-4">
            <QRScanner
              onScan={handleQRScan}
              onError={(err) => setScanResult({ type: 'error', message: err })}
              isActive={scannerOpen}
            />

            {/* Scan result overlay */}
            {scanResult && (
              <div className={cn(
                'p-4 rounded-xl flex items-center gap-3',
                scanResult.type === 'success'
                  ? 'bg-sage-wash border border-sage-light'
                  : 'bg-[#FBF0ED] border border-[#EBC9C1]'
              )}>
                <div className="w-10 h-10 rounded-full bg-white flex items-center justify-center flex-shrink-0">
                  {scanResult.type === 'success' ? (
                    <Check className="h-5 w-5 text-sage-deep" />
                  ) : (
                    <X className="h-5 w-5 text-[#93402F]" />
                  )}
                </div>
                <div>
                  {scanResult.userName && (
                    <p className="font-medium text-foreground">{scanResult.userName}</p>
                  )}
                  <p className={cn(
                    'text-sm',
                    scanResult.type === 'success' ? 'text-sage-deep' : 'text-[#93402F]'
                  )}>
                    {scanResult.message}
                  </p>
                </div>
              </div>
            )}

            {isProcessing && (
              <div className="flex items-center justify-center py-2">
                <Loader2 className="h-5 w-5 animate-spin text-sage-deep" />
              </div>
            )}
          </div>

          <ModalFooter>
            <Button variant="ghost" onClick={() => setScannerOpen(false)}>
              Cerrar
            </Button>
          </ModalFooter>
        </ModalContent>
      </Modal>
    </div>
  )
}
