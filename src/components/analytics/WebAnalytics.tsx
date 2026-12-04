'use client'

import { Analytics, type BeforeSendEvent } from '@vercel/analytics/next'
import { sanitizeAnalyticsUrl } from '@/lib/analyticsUrl'

function beforeSend(event: BeforeSendEvent): BeforeSendEvent | null {
  const url = sanitizeAnalyticsUrl(event.url)
  return url ? { ...event, url } : null
}

/** Vercel Web Analytics (sin cookies), con las URL limpias de tokens e IDs. */
export function WebAnalytics() {
  return <Analytics beforeSend={beforeSend} />
}
