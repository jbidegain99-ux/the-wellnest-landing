'use client'

import * as React from 'react'
import Link from 'next/link'
import { Mail, ArrowLeft, CheckCircle } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { cn } from '@/lib/utils'
import {
  AuthShell,
  AuthBrand,
  AuthIntro,
  AuthStatusIcon,
  authCardClass,
  authErrorClass,
  authFieldClass,
  authLabelClass,
  authLinkClass,
  authSubmitClass,
} from '../_components/AuthShell'

export default function RecuperarContrasenaPage() {
  const [email, setEmail] = React.useState('')
  const [isLoading, setIsLoading] = React.useState(false)
  const [isSubmitted, setIsSubmitted] = React.useState(false)
  const [error, setError] = React.useState('')

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setIsLoading(true)
    setError('')

    try {
      const response = await fetch('/api/auth/forgot-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      })

      const data = await response.json()

      if (!response.ok) {
        setError(data.error || 'Ocurrió un error. Intenta de nuevo.')
        return
      }

      setIsSubmitted(true)
    } catch {
      setError('Ocurrió un error. Intenta de nuevo.')
    } finally {
      setIsLoading(false)
    }
  }

  if (isSubmitted) {
    return (
      <AuthShell>
        <div className="w-full max-w-md">
          <div className="mb-8 text-center">
            <AuthBrand />
          </div>

          <div className={cn(authCardClass, 'text-center')} role="status">
            <AuthStatusIcon tone="ok">
              <CheckCircle className="h-8 w-8" strokeWidth={1.5} />
            </AuthStatusIcon>
            <h1 className="mb-4 text-[clamp(28px,3vw,36px)] font-light leading-[1.1] tracking-[-0.02em]">
              Revisa tu correo
            </h1>
            <p className="mb-6 text-earthTone">
              Si <strong className="font-semibold text-foreground">{email}</strong> está registrado, recibirás un enlace
              para restablecer tu contraseña.
            </p>

            <div className="mb-6 rounded-2xl bg-linen p-6 text-left">
              <p className="mb-3 text-sm text-foreground">
                El enlace expirará en <strong>1 hora</strong>. Si no encuentras el correo:
              </p>
              <ul className="space-y-2 text-sm text-earthTone">
                <li className="flex items-start gap-2">
                  <span className="mt-0.5 text-sage-deep" aria-hidden="true">&#8226;</span>
                  Revisa tu carpeta de spam o correo no deseado
                </li>
                <li className="flex items-start gap-2">
                  <span className="mt-0.5 text-sage-deep" aria-hidden="true">&#8226;</span>
                  Verifica que el email ingresado sea correcto
                </li>
                <li className="flex items-start gap-2">
                  <span className="mt-0.5 text-sage-deep" aria-hidden="true">&#8226;</span>
                  Si el problema persiste, contáctanos a contact@wellneststudio.net
                </li>
              </ul>
            </div>

            <Button asChild variant="outline" className={authSubmitClass}>
              <Link href="/login">
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                Volver al inicio de sesión
              </Link>
            </Button>
          </div>
        </div>
      </AuthShell>
    )
  }

  return (
    <AuthShell>
      <div className="w-full max-w-md">
        <AuthIntro
          title="Recuperar contraseña"
          subtitle="Ingresa tu email y te enviaremos un enlace para restablecer tu contraseña"
        />

        <div className={authCardClass}>
          {error && (
            <div role="alert" className={authErrorClass}>
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label htmlFor="recuperar-email" className={authLabelClass}>Email</label>
              <Input
                id="recuperar-email"
                name="email"
                type="email"
                autoComplete="email"
                placeholder="tu@email.com"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                icon={<Mail className="h-5 w-5" aria-hidden="true" />}
                className={authFieldClass()}
              />
            </div>

            <Button type="submit" className={authSubmitClass} isLoading={isLoading}>
              Enviar enlace de recuperación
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
    </AuthShell>
  )
}
