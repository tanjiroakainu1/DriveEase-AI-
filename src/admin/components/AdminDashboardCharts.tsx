import type { ReactNode } from 'react'
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import type { Booking } from '../../lib/bookings'
import type { Car } from '../../data/cars'
import {
  bookingStatusChartData,
  fleetCategoryChartData,
  lastNLocalMonthKeys,
  monthlyBookingsAndRevenue,
  paymentStatusChartData,
} from '../../lib/adminDashboardStats'
import { formatPhp } from '../../lib/currency'

const TOOLTIP_STYLE = {
  borderRadius: 12,
  border: '1px solid rgb(228 228 231)',
  fontSize: 12,
  boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.07)',
}
const GRID_STROKE = '#e4e4e7'

function num(v: unknown): number {
  const n = typeof v === 'number' ? v : Number(v)
  return Number.isFinite(n) ? n : 0
}

function ChartShell({
  title,
  description,
  children,
  empty,
}: {
  title: string
  description: string
  children: ReactNode
  empty?: boolean
}) {
  return (
    <div className="rounded-2xl border border-zinc-200/90 bg-white/95 p-5 shadow-sm ring-1 ring-zinc-900/[0.04] sm:p-6">
      <h3 className="text-sm font-semibold tracking-tight text-zinc-900">{title}</h3>
      <p className="mt-1 text-xs leading-relaxed text-zinc-500">{description}</p>
      <div className="relative mt-4 h-[280px] w-full">
        {empty ? (
          <div className="flex h-full items-center justify-center rounded-xl border border-dashed border-zinc-200/90 bg-zinc-50/50 text-sm text-zinc-500">
            No data in this session yet.
          </div>
        ) : (
          children
        )}
      </div>
    </div>
  )
}

type Props = {
  bookings: Booking[]
  cars: Car[]
}

export function AdminDashboardCharts({ bookings, cars }: Props) {
  const monthKeys = lastNLocalMonthKeys(6)
  const trend = monthlyBookingsAndRevenue(bookings, monthKeys)
  const statusRows = bookingStatusChartData(bookings)
  const paymentRows = paymentStatusChartData(bookings)
  const fleetRows = fleetCategoryChartData(cars)

  const hasBookings = bookings.length > 0
  const hasFleet = cars.length > 0
  const statusPieData = statusRows.filter((r) => r.value > 0)

  return (
    <div className="grid gap-4 lg:grid-cols-2 lg:gap-5">
      <ChartShell
        title="Bookings by status"
        description="Counts from your stored reservations (pending, confirmed, cancelled)."
        empty={!hasBookings}
      >
        {!hasBookings ? null : (
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={statusPieData}
                dataKey="value"
                nameKey="name"
                cx="50%"
                cy="50%"
                innerRadius={58}
                outerRadius={88}
                paddingAngle={2}
              >
                {statusPieData.map((entry) => (
                  <Cell key={entry.name} fill={entry.fill} stroke="transparent" />
                ))}
              </Pie>
              <Tooltip formatter={(v) => [num(v), 'Bookings']} contentStyle={TOOLTIP_STYLE} />
              <Legend
                verticalAlign="bottom"
                height={36}
                formatter={(value) => <span className="text-xs text-zinc-600">{value}</span>}
              />
            </PieChart>
          </ResponsiveContainer>
        )}
      </ChartShell>

      <ChartShell
        title="Payment status"
        description="Paid vs unpaid across all bookings (admin can update in Bookings)."
        empty={!hasBookings}
      >
        {!hasBookings ? null : (
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={paymentRows} margin={{ top: 8, right: 8, left: -8, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke={GRID_STROKE} vertical={false} />
              <XAxis dataKey="name" tick={{ fontSize: 12, fill: '#52525b' }} axisLine={{ stroke: GRID_STROKE }} />
              <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: '#52525b' }} axisLine={false} />
              <Tooltip formatter={(v) => [num(v), 'Bookings']} contentStyle={TOOLTIP_STYLE} />
              <Bar dataKey="value" name="Bookings" radius={[8, 8, 0, 0]}>
                {paymentRows.map((e) => (
                  <Cell key={e.name} fill={e.fill} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        )}
      </ChartShell>

      <ChartShell
        title="Bookings over time"
        description="New bookings per month by created date (last 6 months)."
        empty={!hasBookings}
      >
        {!hasBookings ? null : (
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={trend} margin={{ top: 8, right: 8, left: -8, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke={GRID_STROKE} vertical={false} />
              <XAxis dataKey="label" tick={{ fontSize: 11, fill: '#52525b' }} axisLine={{ stroke: GRID_STROKE }} />
              <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: '#52525b' }} axisLine={false} />
              <Tooltip formatter={(v) => [num(v), 'Bookings']} contentStyle={TOOLTIP_STYLE} />
              <Bar dataKey="bookings" name="Bookings" fill="#7a5daa" radius={[8, 8, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        )}
      </ChartShell>

      <ChartShell
        title="Confirmed revenue by month"
        description="Sum of booking totals where status is confirmed, grouped by month created (PHP)."
        empty={!hasBookings}
      >
        {!hasBookings ? null : (
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={trend} margin={{ top: 8, right: 8, left: -8, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke={GRID_STROKE} vertical={false} />
              <XAxis dataKey="label" tick={{ fontSize: 11, fill: '#52525b' }} axisLine={{ stroke: GRID_STROKE }} />
              <YAxis
                tick={{ fontSize: 11, fill: '#52525b' }}
                axisLine={false}
                tickFormatter={(v) => (v >= 1000 ? `${Math.round(v / 1000)}k` : String(v))}
              />
              <Tooltip
                formatter={(v) => [formatPhp(num(v)), 'Revenue']}
                contentStyle={TOOLTIP_STYLE}
              />
              <Bar dataKey="revenue" name="Revenue" fill="#059669" radius={[8, 8, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        )}
      </ChartShell>

      <div className="lg:col-span-2">
        <ChartShell
          title="Fleet by category"
          description="Vehicles in the catalog today (from Cars management / seed data)."
          empty={!hasFleet}
        >
          {!hasFleet ? null : (
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={fleetRows}
                layout="vertical"
                margin={{ top: 8, right: 16, left: 8, bottom: 0 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke={GRID_STROKE} horizontal={false} />
                <XAxis type="number" allowDecimals={false} tick={{ fontSize: 12, fill: '#52525b' }} />
                <YAxis
                  type="category"
                  dataKey="name"
                  width={88}
                  tick={{ fontSize: 12, fill: '#52525b' }}
                  axisLine={{ stroke: GRID_STROKE }}
                />
                <Tooltip formatter={(v) => [num(v), 'Vehicles']} contentStyle={TOOLTIP_STYLE} />
                <Bar dataKey="count" name="Vehicles" radius={[0, 8, 8, 0]}>
                  {fleetRows.map((e) => (
                    <Cell key={e.name} fill={e.fill} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          )}
        </ChartShell>
      </div>
    </div>
  )
}
