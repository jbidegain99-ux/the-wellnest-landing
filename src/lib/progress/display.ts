// Ayudas de presentación para la página Mi progreso (puras, sin React).

import { AXES, type Axis } from './profiles'

const MONTHS: Record<string, string> = {
  ene: 'enero',
  feb: 'febrero',
  mar: 'marzo',
  abr: 'abril',
  may: 'mayo',
  jun: 'junio',
  jul: 'julio',
  ago: 'agosto',
  sep: 'septiembre',
  oct: 'octubre',
  nov: 'noviembre',
  dic: 'diciembre',
}

/** Los `n` ejes con más peso (descarta ceros); empate → orden de AXES. */
export function topAxes(mix: Record<Axis, number>, n: number): Axis[] {
  return AXES.filter((a) => mix[a] > 0)
    .sort((a, b) => mix[b] - mix[a])
    .slice(0, n)
}

/** "sep 2026" → "septiembre". */
export function monthFullName(label: string): string {
  const abbr = label.split(' ')[0]
  return MONTHS[abbr] ?? label
}

/** "sep 2026" → "Sep". */
export function monthShortName(label: string): string {
  const abbr = label.split(' ')[0]
  return abbr.charAt(0).toUpperCase() + abbr.slice(1)
}

/**
 * Comparación con el mes anterior. Si este mes va por debajo no se muestra
 * ninguna comparación (el mes no ha terminado y no queremos culpa).
 */
export function monthDeltaText(current: number, previous: number, previousLabel: string): string | null {
  if (current === 0 && previous === 0) return null
  if (current < previous) return null
  const month = monthFullName(previousLabel)
  if (current > previous) return `+${current - previous} min vs. ${month}`
  return `Igual que en ${month}`
}

export function plural(n: number, singular: string, pluralForm: string): string {
  return `${n} ${n === 1 ? singular : pluralForm}`
}

export interface KcalRange {
  min: number
  max: number
}

/** "≈ 100–140 kcal". */
export function kcalRangeText(kcal: KcalRange): string {
  return `≈ ${kcal.min}–${kcal.max} kcal`
}

/** Texto para una clase de calma (terapia de sonido): no se estima gasto. */
export const CALM_CLASS_KCAL_TEXT = 'Clase de calma: sin gasto activo'

const CALORIES_PREF_NOTE = 'La preferencia se guarda solo en este dispositivo.'

/**
 * Descripción del interruptor "Mostrar calorías estimadas". Encendido, dice ahí
 * mismo el estimado de la última clase: la tarjeta donde aparece queda varias
 * pantallas arriba y, sin esto, encenderlo parece no hacer nada.
 * `kcal: null` = clase de calma.
 */
export function caloriesPrefDescription(
  show: boolean,
  lastClass: { kcal: KcalRange | null } | null
): string {
  if (!show || !lastClass) return `Aparecen en tu última clase. ${CALORIES_PREF_NOTE}`
  if (!lastClass.kcal) return `Tu última clase fue de calma: sin gasto activo. ${CALORIES_PREF_NOTE}`
  return `Tu última clase: ${kcalRangeText(lastClass.kcal)} activas estimadas. ${CALORIES_PREF_NOTE}`
}
