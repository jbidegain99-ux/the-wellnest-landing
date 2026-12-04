// Correo único de lanzamiento: sitio nuevo + Mis logros.
// HTML de tablas con estilos en línea (Outlook/Hotmail). Imágenes en JPG/PNG
// absolutas a producción: Outlook de escritorio no muestra WebP.

import { escapeHtml } from '@/lib/emailService'

export interface SiteLaunchEmailData {
  firstName: string
  /** Base pública, sin barra final (https://wellneststudio.net). */
  baseUrl: string
  year: number
}

export const SITE_LAUNCH_SUBJECT = 'Estrenamos sitio y Mis logros'

const C = {
  page: '#EFE9E0',
  ink: '#0D0F0D',
  card: '#F5F0E8',
  title: '#1B1E14',
  text: '#453C34',
  muted: '#7A6F64',
  sand: '#C4A77D',
  sandText: '#8A6D45',
  line: '#E0D6C7',
  white: '#FFFFFF',
}

const FONT = "'Quicksand', 'Avenir Next', 'Segoe UI', 'Helvetica Neue', Arial, sans-serif"

interface Step {
  title: string
  text: string
}

const STEPS: readonly Step[] = [
  {
    title: 'Ven a tu clase',
    text: 'Cuando el estudio registra tu asistencia, la clase se suma sola a tu progreso. No tienes que hacer nada más.',
  },
  {
    title: 'Gana medallas',
    text: 'Por tus clases, por probar disciplinas nuevas, por mantener tu racha semanal y por momentos especiales, como una clase antes de las 9:00 o dos el mismo día.',
  },
  {
    title: 'Acepta el reto del mes',
    text: 'Cada mes tienes una meta de clases hecha a tu medida, según tu ritmo de los últimos meses. Cúmplela y ganas la medalla de ese mes.',
  },
]

function step(n: number, s: Step): string {
  return `
                <tr>
                  <td valign="top" width="40" style="padding: 0 0 20px;">
                    <div style="width: 30px; height: 30px; line-height: 30px; border-radius: 15px; background-color: ${C.sand}; color: ${C.title}; font-family: ${FONT}; font-size: 14px; font-weight: 700; text-align: center;">${n}</div>
                  </td>
                  <td valign="top" style="padding: 3px 0 20px 6px;">
                    <p style="margin: 0 0 4px; font-family: ${FONT}; font-size: 16px; font-weight: 600; color: ${C.title}; line-height: 1.3;">${escapeHtml(s.title)}</p>
                    <p style="margin: 0; font-family: ${FONT}; font-size: 14px; color: ${C.text}; line-height: 1.6;">${escapeHtml(s.text)}</p>
                  </td>
                </tr>`
}

function button(href: string, label: string): string {
  return `
              <table role="presentation" cellpadding="0" cellspacing="0" border="0" align="center">
                <tr>
                  <td align="center" bgcolor="${C.sand}" style="border-radius: 999px;">
                    <a href="${escapeHtml(href)}" target="_blank" style="display: inline-block; padding: 14px 34px; font-family: ${FONT}; font-size: 15px; font-weight: 600; color: ${C.title}; text-decoration: none; border-radius: 999px;">${escapeHtml(label)}</a>
                  </td>
                </tr>
              </table>`
}

