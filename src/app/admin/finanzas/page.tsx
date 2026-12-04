import React from 'react'
import Link from 'next/link'
import {
  DollarSign,
  Landmark,
  Receipt,
  CreditCard,
  ArrowDownRight,
} from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { formatPrice } from '@/lib/utils'
import { prisma } from '@/lib/prisma'
import { EXCLUDED_USER_IDS } from '@/lib/constants'
import { getExcludedPurchaseIds } from '@/lib/excluded-purchases'
import {
  getStartOfMonthSV,
  getStartOfWeekSV,
  getStartOfTodaySV,
} from '@/lib/utils/timezone'
import {
  aggregatePurchases,
  groupByDaySV,
  type RawPurchase,
} from '@/lib/finance/aggregate'
import { classifyPayment, type PaymentMethod } from '@/lib/finance/calculate'
import { getCurrentFinancialConfig } from '@/lib/finance/config'
import { formatInTimeZone } from 'date-fns-tz'

const TZ = 'America/El_Salvador'

type DetailRow = {
  id: string
  userName: string
  userEmail: string
  method: PaymentMethod
  amount: number
  packageName: string
  disciplines: string[]
  createdAt: Date
}

type DisciplineStats = {
  name: string
  revenue: number
  orders: number
  customers: number
}

const DETAIL_METHODS: ReadonlyArray<PaymentMethod> = ['POS', 'MANUAL', 'GIFT']
const NON_REVENUE_METHODS: ReadonlyArray<PaymentMethod> = ['TRIAL', 'GIFT']

export const dynamic = 'force-dynamic'

type Period = 'today' | 'week' | 'month'

const PERIOD_LABELS: Record<Period, string> = {
  today: 'Hoy',
  week: 'Esta semana',
  month: 'Este mes',
}

function resolveRange(period: Period): { start: Date; end: Date } {
  const end = new Date()
  if (period === 'today') return { start: getStartOfTodaySV(), end }
  if (period === 'week') return { start: getStartOfWeekSV(), end }
  return { start: getStartOfMonthSV(), end }
}

async function getFinanzasData(period: Period) {
  const { start, end } = resolveRange(period)
  const excludedIds = await getExcludedPurchaseIds()

  const purchases = await prisma.purchase.findMany({
    where: {
      userId: { notIn: EXCLUDED_USER_IDS },
      ...(excludedIds.length > 0 && { id: { notIn: excludedIds } }),
      createdAt: { gte: start, lte: end },
    },
    select: {
      id: true,
      userId: true,
      finalPrice: true,
      paymentProviderId: true,
      createdAt: true,
      user: { select: { name: true, email: true } },
      package: {
        select: {
          name: true,
          disciplines: {
            select: { discipline: { select: { name: true } } },
          },
        },
      },
    },
  })

  const config = getCurrentFinancialConfig()
  const rows: RawPurchase[] = purchases.map((p) => ({
    id: p.id,
    finalPrice: p.finalPrice,
    paymentProviderId: p.paymentProviderId,
    createdAt: p.createdAt,
  }))

  const detailsByDay = new Map<string, DetailRow[]>()
  const disciplineMap = new Map<
    string,
    { revenue: number; orders: number; customerIds: Set<string> }
  >()

  for (const p of purchases) {
    const method = classifyPayment(p.paymentProviderId)
    const disciplines = p.package?.disciplines.map((d) => d.discipline.name) ?? []
    const packageName = p.package?.name ?? '—'

    if (DETAIL_METHODS.includes(method)) {
      const day = formatInTimeZone(p.createdAt, TZ, 'yyyy-MM-dd')
      const list = detailsByDay.get(day) ?? []
      list.push({
        id: p.id,
        userName: p.user?.name ?? '—',
        userEmail: p.user?.email ?? '',
        method,
        amount: p.finalPrice,
        packageName,
        disciplines,
        createdAt: p.createdAt,
      })
      detailsByDay.set(day, list)
    }

    // Discipline distribution — revenue-generating purchases only,
    // split equally when a package spans multiple disciplines.
    if (!NON_REVENUE_METHODS.includes(method) && disciplines.length > 0) {
      const share = p.finalPrice / disciplines.length
      for (const name of disciplines) {
        let s = disciplineMap.get(name)
        if (!s) {
          s = { revenue: 0, orders: 0, customerIds: new Set() }
          disciplineMap.set(name, s)
        }
        s.revenue += share
        s.orders += 1
        s.customerIds.add(p.userId)
      }
    }
  }

  const disciplines: DisciplineStats[] = Array.from(disciplineMap.entries())
    .map(([name, s]) => ({
      name,
      revenue: Math.round(s.revenue * 100) / 100,
      orders: s.orders,
      customers: s.customerIds.size,
    }))
    .sort((a, b) => b.revenue - a.revenue)

  // Reembolsos aprobados en el periodo — sin restarlos, las cifras quedan
  // sobreestimadas (ese dinero volvió al cliente)
  const refundsAgg = await prisma.refundRequest.aggregate({
    where: {
      status: 'REFUNDED',
      refundedAt: { gte: start, lte: end },
      purchase: { userId: { notIn: EXCLUDED_USER_IDS } },
    },
    _sum: { amount: true },
    _count: { _all: true },
  })

  return {
    totals: aggregatePurchases(rows, config),
    daily: groupByDaySV(rows, config),
    detailsByDay,
    disciplines,
    refunds: {
      total: Math.round((refundsAgg._sum.amount ?? 0) * 100) / 100,
      count: refundsAgg._count._all,
    },
    range: { start, end },
    config,
  }
}

