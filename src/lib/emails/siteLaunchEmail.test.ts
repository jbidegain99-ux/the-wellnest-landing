import { describe, expect, it } from 'vitest'
import { buildSiteLaunchEmail, SITE_LAUNCH_SUBJECT } from './siteLaunchEmail'

const base = { baseUrl: 'https://wellneststudio.net/', year: 2026 }

describe('buildSiteLaunchEmail', () => {
  it('saluda por nombre y escapa HTML', () => {
    const { subject, html } = buildSiteLaunchEmail({ ...base, firstName: '<b>Ana</b>' })
    expect(subject).toBe(SITE_LAUNCH_SUBJECT)
    expect(html).toContain('¡Hola, &lt;b&gt;Ana&lt;/b&gt;!')
    expect(html).not.toContain('<b>Ana</b>')
  })

  it('sin nombre usa un saludo genérico', () => {
    expect(buildSiteLaunchEmail({ ...base, firstName: '  ' }).html).toContain('¡Hola!')
  })

  it('usa URLs absolutas sin doble barra y sin WebP (Outlook)', () => {
    const { html } = buildSiteLaunchEmail({ ...base, firstName: 'Ana' })
    expect(html).toContain('href="https://wellneststudio.net/perfil/logros"')
    expect(html).toContain('src="https://wellneststudio.net/images/correo/hero.jpg"')
    expect(html).not.toContain('.net//')
    expect(html).not.toMatch(/\.webp/)
  })
})