export function buildSiteLaunchEmail(data: SiteLaunchEmailData): { subject: string; html: string } {
  const base = data.baseUrl.replace(/\/+$/, '')
  const name = data.firstName.trim()
  const greeting = name ? `¡Hola, ${escapeHtml(name)}!` : '¡Hola!'
  const img = (path: string) => escapeHtml(`${base}${path}`)

  const html = `<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <meta name="color-scheme" content="light">
  <title>${escapeHtml(SITE_LAUNCH_SUBJECT)} - Wellnest</title>
  <link href="https://fonts.googleapis.com/css2?family=Quicksand:wght@400;500;600;700&display=swap" rel="stylesheet">
</head>
<body style="margin: 0; padding: 0; background-color: ${C.page};">
  <div style="display: none; max-height: 0; overflow: hidden; opacity: 0; color: transparent;">Renovamos el sitio y ahora cada clase a la que vienes suma medallas.</div>
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color: ${C.page};">
    <tr>
      <td align="center" style="padding: 32px 12px;">
        <table role="presentation" width="560" cellpadding="0" cellspacing="0" border="0" style="width: 100%; max-width: 560px; background-color: ${C.card}; border-radius: 24px; overflow: hidden;">

          <tr>
            <td bgcolor="${C.ink}" style="background-color: ${C.ink}; padding: 28px 36px 24px;">
              <p style="margin: 0; font-family: ${FONT}; font-size: 26px; font-weight: 500; letter-spacing: 2px; color: ${C.white};">wellnest.</p>
              <p style="margin: 6px 0 0; font-family: ${FONT}; font-size: 11px; font-weight: 600; letter-spacing: 3px; color: ${C.sand};">THE SOUL HUB</p>
            </td>
          </tr>
          <tr>
            <td bgcolor="${C.ink}" style="background-color: ${C.ink}; line-height: 0; font-size: 0;">
              <img src="${img('/images/correo/hero.jpg')}" width="560" alt="Tambor con un sol pintado, sostenido por unas manos" style="display: block; width: 100%; max-width: 560px; height: auto; border: 0;">
            </td>
          </tr>
          <tr>
            <td bgcolor="${C.ink}" style="background-color: ${C.ink}; padding: 28px 36px 36px;">
              <h1 style="margin: 0 0 12px; font-family: ${FONT}; font-size: 30px; font-weight: 400; line-height: 1.2; color: ${C.white};">Wellnest se renovó</h1>
              <p style="margin: 0; font-family: ${FONT}; font-size: 15px; line-height: 1.6; color: #D8D1C5;">El mismo estudio de siempre, con un sitio más claro, más cálido y más fácil de usar.</p>
            </td>
          </tr>

          <tr>
            <td style="padding: 36px 36px 8px;">
              <p style="margin: 0 0 12px; font-family: ${FONT}; font-size: 17px; font-weight: 600; color: ${C.title};">${greeting}</p>
              <p style="margin: 0 0 14px; font-family: ${FONT}; font-size: 15px; line-height: 1.65; color: ${C.text};">Estrenamos <a href="${escapeHtml(base)}" target="_blank" style="color: ${C.sandText}; text-decoration: underline;">wellneststudio.net</a>. Ves los horarios, compras tus paquetes y reservas tus clases igual que antes, con tu misma cuenta y contraseña.</p>
              <p style="margin: 0; font-family: ${FONT}; font-size: 15px; line-height: 1.65; color: ${C.text};">Y trae algo nuevo, pensado para acompañarte en tu camino:</p>
            </td>
          </tr>

          <tr>
            <td style="padding: 28px 36px 0;">
              <p style="margin: 0 0 6px; font-family: ${FONT}; font-size: 11px; font-weight: 700; letter-spacing: 3px; color: ${C.sandText};">NUEVO</p>
              <h2 style="margin: 0 0 10px; font-family: ${FONT}; font-size: 26px; font-weight: 400; line-height: 1.2; color: ${C.title};">Mis logros</h2>
              <p style="margin: 0; font-family: ${FONT}; font-size: 15px; line-height: 1.65; color: ${C.text};">Cada clase a la que vienes cuenta. En tu cuenta ahora ves tu progreso y vas ganando medallas mientras practicas.</p>
            </td>
          </tr>
          <tr>
            <td style="padding: 20px 20px 4px; line-height: 0; font-size: 0;">
              <img src="${img('/images/correo/medallas-fila.png')}" width="520" alt="Cuatro medallas de Mis logros: 10 clases, racha de 4 semanas, exploradora de 3 disciplinas y mañanera" style="display: block; width: 100%; max-width: 520px; height: auto; border: 0;">
            </td>
          </tr>

          <tr>
            <td style="padding: 20px 36px 4px;">
              <p style="margin: 0 0 18px; font-family: ${FONT}; font-size: 13px; font-weight: 700; letter-spacing: 2px; color: ${C.muted};">CÓMO FUNCIONA</p>
              <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">${STEPS.map((s, i) => step(i + 1, s)).join('')}
              </table>
            </td>
          </tr>

          <tr>
            <td style="padding: 0 36px;">
              <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color: ${C.white}; border-radius: 16px;">
                <tr>
                  <td style="padding: 20px 22px;">
                    <p style="margin: 0; font-family: ${FONT}; font-size: 14px; line-height: 1.6; color: ${C.text};"><strong style="color: ${C.title};">Ya cuentan tus clases anteriores.</strong> Si has venido antes, entra y descubre las medallas que ya ganaste. Y después de cada clase te llega un resumen corto con lo que sumaste.</p>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <tr>
            <td align="center" style="padding: 32px 36px 12px;">${button(`${base}/perfil/logros`, 'Ver mis logros')}
            </td>
          </tr>
          <tr>
            <td align="center" style="padding: 4px 36px 40px;">
              <p style="margin: 0; font-family: ${FONT}; font-size: 14px; line-height: 1.6; color: ${C.text};">Tu próxima medalla empieza con tu próxima clase.<br><a href="${escapeHtml(`${base}/horarios`)}" target="_blank" style="color: ${C.sandText}; text-decoration: underline;">Reserva en los horarios</a></p>
            </td>
          </tr>

          <tr>
            <td style="padding: 24px 36px 30px; border-top: 1px solid ${C.line};">
              <p style="margin: 0 0 6px; font-family: ${FONT}; font-size: 12px; line-height: 1.6; color: ${C.muted}; text-align: center;">Recibes este correo porque tienes una cuenta en Wellnest.</p>
              <p style="margin: 0; font-family: ${FONT}; font-size: 12px; color: ${C.muted}; text-align: center;">Wellnest &copy; ${data.year} &bull; <a href="mailto:contact@wellneststudio.net" style="color: ${C.muted};">contact@wellneststudio.net</a></p>
            </td>
          </tr>

        </table>
      </td>
    </tr>
  </table>
</body>
</html>`

  return { subject: SITE_LAUNCH_SUBJECT, html }
}
