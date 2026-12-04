import { describe, expect, it } from 'vitest'
import { sanitizeAnalyticsUrl } from './analyticsUrl'

const B = 'https://wellneststudio.net'

describe('sanitizeAnalyticsUrl', () => {
  it('deja las páginas públicas igual', () => {
    expect(sanitizeAnalyticsUrl(`${B}/clases`)).toBe(`${B}/clases`)
    expect(sanitizeAnalyticsUrl(`${B}/eventos/villains-ball`)).toBe(`${B}/eventos/villains-ball`)
  })

  it('quita la query salvo utm_* y el hash', () => {
    expect(sanitizeAnalyticsUrl(`${B}/reset-password?token=abc123`)).toBe(`${B}/reset-password`)
    expect(sanitizeAnalyticsUrl(`${B}/perfil/logros?utm_source=correo&email=a@b.com&utm_campaign=lanzamiento#x`)).toBe(
      `${B}/perfil/logros?utm_source=correo&utm_campaign=lanzamiento`,
    )
  })

  it('enmascara tokens e IDs de pedidos', () => {
    expect(sanitizeAnalyticsUrl(`${B}/entrada/tok_secreto`)).toBe(`${B}/entrada/[token]`)
    expect(sanitizeAnalyticsUrl(`${B}/invitacion/xyz`)).toBe(`${B}/invitacion/[token]`)
    expect(sanitizeAnalyticsUrl(`${B}/checkout/payway/ord_1`)).toBe(`${B}/checkout/payway/[orderId]`)
    expect(sanitizeAnalyticsUrl(`${B}/eventos/pedido/acc_9`)).toBe(`${B}/eventos/pedido/[accessToken]`)
  })

  it('no mide el admin ni URLs inválidas', () => {
    expect(sanitizeAnalyticsUrl(`${B}/admin`)).toBeNull()
    expect(sanitizeAnalyticsUrl(`${B}/admin/usuarios/u1`)).toBeNull()
    expect(sanitizeAnalyticsUrl('no es url')).toBeNull()
    expect(sanitizeAnalyticsUrl(`${B}/administracion`)).toBe(`${B}/administracion`)
  })
})
