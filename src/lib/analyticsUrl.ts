// Limpia las URL antes de mandarlas a Vercel Web Analytics: ni tokens ni IDs
// de pedidos, usuarias o clases salen del sitio. El admin no se mide.

/** Rutas cuyo último segmento es un token o un ID privado. */
const PRIVATE_SEGMENT_ROUTES: readonly { prefix: string; placeholder: string }[] = [
  { prefix: '/invitacion/', placeholder: '[token]' },
  { prefix: '/entrada/', placeholder: '[token]' },
  { prefix: '/eventos/pedido/', placeholder: '[accessToken]' },
  { prefix: '/halloween/pedido/', placeholder: '[accessToken]' },
  { prefix: '/checkout/payway/', placeholder: '[orderId]' },
  { prefix: '/checkout/success/', placeholder: '[orderId]' },
]

/**
 * Devuelve la URL sin datos privados, o null si la página no se mide.
 * Solo se conservan los parámetros utm_* (para saber qué correo trajo la visita).
 */
export function sanitizeAnalyticsUrl(raw: string): string | null {
  let url: URL
  try {
    url = new URL(raw)
  } catch {
    return null
  }
  if (url.pathname === '/admin' || url.pathname.startsWith('/admin/')) return null

  for (const { prefix, placeholder } of PRIVATE_SEGMENT_ROUTES) {
    if (url.pathname.startsWith(prefix) && url.pathname.length > prefix.length) {
      url.pathname = `${prefix}${placeholder}`
      break
    }
  }

  const kept = new URLSearchParams()
  url.searchParams.forEach((value, key) => {
    if (key.toLowerCase().startsWith('utm_')) kept.append(key, value)
  })
  url.search = kept.toString()
  url.hash = ''
  return url.toString()
}
