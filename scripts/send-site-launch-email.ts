/**
 * Correo único de lanzamiento: sitio nuevo + Mis logros.
 *
 * Por defecto apunta a QA (.env) y es DRY-RUN: solo cuenta y lista destinatarias.
 *   npx tsx scripts/send-site-launch-email.ts                      (dry-run)
 *   npx tsx scripts/send-site-launch-email.ts --to alguien@x.com --send   (una sola prueba)
 *   npx tsx scripts/send-site-launch-email.ts --send [--limit 50]  (envío masivo)
 * Contra producción lo decide José: WELLNEST_ENV=prod npx tsx scripts/send-site-launch-email.ts …
 *
 * Destinatarias: cuentas con rol USER, sin repetir correo, sin cuentas @wellnest.test.
 * Se guardan las enviadas en outputs/correo-lanzamiento-enviados.txt: si el envío se corta,
 * volver a correrlo salta a quien ya lo recibió.
 * Exchange Online acepta ~30 correos por minuto por buzón: se manda uno cada 2.1 s.
 */
import './loadEnv'
import { appendFileSync, existsSync, mkdirSync, readFileSync } from 'fs'

const PUBLIC_URL = 'https://wellneststudio.net'
const SENT_LOG = 'outputs/correo-lanzamiento-enviados.txt'
const DELAY_MS = 2100

function argValue(flag: string): string | undefined {
  const i = process.argv.indexOf(flag)
  return i > -1 ? process.argv[i + 1] : undefined
}

async function main() {
  const send = process.argv.includes('--send')
  const to = argValue('--to')
  const limitArg = argValue('--limit')
  const limit = limitArg ? Number(limitArg) : Infinity
  const { prisma } = await import('../src/lib/prisma')
  const { sendEmail } = await import('../src/lib/emailService')
  const { buildSiteLaunchEmail } = await import('../src/lib/emails/siteLaunchEmail')
  const year = new Date().getFullYear()

  if (to) {
    const { subject, html } = buildSiteLaunchEmail({ firstName: 'José', baseUrl: PUBLIC_URL, year })
    if (!send) {
      console.log(`DRY-RUN: se mandaría una prueba a ${to}. Usá --send.`)
    } else {
      const res = await sendEmail({ to, subject: `[Prueba] ${subject}`, html })
      console.log(res.success ? `Prueba enviada a ${to}` : `Falló: ${res.error}`)
    }
    await prisma.$disconnect()
    return
  }

  const users = await prisma.user.findMany({
    where: { role: 'USER' },
    orderBy: { createdAt: 'asc' },
    select: { email: true, name: true },
  })
  const alreadySent = new Set(
    existsSync(SENT_LOG) ? readFileSync(SENT_LOG, 'utf8').split('\n').map((l) => l.trim().toLowerCase()).filter(Boolean) : [],
  )
  const seen = new Set<string>()
  const recipients = users.filter((u) => {
    const email = u.email.trim().toLowerCase()
    if (!email.includes('@') || email.endsWith('@wellnest.test') || seen.has(email)) return false
    seen.add(email)
    return true
  })
  const pending = recipients.filter((u) => !alreadySent.has(u.email.trim().toLowerCase())).slice(0, limit)

  console.log(`${recipients.length} destinatarias (${users.length} cuentas USER); ya enviadas: ${alreadySent.size}; en esta corrida: ${pending.length}`)
  if (!send) {
    pending.slice(0, 15).forEach((u) => console.log(`  - ${u.name} <${u.email}>`))
    if (pending.length > 15) console.log(`  … y ${pending.length - 15} más`)
    console.log(`\nDRY-RUN: no se envió nada. Usá --send. Tardaría ~${Math.ceil((pending.length * DELAY_MS) / 60000)} min.`)
    await prisma.$disconnect()
    return
  }

  mkdirSync('outputs', { recursive: true })
  let ok = 0
  const failed: string[] = []
  for (const u of pending) {
    const firstName = u.name.trim().split(/\s+/)[0] ?? ''
    const { subject, html } = buildSiteLaunchEmail({ firstName, baseUrl: PUBLIC_URL, year })
    const res = await sendEmail({ to: u.email, subject, html })
    if (res.success) {
      ok++
      appendFileSync(SENT_LOG, `${u.email.trim().toLowerCase()}\n`)
    } else failed.push(`${u.email}: ${res.error}`)
    if ((ok + failed.length) % 25 === 0) console.log(`  … ${ok + failed.length}/${pending.length}`)
    await new Promise((resolve) => setTimeout(resolve, DELAY_MS))
  }
  console.log(`Enviados: ${ok}. Fallidos: ${failed.length}`)
  failed.forEach((f) => console.log(`  ✗ ${f}`))
  await prisma.$disconnect()
}

main().catch((e) => {
  console.error(e)
  process.exit(1)
})