export default async function FinanzasPage({
  searchParams,
}: {
  searchParams?: { period?: string }
}) {
  const rawPeriod = (searchParams?.period ?? 'month') as Period
  const period: Period = (['today', 'week', 'month'] as const).includes(rawPeriod)
    ? rawPeriod
    : 'month'

  const { totals, daily, detailsByDay, disciplines, refunds, range, config } =
    await getFinanzasData(period)

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
        <div>
          <h1 className="text-[34px] sm:text-[40px] font-light leading-[1.1] tracking-[-0.02em] text-foreground">
            Finanzas
          </h1>
          <p className="text-sm text-earthTone mt-2">
            Rango: {range.start.toLocaleDateString('es-SV')} —{' '}
            {range.end.toLocaleDateString('es-SV')} ({PERIOD_LABELS[period]})
          </p>
        </div>

        {/* Period selector */}
        <nav aria-label="Periodo" className="flex gap-1 self-start sm:self-auto bg-white border border-line rounded-full p-1">
          {(Object.keys(PERIOD_LABELS) as Period[]).map((p) => {
            const active = p === period
            return (
              <Link
                key={p}
                href={`/admin/finanzas?period=${p}`}
                aria-current={active ? 'page' : undefined}
                className={
                  'px-4 py-2 text-sm font-semibold rounded-full transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-sage-deep ' +
                  (active
                    ? 'bg-sage text-sage-ink'
                    : 'text-earthTone hover:bg-beige')
                }
              >
                {PERIOD_LABELS[p]}
              </Link>
            )
          })}
        </nav>
      </div>

      {/* Summary cards — Row 1 */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <MetricCard
          icon={<DollarSign className="h-5 w-5 text-sage-deep" />}
          label="Ventas brutas"
          value={formatPrice(totals.bruto)}
          hint={`${totals.count} transacciones`}
          tone="neutral"
        />
        <MetricCard
          icon={<Landmark className="h-5 w-5 text-sage-deep" />}
          label="Dinero al banco (est.)"
          value={formatPrice(totals.neto - refunds.total)}
          hint={
            refunds.total > 0
              ? `Bruto − comisiones − ${formatPrice(refunds.total)} en ${refunds.count} reembolso(s)`
              : 'Bruto − comisiones Cuscatlán'
          }
          tone="positive"
        />
        <MetricCard
          icon={<Receipt className="h-5 w-5 text-earthTone" />}
          label="IVA"
          value={formatPrice(totals.ivaToPayMinistry)}
          hint="Débito ventas − crédito comisiones"
          tone="neutral"
        />
      </div>

      {/* Discount cards — Row 2 */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <DiscountCard label="IVA ventas (débito)" value={totals.iva} />
        <DiscountCard
          label="Comisión Cuscatlán"
          value={totals.feeBase + totals.feeIva}
          detail={`${(config.gatewayFeeRate * 100).toFixed(2)}% + IVA`}
        />
        <DiscountCard
          label="3DS"
          value={totals.tdsFee}
          detail={`$${config.tds3DsPerTransaction.toFixed(2)} + IVA / transacción`}
        />
      </div>

      {/* Breakdown by payment method */}
      <Card>
        <CardHeader>
          <CardTitle>Ventas por método de pago</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-xs font-semibold uppercase tracking-[0.12em] text-earthTone border-b border-line">
                  <th className="py-3">Método</th>
                  <th className="py-3 text-right">Transacciones</th>
                  <th className="py-3 text-right">Bruto</th>
                  <th className="py-3 text-right">% bruto</th>
                  <th className="py-3 text-right">Comisión</th>
                  <th className="py-3 text-right">Neto</th>
                </tr>
              </thead>
              <tbody>
                {(['PAYWAY', 'POS', 'MANUAL'] as const).map((method) => {
                  const m = totals.byMethod[method]
                  if (m.count === 0 || m.bruto === 0) return null
                  const pct = totals.bruto > 0 ? (m.bruto / totals.bruto) * 100 : 0
                  return (
                    <tr key={method} className="border-b border-line hover:bg-beige transition-colors">
                      <td className="py-2">
                        <MethodLabel method={method} />
                      </td>
                      <td className="py-2 text-right tabular-nums">
                        {m.count}
                      </td>
                      <td className="py-2 text-right tabular-nums">
                        {formatPrice(m.bruto)}
                      </td>
                      <td className="py-2 text-right tabular-nums text-earthTone">
                        {pct.toFixed(1)}%
                      </td>
                      <td className="py-2 text-right tabular-nums text-[#8E3F3A]">
                        {m.fee > 0 ? `−${formatPrice(m.fee)}` : '—'}
                      </td>
                      <td className="py-2 text-right tabular-nums font-medium">
                        {formatPrice(m.neto)}
                      </td>
                    </tr>
                  )
                })}
              </tbody>
              <tfoot>
                <tr className="font-semibold text-foreground">
                  <td className="py-3">Total</td>
                  <td className="py-3 text-right tabular-nums">
                    {totals.count}
                  </td>
                  <td className="py-3 text-right tabular-nums">
                    {formatPrice(totals.bruto)}
                  </td>
                  <td className="py-3 text-right tabular-nums text-earthTone">
                    100%
                  </td>
                  <td className="py-3 text-right tabular-nums text-[#8E3F3A]">
                    −{formatPrice(totals.fee)}
                  </td>
                  <td className="py-3 text-right tabular-nums">
                    {formatPrice(totals.neto)}
                  </td>
                </tr>
              </tfoot>
            </table>
          </div>
        </CardContent>
      </Card>

      {/* Discipline distribution */}
      <Card>
        <CardHeader>
          <CardTitle>Distribución por disciplina</CardTitle>
          <p className="text-xs text-earthTone/80 mt-1">
            Ingresos atribuidos equitativamente cuando un paquete cubre varias disciplinas.
            Excluye cortesías y trials.
          </p>
        </CardHeader>
        <CardContent>
          {disciplines.length === 0 ? (
            <p className="text-sm text-earthTone/80 py-8 text-center">
              Sin ventas por disciplina en el rango.
            </p>
          ) : (
            <DisciplineTable disciplines={disciplines} />
          )}
        </CardContent>
      </Card>

      {/* Daily breakdown */}
      <Card>
        <CardHeader>
          <CardTitle>Desglose diario</CardTitle>
        </CardHeader>
        <CardContent>
          {daily.length === 0 ? (
            <p className="text-sm text-earthTone/80 py-8 text-center">
              Sin ventas en el rango seleccionado.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="text-left text-xs font-semibold uppercase tracking-[0.12em] text-earthTone border-b border-line">
                    <th className="py-3">Fecha</th>
                    <th className="py-3 text-right">Transacciones</th>
                    <th className="py-3 text-right">Bruto</th>
                    <th className="py-3 text-right">IVA</th>
                    <th className="py-3 text-right">Comisiones</th>
                    <th className="py-3 text-right">Neto al banco</th>
                  </tr>
                </thead>
                <tbody>
                  {daily.map((d) => {
                    const details = detailsByDay.get(d.day) ?? []
                    return (
                      <React.Fragment key={d.day}>
                        <tr className="border-b border-line">
                          <td className="py-2 font-medium">{d.day}</td>
                          <td className="py-2 text-right tabular-nums">
                            {d.count}
                          </td>
                          <td className="py-2 text-right tabular-nums">
                            {formatPrice(d.bruto)}
                          </td>
                          <td className="py-2 text-right tabular-nums text-earthTone">
                            {formatPrice(d.iva)}
                          </td>
                          <td className="py-2 text-right tabular-nums text-[#8E3F3A]">
                            {d.fee > 0 ? `−${formatPrice(d.fee)}` : '—'}
                          </td>
                          <td className="py-2 text-right tabular-nums font-medium text-sage-deep">
                            {formatPrice(d.neto)}
                          </td>
                        </tr>
                        {details.length > 0 && (
                          <tr className="border-b border-line bg-beige/60">
                            <td colSpan={6} className="py-2 px-3">
                              <p className="text-xs font-semibold uppercase tracking-[0.12em] text-earthTone mb-2">
                                POS / Transferencia / Cortesías
                              </p>
                              <ul className="space-y-1.5">
                                {details.map((row) => (
                                  <li
                                    key={row.id}
                                    className="flex items-start justify-between gap-3 text-xs"
                                  >
                                    <div className="flex items-start gap-2 min-w-0 flex-1">
                                      <DetailMethodBadge method={row.method} />
                                      <div className="min-w-0 flex-1">
                                        <div className="flex items-center gap-2 min-w-0">
                                          <span className="truncate text-foreground font-medium">
                                            {row.userName}
                                          </span>
                                          <span className="truncate text-earthTone/60">
                                            {row.userEmail}
                                          </span>
                                        </div>
                                        <div className="flex items-center gap-2 text-[11px] text-earthTone/80 mt-0.5">
                                          <span className="truncate">
                                            {row.packageName}
                                          </span>
                                          {row.disciplines.length > 0 && (
                                            <>
                                              <span>·</span>
                                              <span className="truncate">
                                                {row.disciplines.join(', ')}
                                              </span>
                                            </>
                                          )}
                                          <span>·</span>
                                          <span className="tabular-nums">
                                            {formatInTimeZone(row.createdAt, TZ, 'HH:mm')}
                                          </span>
                                        </div>
                                      </div>
                                    </div>
                                    <span className="tabular-nums text-foreground whitespace-nowrap">
                                      {row.method === 'GIFT'
                                        ? 'Cortesía'
                                        : formatPrice(row.amount)}
                                    </span>
                                  </li>
                                ))}
                              </ul>
                            </td>
                          </tr>
                        )}
                      </React.Fragment>
                    )
                  })}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}

function MetricCard({
  icon,
  label,
  value,
  hint,
  tone,
}: {
  icon: React.ReactNode
  label: string
  value: string
  hint: string
  tone: 'neutral' | 'positive'
}) {
  return (
    <Card>
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between">
          <p className="text-xs font-semibold uppercase tracking-[0.12em] text-earthTone">{label}</p>
          {icon}
        </div>
      </CardHeader>
      <CardContent>
        <p
          className={
            'text-[34px] font-light leading-none tracking-[-0.02em] tabular-nums ' +
            (tone === 'positive' ? 'text-sage-deep' : 'text-foreground')
          }
        >
          {value}
        </p>
        <p className="text-xs text-earthTone/80 mt-2">{hint}</p>
      </CardContent>
    </Card>
  )
}

function DiscountCard({
  label,
  value,
  detail,
}: {
  label: string
  value: number
  detail?: string
}) {
  return (
    <Card>
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between">
          <p className="text-xs font-semibold uppercase tracking-[0.12em] text-earthTone">
            {label}
          </p>
          <ArrowDownRight className="h-4 w-4 text-earthTone/60" />
        </div>
      </CardHeader>
      <CardContent>
        <p className="text-2xl font-light tracking-[-0.01em] text-foreground tabular-nums">
          {value > 0 ? `−${formatPrice(value)}` : formatPrice(0)}
        </p>
        {detail && <p className="text-xs text-earthTone/80 mt-1">{detail}</p>}
      </CardContent>
    </Card>
  )
}

function DetailMethodBadge({ method }: { method: PaymentMethod }) {
  const cfg: Partial<Record<PaymentMethod, { label: string; className: string }>> = {
    POS: { label: 'POS', className: 'bg-sand/25 text-foreground' },
    MANUAL: { label: 'Transferencia', className: 'bg-[#F6EBD9] text-[#7A5A2E]' },
    GIFT: { label: 'Cortesía', className: 'bg-white border border-line-strong text-earthTone' },
  }
  const c = cfg[method] ?? { label: method, className: 'bg-beige text-foreground' }
  return (
    <span
      className={
        'inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold shrink-0 ' +
        c.className
      }
    >
      {c.label}
    </span>
  )
}

const DISCIPLINE_COLORS = [
  '#5A6E4E',
  '#C4A77D',
  '#9CAF88',
  '#453C34',
  '#B4C5A3',
  '#D9BC8E',
]

function DisciplineTable({ disciplines }: { disciplines: DisciplineStats[] }) {
  const total = disciplines.reduce((sum, d) => sum + d.revenue, 0)
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="text-left text-xs font-semibold uppercase tracking-[0.12em] text-earthTone border-b border-line">
            <th className="py-3 w-8">#</th>
            <th className="py-3">Disciplina</th>
            <th className="py-3 text-right">Ingresos</th>
            <th className="py-3 text-right">Clientes</th>
            <th className="py-3 text-right">Órdenes</th>
            <th className="py-3 text-right w-[28%]">%</th>
          </tr>
        </thead>
        <tbody>
          {disciplines.map((d, i) => {
            const pct = total > 0 ? (d.revenue / total) * 100 : 0
            const color = DISCIPLINE_COLORS[i % DISCIPLINE_COLORS.length]
            return (
              <tr key={d.name} className="border-b border-line hover:bg-beige transition-colors">
                <td className="py-2 text-earthTone/80 tabular-nums">{i + 1}</td>
                <td className="py-2">
                  <span className="inline-flex items-center gap-2">
                    <span
                      className="inline-block h-2.5 w-2.5 rounded-full shrink-0"
                      style={{ backgroundColor: color }}
                    />
                    {d.name}
                  </span>
                </td>
                <td className="py-2 text-right tabular-nums font-medium">
                  {formatPrice(d.revenue)}
                </td>
                <td className="py-2 text-right tabular-nums text-earthTone">
                  {d.customers}
                </td>
                <td className="py-2 text-right tabular-nums text-earthTone">
                  {d.orders}
                </td>
                <td className="py-2 pl-4">
                  <div className="flex items-center gap-2">
                    <div className="flex-1 h-1.5 bg-line rounded-full overflow-hidden">
                      <div
                        className="h-full rounded-full"
                        style={{ width: `${pct}%`, backgroundColor: color }}
                      />
                    </div>
                    <span className="tabular-nums text-xs text-earthTone w-12 text-right">
                      {pct.toFixed(1)}%
                    </span>
                  </div>
                </td>
              </tr>
            )
          })}
        </tbody>
        <tfoot>
          <tr className="font-semibold text-foreground">
            <td className="py-3" colSpan={2}>Total</td>
            <td className="py-3 text-right tabular-nums">{formatPrice(total)}</td>
            <td className="py-3" colSpan={3} />
          </tr>
        </tfoot>
      </table>
    </div>
  )
}

type RevenueMethod = 'PAYWAY' | 'POS' | 'MANUAL'

function MethodLabel({ method }: { method: RevenueMethod }) {
  const cfg: Record<RevenueMethod, { label: string; className: string; icon: React.ReactNode }> = {
    PAYWAY: {
      label: 'Pago en línea',
      className: 'bg-sage-wash text-sage-deep',
      icon: <CreditCard className="h-3.5 w-3.5" />,
    },
    POS: {
      label: 'Pago por POS',
      className: 'bg-sand/25 text-foreground',
      icon: <CreditCard className="h-3.5 w-3.5" />,
    },
    MANUAL: {
      label: 'Transferencia / Efectivo',
      className: 'bg-[#F6EBD9] text-[#7A5A2E]',
      icon: <DollarSign className="h-3.5 w-3.5" />,
    },
  }
  const c = cfg[method]
  return (
    <span
      className={
        'inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold ' +
        c.className
      }
    >
      {c.icon}
      {c.label}
    </span>
  )
}
