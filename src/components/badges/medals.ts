// Medallas ilustradas (WebP en public/images/medallas). Las que no tienen
// imagen usan el SVG de renderBadgeSvg.

/**
 * Logros fijos con las dos piezas: `<id>.webp` (ganada) y
 * `<id>-por-ganar.webp` (por ganar, para fondo claro).
 */
const FIXED_IDS: ReadonlySet<string> = new Set([
  'aniversario-1',
  'aniversario-2',
  'aniversario-3',
  'calma-60',
  'calma-180',
  'calma-600',
  'calma-1200',
  'clases-1',
  'clases-5',
  'clases-10',
  'clases-25',
  'clases-50',
  'clases-75',
  'clases-100',
  'clases-150',
  'disciplina-aro-1',
  'disciplina-aro-10',
  'disciplina-aro-25',
  'disciplina-aro-50',
  'disciplina-aro-100',
  'disciplina-baile-1',
  'disciplina-baile-10',
  'disciplina-baile-25',
  'disciplina-baile-50',
  'disciplina-baile-100',
  'disciplina-pilates-1',
  'disciplina-pilates-10',
  'disciplina-pilates-25',
  'disciplina-pilates-50',
  'disciplina-pilates-100',
  'disciplina-pole-1',
  'disciplina-pole-10',
  'disciplina-pole-25',
  'disciplina-pole-50',
  'disciplina-pole-100',
  'disciplina-soundbath-1',
  'disciplina-soundbath-10',
  'disciplina-soundbath-25',
  'disciplina-soundbath-50',
  'disciplina-soundbath-100',
  'disciplina-telas-1',
  'disciplina-telas-10',
  'disciplina-telas-25',
  'disciplina-telas-50',
  'disciplina-telas-100',
  'disciplina-yoga-1',
  'disciplina-yoga-10',
  'disciplina-yoga-25',
  'disciplina-yoga-50',
  'disciplina-yoga-100',
  'exploradora-3',
  'exploradora-5',
  'exploradora-7',
  'momento-atardecer',
  'momento-doble',
  'momento-finde',
  'momento-manianera',
  'momento-semana-completa',
  'racha-2',
  'racha-4',
  'racha-8',
  'racha-12',
  'racha-26',
  'racha-52',
  'semanas-1',
  'semanas-5',
  'semanas-10',
  'semanas-25',
  'semanas-50',
])

/** Retos ganados con emblema: se buscan por mes (`reto-MM.webp`), sin importar el año. */
const RETO_MONTHS: ReadonlySet<string> = new Set(['04', '05', '06', '08', '10', '11'])

const BASE = '/images/medallas'

/** Ruta de la medalla ilustrada, o `null` si ese logro (en ese estado) no tiene imagen. */
export function medalImage(id: string, locked: boolean): string | null {
  if (FIXED_IDS.has(id)) return `${BASE}/${id}${locked ? '-por-ganar' : ''}.webp`
  const reto = id.match(/^reto-\d{4}-(\d{2})$/)
  if (reto && !locked && RETO_MONTHS.has(reto[1])) return `${BASE}/reto-${reto[1]}.webp`
  return null
}
