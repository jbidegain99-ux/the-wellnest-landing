'use client'

import * as React from 'react'
import Link from 'next/link'
import { useRouter, useSearchParams } from 'next/navigation'
import { signIn } from 'next-auth/react'
import { Mail, Lock } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { cn } from '@/lib/utils'
import {
  AuthShell,
  AuthIntro,
  AuthSkeleton,
  PasswordToggle,
  authCardClass,
  authErrorClass,
  authFieldClass,
  authLabelClass,
  authLinkClass,
  authNoticeClass,
  authSubmitClass,
} from '../_components/AuthShell'

// Solo rutas internas: un redirect absoluto (https://evil.com) convertiría el
// login en un open redirect para phishing post-autenticación. callbackUrl de
// NextAuth puede venir como URL absoluta del mismo origen — se acepta solo esa.
function safeInternalPath(value: string | null): string | null {
  if (!value) return null
  if (value.startsWith('/') && !value.startsWith('//') && !value.includes('\\')) {
    return value
  }
  try {
    const url = new URL(value)
    if (typeof window !== 'undefined' && url.origin === window.location.origin) {
      return url.pathname + url.search
    }
  } catch {
    // no es URL válida
  }
  return null
}

function LoginForm() {
  const router = useRouter()
  const searchParams = useSearchParams()
  // redirect propio o callbackUrl que setea el middleware de NextAuth en
  // deep-links protegidos — antes se ignoraba y aterrizaban en la home
  const redirect =
    safeInternalPath(searchParams.get('redirect')) ??
    safeInternalPath(searchParams.get('callbackUrl')) ??
    '/'

  const [showPassword, setShowPassword] = React.useState(false)
  const [isLoading, setIsLoading] = React.useState(false)
  const [error, setError] = React.useState('')
  const passwordChanged = searchParams.get('passwordChanged') === '1'

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setIsLoading(true)
    setError('')

    const formData = new FormData(e.currentTarget)
    const email = formData.get('email') as string
    const password = formData.get('password') as string

    try {
      const result = await signIn('credentials', {
        email,
        password,
        redirect: false,
      })

      if (result?.error) {
        setError('Email o contraseña incorrectos')
      } else {
        router.push(redirect)
        router.refresh()
      }
    } catch {
      setError('Ocurrió un error. Intenta de nuevo.')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="w-full max-w-md">
      <AuthIntro title="Bienvenida de vuelta" subtitle="Inicia sesión para reservar tus clases" />

      <div className={authCardClass}>
        {passwordChanged && !error && (
          <div role="status" className={authNoticeClass}>
            Tu contraseña fue actualizada. Inicia sesión con la nueva contraseña.
          </div>
        )}
        {error && (
          <div role="alert" className={authErrorClass}>
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label htmlFor="login-email" className={authLabelClass}>Email</label>
            <Input
              id="login-email"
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
            <label htmlFor="login-password" className={authLabelClass}>Contraseña</label>
            <div className="relative">
              <Input
                id="login-password"
                name="password"
                type={showPassword ? 'text' : 'password'}
                autoComplete="current-password"
                placeholder="••••••••"
                required
                icon={<Lock className="h-5 w-5" aria-hidden="true" />}
                className={cn(authFieldClass(), 'pr-12')}
              />
              <PasswordToggle shown={showPassword} onToggle={() => setShowPassword(!showPassword)} />
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 text-[15px]">
            <label className="flex cursor-pointer items-center gap-2">
              <input
                type="checkbox"
                name="remember"
                className="h-4 w-4 rounded accent-[#5A6E4E] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sand"
              />
              <span className="text-earthTone">Recordarme</span>
            </label>
            <Link href="/recuperar-contrasena" className={authLinkClass}>
              ¿Olvidaste tu contraseña?
            </Link>
          </div>

          <Button type="submit" className={authSubmitClass} isLoading={isLoading}>
            Iniciar sesión
          </Button>
        </form>
      </div>

      <p className="mt-7 text-center text-earthTone">
        ¿No tienes cuenta?{' '}
        <Link href="/registro" className={authLinkClass}>
          Regístrate gratis
        </Link>
      </p>
    </div>
  )
}

export default function LoginPage() {
  return (
    <AuthShell>
      <React.Suspense fallback={<AuthSkeleton />}>
        <LoginForm />
      </React.Suspense>
    </AuthShell>
  )
}
