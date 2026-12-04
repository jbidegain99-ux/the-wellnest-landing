import type { MonthStat } from '@/lib/progress/summary'
import { monthFullName, monthShortName, plural } from '@/lib/progress/display'

interface MonthBarsProps {
  months: MonthStat[]
}

/** Barras de clases por mes; cada barra lleva su número visible. */
export function MonthBars({ months }: MonthBarsProps) {
  const max = Math.max(1, ...months.map((m) => m.classes))

  return (
    <ul className="grid grid-cols-6 items-end gap-x-[clamp(8px,2vw,28px)] gap-y-2">
      {months.map((m, i) => {
        const isCurrent = i === months.length - 1
        const pct = m.classes > 0 ? Math.max(5, Math.round((m.classes / max) * 100)) : 2
        return (
          <li key={m.label} className="flex flex-col items-center text-center">
            <span className="sr-only">
              {monthFullName(m.label)}: {plural(m.classes, 'clase', 'clases')}, {m.minutes} min
            </span>
            <span className="text-base font-semibold text-foreground" aria-hidden="true">
              {m.classes}
            </span>
            <span className="mt-1.5 flex h-[104px] w-full items-end justify-center sm:h-[124px]" aria-hidden="true">
              <span
                className={
                  'block w-full max-w-[46px] rounded-b-[4px] rounded-t-[12px] ' +
                  (isCurrent ? 'bg-sage-deep' : m.classes > 0 ? 'bg-sage-light' : 'bg-line')
                }
                style={{ height: `${pct}%` }}
              />
            </span>
            <span
              className={'mt-2.5 text-[14.5px] ' + (isCurrent ? 'font-semibold text-foreground' : 'text-earthTone')}
              aria-hidden="true"
            >
              {monthShortName(m.label)}
            </span>
            <span className="whitespace-nowrap text-[11.5px] text-[#6F6052] sm:text-[12.5px]" aria-hidden="true">
              {m.minutes} min
            </span>
          </li>
        )
      })}
    </ul>
  )
}
