'use client'

import * as React from 'react'
import { useSession, signOut } from 'next-auth/react'
import { Camera, Edit2, Save, X, Check, AlertCircle, Lock, Loader2 } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { UserQRCode } from '@/components/UserQRCode'
import { Input } from '@/components/ui/Input'
import { Avatar } from '@/components/ui/Avatar'
import { Badge } from '@/components/ui/Badge'
import {
  Modal,
  ModalContent,
  ModalHeader,
  ModalTitle,
  ModalDescription,
  ModalFooter,
} from '@/components/ui/Modal'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/Select'
import { format } from 'date-fns'
import { LastClassCard } from '@/components/progress/LastClassCard'
import { StatusCard } from '@/components/dashboard/StatusCard'
import { AccountBody, AccountHeader } from '@/components/dashboard/AccountHeader'

interface UserProfile {
  id: string
  name: string
  email: string
  phone: string | null
  birthDate: string | null
  gender: string | null
  height: number | null
  weight: number | null
  profileImage: string | null
  qrCode: string
}

export default function PerfilPage() {
  const { data: session } = useSession()
  const [isEditing, setIsEditing] = React.useState(false)
  const [showQR, setShowQR] = React.useState(false)
  const [isLoading, setIsLoading] = React.useState(true)
  const [isSaving, setIsSaving] = React.useState(false)
  const [saveSuccess, setSaveSuccess] = React.useState(false)
  const [saveError, setSaveError] = React.useState<string | null>(null)

  // User profile data
  const [userData, setUserData] = React.useState<UserProfile | null>(null)
  const [formData, setFormData] = React.useState({
    name: '',
    phone: '',
    birthDate: '',
    gender: '',
    height: '',
    weight: '',
  })

  // Password change modal state
  const [showPasswordModal, setShowPasswordModal] = React.useState(false)
  const [passwordForm, setPasswordForm] = React.useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  })
  const [passwordError, setPasswordError] = React.useState<string | null>(null)
  const [passwordSuccess, setPasswordSuccess] = React.useState(false)
  const [isChangingPassword, setIsChangingPassword] = React.useState(false)

  // Payment modal state

  // Fetch user profile on mount
  React.useEffect(() => {
    const fetchProfile = async () => {
      try {
        const response = await fetch('/api/user/profile')
        if (response.ok) {
          const data = await response.json()
          setUserData(data)
          setFormData({
            name: data.name || '',
            phone: data.phone || '',
            birthDate: data.birthDate ? format(new Date(data.birthDate), 'yyyy-MM-dd') : '',
            gender: data.gender || '',
            height: data.height?.toString() || '',
            weight: data.weight?.toString() || '',
          })
        }
      } catch (error) {
        console.error('Error fetching profile:', error)
      } finally {
        setIsLoading(false)
      }
    }

    fetchProfile()
  }, [])

  const handleSave = async () => {
    setIsSaving(true)
    setSaveError(null)
    setSaveSuccess(false)

    try {
      const response = await fetch('/api/user/profile', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: formData.name,
          phone: formData.phone || null,
          birthDate: formData.birthDate || null,
          gender: formData.gender || null,
          height: formData.height ? parseFloat(formData.height) : null,
          weight: formData.weight ? parseFloat(formData.weight) : null,
        }),
      })

      const data = await response.json()

      if (response.ok) {
        setUserData(data.user)
        setSaveSuccess(true)
        setIsEditing(false)
        // Clear success message after 3 seconds
        setTimeout(() => setSaveSuccess(false), 3000)
      } else {
        setSaveError(data.error || 'Error al guardar')
      }
    } catch (error) {
      console.error('Error saving profile:', error)
      setSaveError('Error de conexión')
    } finally {
      setIsSaving(false)
    }
  }

  const handleCancel = () => {
    // Reset form to original data
    if (userData) {
      setFormData({
        name: userData.name || '',
        phone: userData.phone || '',
        birthDate: userData.birthDate ? format(new Date(userData.birthDate), 'yyyy-MM-dd') : '',
        gender: userData.gender || '',
        height: userData.height?.toString() || '',
        weight: userData.weight?.toString() || '',
      })
    }
    setIsEditing(false)
    setSaveError(null)
  }

  const handlePasswordChange = async (e: React.FormEvent) => {
    e.preventDefault()
    setPasswordError(null)
    setIsChangingPassword(true)

    // Client-side validation
    if (passwordForm.newPassword.length < 6) {
      setPasswordError('La nueva contraseña debe tener al menos 6 caracteres')
      setIsChangingPassword(false)
      return
    }

    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      setPasswordError('Las contraseñas no coinciden')
      setIsChangingPassword(false)
      return
    }

    try {
      const response = await fetch('/api/user/change-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(passwordForm),
      })

      const data = await response.json()

      if (response.ok) {
        setPasswordSuccess(true)
        setPasswordForm({ currentPassword: '', newPassword: '', confirmPassword: '' })
        // La sesion actual queda invalidada por el cambio de contraseña
        // (passwordChangedAt): cerrar sesion limpio y pedir re-login en vez
        // de dejar al usuario "zombie" con 401 en todas las APIs
        setTimeout(() => {
          signOut({ callbackUrl: '/login?passwordChanged=1' })
        }, 2500)
      } else {
        setPasswordError(data.error || 'Error al cambiar la contraseña')
      }
    } catch {
      setPasswordError('Error de conexión. Por favor intenta de nuevo.')
    } finally {
      setIsChangingPassword(false)
    }
  }

  const closePasswordModal = () => {
    setShowPasswordModal(false)
    setPasswordError(null)
    setPasswordSuccess(false)
    setPasswordForm({ currentPassword: '', newPassword: '', confirmPassword: '' })
  }

  if (isLoading) {
    return (
      <>
        <AccountHeader title="Mi perfil" />
        <div className="flex items-center justify-center py-20" role="status">
          <Loader2 className="h-8 w-8 animate-spin text-sage-deep" aria-hidden="true" />
          <span className="sr-only">Cargando…</span>
        </div>
      </>
    )
  }

  return (
    <>
      <AccountHeader title="Mi perfil" subtitle="Administra tu información personal.">
        <div className="mt-7">
        {!isEditing ? (
          <Button onClick={() => setIsEditing(true)} variant="light" size="lg">
            <Edit2 className="h-4 w-4 mr-2" />
            Editar Perfil
          </Button>
        ) : (
          <div className="flex flex-wrap gap-2">
            <Button onClick={handleCancel} variant="ghost" size="lg" className="text-linen hover:bg-linen/10 hover:text-linen">
              <X className="h-4 w-4 mr-2" />
              Cancelar
            </Button>
            <Button onClick={handleSave} isLoading={isSaving} size="lg">
              <Save className="h-4 w-4 mr-2" />
              Guardar
            </Button>
          </div>
        )}
        </div>
      </AccountHeader>
      <AccountBody className="space-y-8">
      {/* Atajo a Mi progreso */}
      <LastClassCard />

      {/* Status Card */}
      <StatusCard />

      {/* Success message */}
      {saveSuccess && (
        <div className="p-4 bg-green-50 border border-green-200 rounded-lg flex items-center gap-2 text-green-700">
          <Check className="h-5 w-5" />
          Perfil actualizado correctamente
        </div>
      )}

      {/* Error message */}
      {saveError && (
        <div className="p-4 bg-red-50 border border-red-200 rounded-lg flex items-center gap-2 text-red-700">
          <AlertCircle className="h-5 w-5" />
          {saveError}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Profile Photo & QR */}
        <div className="lg:col-span-1 space-y-6">
          {/* Profile Photo */}
          <div className="bg-white rounded-[22px] border border-line p-6 text-center">
            <div className="relative inline-block">
              <Avatar
                src={userData?.profileImage || session?.user?.image}
                alt={userData?.name || ''}
                fallback={userData?.name || 'U'}
                size="xl"
                className="w-32 h-32"
              />
              {isEditing && (
                <button className="absolute bottom-0 right-0 p-2 bg-sage text-sage-ink rounded-full shadow-md hover:bg-sage-light transition-colors">
                  <Camera className="h-5 w-5" />
                </button>
              )}
            </div>
            <h2 className="text-[22px] font-medium leading-tight tracking-[-0.01em] text-foreground mt-4">
              {userData?.name || session?.user?.name}
            </h2>
            <p className="text-earthTone text-sm">{userData?.email || session?.user?.email}</p>
            <Badge variant="default" className="mt-2">
              Miembro Activo
            </Badge>
          </div>

          {/* QR Code */}
          <div className="bg-white rounded-[22px] border border-line p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-medium text-foreground">Mi Código QR</h3>
              <button
                onClick={() => setShowQR(!showQR)}
                className="text-sage-deep text-sm hover:underline"
              >
                {showQR ? 'Ocultar' : 'Mostrar'}
              </button>
            </div>
            {showQR ? (
              <div className="space-y-4">
                <div className="bg-white rounded-lg flex items-center justify-center p-4">
                  <UserQRCode value={userData?.qrCode || ''} size={200} />
                </div>
                <p className="text-center font-mono text-sm text-earthTone">
                  {userData?.qrCode || 'WN-XXXXXX'}
                </p>
                <p className="text-xs text-earthTone text-center">
                  Presenta este código al llegar al estudio para hacer check-in
                </p>
              </div>
            ) : (
              <p className="text-sm text-earthTone">
                Tu código QR único para check-in en el estudio.
              </p>
            )}
          </div>
        </div>

        {/* Profile Form */}
        <div className="lg:col-span-2">
          <div className="bg-white rounded-[22px] border border-line p-6">
            <h3 className="text-[22px] font-medium leading-tight tracking-[-0.01em] text-foreground mb-6">
              Información Personal
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Input
                label="Nombre completo"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                disabled={!isEditing}
              />
              <Input
                label="Email"
                type="email"
                value={userData?.email || ''}
                disabled
              />
              <Input
                label="Teléfono"
                type="tel"
                value={formData.phone}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                disabled={!isEditing}
              />
              <Input
                label="Fecha de nacimiento"
                type="date"
                value={formData.birthDate}
                onChange={(e) => setFormData({ ...formData, birthDate: e.target.value })}
                disabled={!isEditing}
              />

              <div>
                <label className="block text-sm font-medium text-foreground mb-1.5">
                  Género (opcional)
                </label>
                <Select
                  value={formData.gender}
                  onValueChange={(value) => setFormData({ ...formData, gender: value })}
                  disabled={!isEditing}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Seleccionar" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="female">Femenino</SelectItem>
                    <SelectItem value="male">Masculino</SelectItem>
                    <SelectItem value="other">Otro</SelectItem>
                    <SelectItem value="prefer_not_say">
                      Prefiero no decir
                    </SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="md:col-span-2 grid grid-cols-2 gap-6">
                <Input
                  label="Estatura (metros)"
                  type="number"
                  step="0.01"
                  value={formData.height}
                  onChange={(e) => setFormData({ ...formData, height: e.target.value })}
                  disabled={!isEditing}
                />
                <Input
                  label="Peso (kg)"
                  type="number"
                  step="0.1"
                  value={formData.weight}
                  onChange={(e) => setFormData({ ...formData, weight: e.target.value })}
                  disabled={!isEditing}
                />
              </div>
            </div>

            <p className="mt-4 text-xs text-earthTone">
              La información de estatura y peso es opcional y solo se utiliza
              para consultas de nutrición.
            </p>
          </div>

          {/* Security */}
          <div className="bg-white rounded-[22px] border border-line p-6 mt-6">
            <h3 className="text-[22px] font-medium leading-tight tracking-[-0.01em] text-foreground mb-6">
              Seguridad
            </h3>

            <div className="space-y-4">
              <div className="flex items-center justify-between py-3">
                <div>
                  <p className="font-medium text-foreground">Contraseña</p>
                  <p className="text-sm text-earthTone">
                    Cambia tu contraseña de acceso
                  </p>
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setShowPasswordModal(true)}
                >
                  <Lock className="h-4 w-4 mr-2" />
                  Cambiar
                </Button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Change Password Modal */}
      <Modal open={showPasswordModal} onOpenChange={closePasswordModal}>
        <ModalContent>
          {passwordSuccess ? (
            <>
              <div className="text-center py-6">
                <div className="w-16 h-16 rounded-full bg-sage-wash flex items-center justify-center mx-auto mb-4">
                  <Check className="h-8 w-8 text-sage-deep" />
                </div>
                <h3 className="text-[26px] font-normal tracking-[-0.015em] text-foreground mb-2">
                  ¡Contraseña Actualizada!
                </h3>
                <p className="text-earthTone">
                  Tu contraseña ha sido cambiada correctamente.
                </p>
              </div>
              <ModalFooter>
                <Button onClick={closePasswordModal} className="w-full">
                  Entendido
                </Button>
              </ModalFooter>
            </>
          ) : (
            <>
              <ModalHeader>
                <ModalTitle>Cambiar Contraseña</ModalTitle>
                <ModalDescription>
                  Ingresa tu contraseña actual y la nueva contraseña
                </ModalDescription>
              </ModalHeader>

              <form onSubmit={handlePasswordChange} className="space-y-4">
                <Input
                  label="Contraseña actual"
                  type="password"
                  value={passwordForm.currentPassword}
                  onChange={(e) => setPasswordForm({ ...passwordForm, currentPassword: e.target.value })}
                  required
                />
                <Input
                  label="Nueva contraseña"
                  type="password"
                  value={passwordForm.newPassword}
                  onChange={(e) => setPasswordForm({ ...passwordForm, newPassword: e.target.value })}
                  required
                />
                <Input
                  label="Confirmar nueva contraseña"
                  type="password"
                  value={passwordForm.confirmPassword}
                  onChange={(e) => setPasswordForm({ ...passwordForm, confirmPassword: e.target.value })}
                  required
                />

                {passwordError && (
                  <div className="p-3 bg-red-50 border border-red-200 rounded-lg flex items-center gap-2 text-red-700 text-sm">
                    <AlertCircle className="h-4 w-4 flex-shrink-0" />
                    {passwordError}
                  </div>
                )}

                <ModalFooter>
                  <Button type="button" variant="ghost" onClick={closePasswordModal}>
                    Cancelar
                  </Button>
                  <Button type="submit" isLoading={isChangingPassword}>
                    Cambiar Contraseña
                  </Button>
                </ModalFooter>
              </form>
            </>
          )}
        </ModalContent>
      </Modal>
      </AccountBody>
    </>
  )
}
