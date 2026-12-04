'use client'

import * as React from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { Mail, Lock, User, Phone } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { cn } from '@/lib/utils'
import {
  AuthShell,
  AuthIntro,
  PasswordToggle,
  authCardClass,
  authErrorClass,
  authFieldClass,
  authLabelClass,
  authLinkClass,
  authNoticeClass,
  authSubmitClass,
} from '../_components/AuthShell'

export default function RegistroPage() {
  const router = useRouter()

  const [showPassword, setShowPassword] = React.useState(false)
  const [isLoading, setIsLoading] = React.useState(false)
  const [error, setError] = React.useState('')
  const [notice, setNotice] = React.useState('')

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setIsLoading(true)
    setError('')
    setNotice('')

    const formData = new FormData(e.currentTarget)
    const data = {
      name: formData.get('name') as string,
      email: formData.get('email') as string,
      phone: formData.get('phone') as string,
      password: formData.get('password') as string,
    }

    try {
      const response = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      })

      const result = await response.json()

      if (!response.ok) {
        setError(result.error || 'Error al crear cuenta')
      } else if (result.passwordSetupSent) {
        setNotice(result.message)
      } else {
        router.push('/login?registered=true')
      }
    } catch (err) {
      setError('Ocurrió un error. Intenta de nuevo.')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <AuthShell>
      <div className="w-full max-w-md">
        <AuthIntro title="Crea tu cuenta" subtitle="Únete a nuestra comunidad de bienestar" />

        <div className={authCardClass}>
          {error && (
            <div role="alert" className={authErrorClass}>
              {error}
            </div>
          )}

          {notice && (
            <div role="status" className={authNoticeClass}>
              {notice}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label htmlFor="registro-nombre" className={authLabelClass}>Nombre completo</label>
              <Input
                id="registro-nombre"
                name="name"
                type="text"
                autoComplete="name"
                placeholder="Tu nombre"
                required
                icon={<User className="h-5 w-5" aria-hidden="true" />}
                className={authFieldClass()}
              />
            </div>

            <div>
              <label htmlFor="registro-email" className={authLabelClass}>Email</label>
              <Input
                id="registro-email"
                name="email"
                type="email"
                autoComplete="email"
                placeholder="tu@email.com"
                required
                icon={<Mail className="h-5 w-5" aria-hidden="true" />}
                className={authFieldClass()}
              />
            </div>

            <div>
              <label htmlFor="registro-telefono" className={authLabelClass}>Teléfono</label>
              <Input
                id="registro-telefono"
                name="phone"
                type="tel"
                autoComplete="tel"
                placeholder="+503 1234 5678"
                icon={<Phone className="h-5 w-5" aria-hidden="true" />}
                className={authFieldClass()}
              />
            </div>

            <div>
              <label htmlFor="registro-password" className={authLabelClass}>Contraseña</label>
              <div className="relative">
                <Input
                  id="registro-password"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="new-password"
                  placeholder="Mínimo 8 caracteres"
                  required
                  minLength={8}
                  icon={<Lock className="h-5 w-5" aria-hidden="true" />}
                  className={cn(authFieldClass(), 'pr-12')}
                />
                <PasswordToggle shown={showPassword} onToggle={() => setShowPassword(!showPassword)} />
              </div>
            </div>

            <div className="text-[15px]">
              <label className="flex cursor-pointer items-start gap-2.5">
                <input
                  type="checkbox"
                  name="terms"
                  required
                  className="mt-1 h-4 w-4 flex-none rounded accent-[#5A6E4E] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sand"
                />
                <span className="text-earthTone">
                  Acepto los{' '}
                  <Link href="/terminos" className={authLinkClass}>
                    términos y condiciones
                  </Link>{' '}
                  y la{' '}
                  <Link href="/privacidad" className={authLinkClass}>
                    política de privacidad
                  </Link>
                </span>
              </label>
            </div>

            <Button type="submit" className={authSubmitClass} isLoading={isLoading}>
              Crear cuenta
            </Button>
          </form>
        </div>

        <p className="mt-7 text-center text-earthTone">
          ¿Ya tienes cuenta?{' '}
          <Link href="/login" className={authLinkClass}>
            Inicia sesión
          </Link>
        </p>
      </div>
    </AuthShell>
  )
}
