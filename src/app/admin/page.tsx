import {
  DollarSign,
  Users,
  Calendar,
  Package,
  Clock,
  UserCheck,
  AlertTriangle,
} from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { Badge } from '@/components/ui/Badge'
import { formatPrice, formatDate } from '@/lib/utils'
import { prisma } from '@/lib/prisma'
import { EXCLUDED_USER_IDS } from '@/lib/constants'
import {
  getStartOfTodaySV,
  getEndOfTodaySV,
  getStartOfWeekSV,
  getStartOfMonthSV,
  getTimeInSV,
} from '@/lib/utils/timezone'

export const dynamic = 'force-dynamic'

interface DashboardStats {
  monthlyRevenue: number
  totalUsers: number
  newUsersThisMonth: number
  todayReservations: number
  weekReservations: number
  activePackages: number
  activePackageUsers: number
  expiringThisWeek: number
}

interface PopularClass {
  name: string
  count: number
}

interface RecentSale {
  id: string
  userName: string
  packageName: string
  amount: number
  date: Date
}

interface UpcomingClass {
  id: string
  disciplineName: string
  time: string
  instructorName: string
  enrolled: number
  capacity: number
}

async function getDashboardData() {
  const now = new Date()
  const todayStartUTC = getStartOfTodaySV()
  const todayEndUTC = getEndOfTodaySV()
  const weekStartUTC = getStartOfWeekSV()
  const monthStartUTC = getStartOfMonthSV()

  console.log('[Dashboard TZ Debug] nowUTC:', now.toISOString())
  console.log('[Dashboard TZ Debug] todayStartUTC:', todayStartUTC.toISOString())
  console.log('[Dashboard TZ Debug] todayEndUTC:', todayEndUTC.toISOString())

  // Run all queries in parallel
  const [
    monthlyRevenueResult,
    totalUsers,
    newUsersThisMonth,
    todayReservations,
    weekReservations,
    activePackages,
    activePackageUsersRaw,
    expiringThisWeekRaw,
    popularClassesRaw,
    recentSalesRaw,
    todayClasses,
  ] = await Promise.all([
    // Monthly revenue from paid orders (exclude test users)
    prisma.order.aggregate({
      where: {
        status: 'PAID',
        paidAt: { gte: monthStartUTC },
        userId: { notIn: EXCLUDED_USER_IDS },
      },
      _sum: { total: true },
    }),

    // Total users (exclude test users)
    prisma.user.count({
      where: { id: { notIn: EXCLUDED_USER_IDS } },
    }),

    // New users this month (exclude test users)
    prisma.user.count({
      where: { createdAt: { gte: monthStartUTC }, id: { notIn: EXCLUDED_USER_IDS } },
    }),

    // Today's reservations (exclude test users)
    prisma.reservation.count({
      where: {
        status: { in: ['CONFIRMED', 'ATTENDED'] },
        userId: { notIn: EXCLUDED_USER_IDS },
        class: {
          dateTime: { gte: todayStartUTC, lte: todayEndUTC },
        },
      },
    }),

    // This week's reservations (exclude test users)
    prisma.reservation.count({
      where: {
        status: { in: ['CONFIRMED', 'ATTENDED'] },
        userId: { notIn: EXCLUDED_USER_IDS },
        class: {
          dateTime: { gte: weekStartUTC, lte: todayEndUTC },
        },
      },
    }),

    // Active packages (exclude test users)
    prisma.purchase.count({
      where: {
        status: 'ACTIVE',
        classesRemaining: { gt: 0 },
        expiresAt: { gt: now },
        userId: { notIn: EXCLUDED_USER_IDS },
      },
    }),

    // Distinct users with at least one active package (exclude test users)
    prisma.purchase.findMany({
      where: {
        status: 'ACTIVE',
        expiresAt: { gt: now },
        userId: { notIn: EXCLUDED_USER_IDS },
      },
      select: { userId: true },
      distinct: ['userId'],
    }),

    // Packages expiring within 7 days (exclude test users)
    prisma.purchase.findMany({
      where: {
        status: 'ACTIVE',
        expiresAt: {
          gt: now,
          lte: new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000),
        },
        userId: { notIn: EXCLUDED_USER_IDS },
      },
      select: { userId: true },
      distinct: ['userId'],
    }),

    // Popular classes this month (exclude test users)
    prisma.reservation.groupBy({
      by: ['classId'],
      where: {
        status: { in: ['CONFIRMED', 'ATTENDED'] },
        createdAt: { gte: monthStartUTC },
        userId: { notIn: EXCLUDED_USER_IDS },
      },
      _count: true,
      orderBy: { _count: { classId: 'desc' } },
      take: 20,
    }),

    // Recent sales (exclude test users)
    prisma.order.findMany({
      where: { status: 'PAID', userId: { notIn: EXCLUDED_USER_IDS } },
      orderBy: { paidAt: 'desc' },
      take: 5,
      include: {
        user: { select: { name: true } },
        items: {
          include: {
            package: { select: { name: true } },
          },
        },
      },
    }),

    // Today's classes
    prisma.class.findMany({
      where: {
        isCancelled: false,
        dateTime: { gte: todayStartUTC, lte: todayEndUTC },
      },
      include: {
        discipline: { select: { name: true } },
        instructor: { select: { name: true } },
        _count: {
          select: {
            reservations: { where: { status: { in: ['CONFIRMED', 'ATTENDED'] } } },
          },
        },
      },
      orderBy: { dateTime: 'asc' },
    }),
  ])

  // Aggregate popular classes by discipline name
  const classIds = popularClassesRaw.map(r => r.classId)
  const classesWithDiscipline = classIds.length > 0
    ? await prisma.class.findMany({
        where: { id: { in: classIds } },
        select: { id: true, discipline: { select: { name: true } } },
      })
    : []

  const classIdToDiscipline = new Map(classesWithDiscipline.map(c => [c.id, c.discipline.name]))
  const disciplineCounts = new Map<string, number>()
  for (const r of popularClassesRaw) {
    const name = classIdToDiscipline.get(r.classId) || 'Desconocida'
    disciplineCounts.set(name, (disciplineCounts.get(name) || 0) + r._count)
  }
  const popularClasses: PopularClass[] = Array.from(disciplineCounts.entries())
    .sort((a, b) => b[1] - a[1])
    .map(([name, count]) => ({ name, count }))

  // Format recent sales
  const recentSales: RecentSale[] = recentSalesRaw.map(order => ({
    id: order.id,
    userName: order.user.name,
    packageName: order.items.map(i => i.package.name).join(', ') || 'Paquete',
    amount: order.total,
    date: order.paidAt || order.createdAt,
  }))

  // Format today's classes
  const upcomingClasses: UpcomingClass[] = todayClasses.map(cls => ({
    id: cls.id,
    disciplineName: cls.discipline.name,
    time: getTimeInSV(cls.dateTime),
    instructorName: cls.instructor.name,
    enrolled: cls._count.reservations,
    capacity: cls.maxCapacity,
  }))

  const stats: DashboardStats = {
    monthlyRevenue: monthlyRevenueResult._sum.total || 0,
    totalUsers,
    newUsersThisMonth,
    todayReservations,
    weekReservations,
    activePackages,
    activePackageUsers: activePackageUsersRaw.length,
    expiringThisWeek: expiringThisWeekRaw.length,
  }

  return { stats, popularClasses, recentSales, upcomingClasses }
}

