'use client'

import * as React from 'react'
import Link from 'next/link'
import { useSearchParams } from 'next/navigation'
import { Lock, CheckCircle, AlertCircle, ArrowLeft } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { cn } from '@/lib/utils'
import {
  AuthShell,
  AuthBrand,
  AuthIntro,
  AuthSkeleton,
  AuthStatusIcon,
  PasswordToggle,
  authCardClass,
  authErrorClass,
  authFieldClass,
  authLabelClass,
  authLinkClass,
  authSubmitClass,
} from '../_components/AuthShell'

type PageStatus = 'form' | 'success' | 'error' | 'expired'

const statusTitleClass = 'mb-4 text-[clamp(28px,3vw,36px)] font-light leading-[1.1] tracking-[-0.02em]'

function ResetPasswordForm() {
  const searchParams = useSearchParams()
  const token = searchParams.get('token')

  const [password, setPassword] = React.useState('')
  const [confirmPassword, setConfirmPassword] = React.useState('')
  const [showPassword, setShowPassword] = React.useState(false)
  const [showConfirm, setShowConfirm] = React.useState(false)
  const [isLoading, setIsLoading] = React.useState(false)
  const [status, setStatus] = React.useState<PageStatus>(token ? 'form' : 'error')
  const [errorMessage, setErrorMessage] = React.useState('')

  const isValid = password.length >= 8 && password === confirmPassword

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (!isValid || !token) return

    setIsLoading(true)
    setErrorMessage('')

    try {
      const response = await fetch('/api/auth/reset-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token, password }),
      })

      const data = await response.json()

      if (!response.ok) {
        if (data.error?.includes('expirado')) {
          setStatus('expired')
        } else {
          setErrorMessage(data.error || 'Ocurrió un error.')
        }
        return
      }

      setStatus('success')
    } catch {
      setErrorMessage('Ocurrió un error. Intenta de nuevo.')
    } finally {
      setIsLoading(false)
    }
  }

  // Success state
  if (status === 'success') {
    return (
      <div className="w-full max-w-md">
        <div className="mb-8 text-center">
          <AuthBrand />
        </div>

        <div className={cn(authCardClass, 'text-center')} role="status">
          <AuthStatusIcon tone="ok">
            <CheckCircle className="h-8 w-8" strokeWidth={1.5} />
          </AuthStatusIcon>
          <h1 className={statusTitleClass}>Contraseña actualizada</h1>
          <p className="mb-8 text-earthTone">
            Tu contraseña ha sido restablecida exitosamente.
            Ya puedes iniciar sesión con tu nueva contraseña.
          </p>
          <Button asChild className={authSubmitClass}>
            <Link href="/login">Iniciar sesión</Link>
          </Button>
        </div>
      </div>
    )
  }

  // Expired / invalid token state
  if (status === 'expired' || status === 'error') {
    return (
      <div className="w-full max-w-md">
        <div className="mb-8 text-center">
          <AuthBrand />
        </div>

        <div className={cn(authCardClass, 'text-center')}>
          <AuthStatusIcon tone="error">
            <AlertCircle className="h-8 w-8" strokeWidth={1.5} />
          </AuthStatusIcon>
          <h1 className={statusTitleClass}>
            {status === 'expired' ? 'Enlace expirado' : 'Enlace inválido'}
          </h1>
          <p className="mb-8 text-earthTone">
            {status === 'expired'
              ? 'Este enlace de recuperación ha expirado. Solicita uno nuevo para restablecer tu contraseña.'
              : 'El enlace de recuperación no es válido. Asegúrate de usar el enlace completo del email.'}
          </p>
          <div className="space-y-3">
            <Button asChild className={authSubmitClass}>
              <Link href="/recuperar-contrasena">Solicitar nuevo enlace</Link>
            </Button>
            <Button asChild variant="outline" className={authSubmitClass}>
              <Link href="/login">
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                Volver al inicio de sesión
              </Link>
            </Button>
          </div>
        </div>
      </div>
    )
  }

  const passwordError = password && password.length < 8 ? 'Mínimo 8 caracteres' : undefined
  const confirmError = confirmPassword && password !== confirmPassword ? 'Las contraseñas no coinciden' : undefined

  // Form state
  return (
    <div className="w-full max-w-md">
      <AuthIntro title="Nueva contraseña" subtitle="Ingresa tu nueva contraseña para acceder a tu cuenta" />

      <div className={authCardClass}>
        {errorMessage && (
          <div role="alert" className={authErrorClass}>
            {errorMessage}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label htmlFor="reset-password" className={authLabelClass}>Nueva contraseña</label>
            <div className="relative">
              <Input
                id="reset-password"
                name="password"
                type={showPassword ? 'text' : 'password'}
                autoComplete="new-password"
                placeholder="Mínimo 8 caracteres"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                icon={<Lock className="h-5 w-5" aria-hidden="true" />}
                error={passwordError}
                className={cn(authFieldClass(Boolean(passwordError)), 'pr-12')}
              />
              <PasswordToggle shown={showPassword} onToggle={() => setShowPassword(!showPassword)} />
            </div>
          </div>

          <div>
            <label htmlFor="reset-confirm" className={authLabelClass}>Confirmar contraseña</label>
            <div className="relative">
              <Input
                id="reset-confirm"
                name="confirmPassword"
                type={showConfirm ? 'text' : 'password'}
                autoComplete="new-password"
                placeholder="Repite tu contraseña"
                required
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                icon={<Lock className="h-5 w-5" aria-hidden="true" />}
                error={confirmError}
                className={cn(authFieldClass(Boolean(confirmError)), 'pr-12')}
              />
              <PasswordToggle shown={showConfirm} onToggle={() => setShowConfirm(!showConfirm)} />
            </div>
          </div>

          {password && (
            <div className="space-y-2" aria-live="polite">
              <div className="flex items-center gap-2 text-[13.5px]">
                <div className={`h-2 w-2 rounded-full ${password.length >= 8 ? 'bg-sage-deep' : 'bg-line-dark'}`} />
                <span className={password.length >= 8 ? 'text-sage-deep' : 'text-[#8B7E72]'}>
                  8 caracteres mínimo
                </span>
              </div>
              {confirmPassword && (
                <div className="flex items-center gap-2 text-[13.5px]">
                  <div className={`h-2 w-2 rounded-full ${password === confirmPassword ? 'bg-sage-deep' : 'bg-line-dark'}`} />
                  <span className={password === confirmPassword ? 'text-sage-deep' : 'text-[#8B7E72]'}>
                    Las contraseñas coinciden
                  </span>
                </div>
              )}
            </div>
          )}

          <Button
            type="submit"
            className={authSubmitClass}
            isLoading={isLoading}
            disabled={!isValid}
          >
            Restablecer contraseña
          </Button>
        </form>

        <div className="mt-6 text-center">
          <Link href="/login" className={cn(authLinkClass, 'inline-flex items-center gap-1.5 text-[15px]')}>
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Volver al inicio de sesión
          </Link>
        </div>
      </div>
    </div>
  )
}

export default function ResetPasswordPage() {
  return (
    <AuthShell>
      <React.Suspense fallback={<AuthSkeleton />}>
        <ResetPasswordForm />
      </React.Suspense>
    </AuthShell>
  )
}