export default async function AdminDashboard() {
  const { stats, popularClasses, recentSales, upcomingClasses } = await getDashboardData()

  return (
    <div className="space-y-8 lg:space-y-10">
      {/* Header */}
      <div>
        <h1 className="text-[34px] lg:text-[40px] font-light leading-[1.1] tracking-[-0.02em] text-foreground">
          Dashboard
        </h1>
        <p className="text-earthTone mt-2">
          Bienvenida al panel de administración
        </p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 lg:gap-5">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-earthTone">Ventas del mes</p>
                <p className="text-[34px] font-light leading-none tracking-[-0.02em] text-foreground mt-3 tabular-nums">
                  {formatPrice(stats.monthlyRevenue)}
                </p>
              </div>
              <div className="h-11 w-11 flex-none flex items-center justify-center rounded-full bg-sage-wash">
                <DollarSign className="h-5 w-5 text-sage-deep" strokeWidth={1.6} />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-earthTone">Usuarios totales</p>
                <p className="text-[34px] font-light leading-none tracking-[-0.02em] text-foreground mt-3 tabular-nums">
                  {stats.totalUsers}
                </p>
                {stats.newUsersThisMonth > 0 && (
                  <p className="text-sm font-medium text-sage-deep mt-2">
                    +{stats.newUsersThisMonth} este mes
                  </p>
                )}
              </div>
              <div className="h-11 w-11 flex-none flex items-center justify-center rounded-full bg-sand/20">
                <Users className="h-5 w-5 text-earthTone" strokeWidth={1.6} />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-earthTone">Reservas hoy</p>
                <p className="text-[34px] font-light leading-none tracking-[-0.02em] text-foreground mt-3 tabular-nums">
                  {stats.todayReservations}
                </p>
                <p className="text-sm text-earthTone/80 mt-2">
                  {stats.weekReservations} esta semana
                </p>
              </div>
              <div className="h-11 w-11 flex-none flex items-center justify-center rounded-full bg-sage-wash">
                <Calendar className="h-5 w-5 text-sage-deep" strokeWidth={1.6} />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-earthTone">Paquetes activos</p>
                <p className="text-[34px] font-light leading-none tracking-[-0.02em] text-foreground mt-3 tabular-nums">
                  {stats.activePackages}
                </p>
                <p className="text-sm text-earthTone/80 mt-2">Con clases restantes</p>
              </div>
              <div className="h-11 w-11 flex-none flex items-center justify-center rounded-full bg-linen">
                <Package className="h-5 w-5 text-earthTone" strokeWidth={1.6} />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-earthTone">Usuarios con paquete activo</p>
                <p className="text-[34px] font-light leading-none tracking-[-0.02em] text-foreground mt-3 tabular-nums">
                  {stats.activePackageUsers}
                </p>
                <p className="text-sm text-earthTone/80 mt-2">Con paquete vigente</p>
              </div>
              <div className="h-11 w-11 flex-none flex items-center justify-center rounded-full bg-sage-wash">
                <UserCheck className="h-5 w-5 text-sage-deep" strokeWidth={1.6} />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-earthTone">Vencen esta semana</p>
                <p className="text-[34px] font-light leading-none tracking-[-0.02em] text-foreground mt-3 tabular-nums">
                  {stats.expiringThisWeek}
                </p>
                <p className="text-sm text-earthTone/80 mt-2">Próximos 7 días</p>
              </div>
              <div className="h-11 w-11 flex-none flex items-center justify-center rounded-full bg-sand/20">
                <AlertTriangle className="h-5 w-5 text-[#7A5A2E]" strokeWidth={1.6} />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 lg:gap-5">
        {/* Popular Classes */}
        <Card>
          <CardHeader>
            <CardTitle>Clases más populares</CardTitle>
          </CardHeader>
          <CardContent>
            {popularClasses.length === 0 ? (
              <p className="text-earthTone/80 text-sm py-4 text-center">
                No hay datos de reservas este mes
              </p>
            ) : (
              <div className="divide-y divide-line max-h-64 overflow-y-auto">
                {popularClasses.map((cls) => (
                  <div key={cls.name} className="flex items-center justify-between py-3 first:pt-0">
                    <span className="font-medium text-foreground">{cls.name}</span>
                    <span className="text-sm text-earthTone tabular-nums">{cls.count} reservas</span>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Recent Sales */}
        <Card>
          <CardHeader>
            <CardTitle>Ventas recientes</CardTitle>
          </CardHeader>
          <CardContent>
            {recentSales.length === 0 ? (
              <p className="text-earthTone/80 text-sm py-4 text-center">
                No hay ventas registradas
              </p>
            ) : (
              <div className="divide-y divide-line">
                {recentSales.map((sale) => (
                  <div key={sale.id} className="flex items-center justify-between gap-4 py-3 first:pt-0">
                    <div>
                      <p className="font-medium text-foreground">{sale.userName}</p>
                      <p className="text-sm text-earthTone/80">{sale.packageName}</p>
                    </div>
                    <div className="text-right">
                      <p className="font-medium text-foreground">
                        {formatPrice(sale.amount)}
                      </p>
                      <p className="text-sm text-earthTone/80">
                        {formatDate(sale.date)}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Today's Classes */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Clock className="h-5 w-5 text-sage-deep" strokeWidth={1.6} />
            Clases de hoy
          </CardTitle>
        </CardHeader>
        <CardContent>
          {upcomingClasses.length === 0 ? (
            <p className="text-earthTone/80 text-sm py-4 text-center">
              No hay clases programadas para hoy
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="border-b border-line">
                  <tr>
                    <th className="text-left py-3.5 px-4 text-[11px] font-semibold uppercase tracking-[0.14em] text-earthTone">
                      Clase
                    </th>
                    <th className="text-left py-3.5 px-4 text-[11px] font-semibold uppercase tracking-[0.14em] text-earthTone">
                      Hora
                    </th>
                    <th className="text-left py-3.5 px-4 text-[11px] font-semibold uppercase tracking-[0.14em] text-earthTone">
                      Instructor
                    </th>
                    <th className="text-left py-3.5 px-4 text-[11px] font-semibold uppercase tracking-[0.14em] text-earthTone">
                      Inscritos
                    </th>
                    <th className="text-left py-3.5 px-4 text-[11px] font-semibold uppercase tracking-[0.14em] text-earthTone">
                      Estado
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {upcomingClasses.map((cls) => (
                    <tr key={cls.id}>
                      <td className="py-3 px-4 font-medium text-foreground">
                        {cls.disciplineName}
                      </td>
                      <td className="py-3 px-4 text-earthTone">{cls.time}</td>
                      <td className="py-3 px-4 text-earthTone">{cls.instructorName}</td>
                      <td className="py-3 px-4 text-earthTone">
                        {cls.enrolled}/{cls.capacity}
                      </td>
                      <td className="py-3 px-4">
                        {cls.enrolled >= cls.capacity ? (
                          <Badge variant="error">Lleno</Badge>
                        ) : cls.enrolled >= cls.capacity * 0.8 ? (
                          <Badge variant="warning">Casi lleno</Badge>
                        ) : (
                          <Badge variant="success">Disponible</Badge>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>

    </div>
  )
}
