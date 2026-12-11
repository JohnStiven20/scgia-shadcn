import { useEffect } from "react"
import { BarChart3, ClipboardCheck, Coins, Layers3, ListChecks } from "lucide-react"
import {
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
} from "recharts"

import { ProductionStatCard } from "../../components/ProductionStatCard"
import { useGetCommonProductionWorkersQuery, useGetProductionSummaryQuery, useGetProductionTasksQuery } from "../../api/productionApi"
import type { WorkerProductionResponse } from "../../interface/common/ProductionResponses"
import { OrangeWorkersTable } from "../orange/components/OrangeWorkersTable"

type MovistarProductionDashboardProps = {
  providerId: number
  startDate: string
  endDate: string
  refreshToken?: number
  onWorkerClick?: (providerId: number, worker: WorkerProductionResponse) => void
}

const numberFormatter = new Intl.NumberFormat("es-ES", { maximumFractionDigits: 2 })
const amountFormatter = new Intl.NumberFormat("es-ES", {
  style: "currency",
  currency: "EUR",
})
const chartPalette = ["#019df4", "#0b74c9", "#35b9f5", "#6cccf7", "#005b9a", "#8bdafa"]

function PercentageBar({ value }: { value: number }) {
  const percentage = Math.max(0, Math.min(100, value))

  return (
    <div className="flex min-w-28 items-center gap-2">
      <span className="w-12 shrink-0 text-right text-xs">{numberFormatter.format(value)} %</span>
      <span className="h-1.5 min-w-12 flex-1 overflow-hidden rounded-full bg-muted">
        <span className="block h-full rounded-full bg-[#019df4]" style={{ width: `${percentage}%` }} />
      </span>
    </div>
  )
}

function MovistarStats({ summary, isLoading }: { summary?: { totalOrders: number; taskTypes: number; totalPoints: number; totalAmount: number }; isLoading: boolean }) {
  const value = (formatted: string) => (isLoading ? "—" : formatted)

  return (
    <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
      <ProductionStatCard
        label="Órdenes realizadas"
        value={value(numberFormatter.format(summary?.totalOrders ?? 0))}
        icon={<ClipboardCheck className="size-7" aria-hidden="true" />}
        iconClassName="bg-blue-50 text-blue-600 dark:bg-blue-950/40 dark:text-blue-400"
      />
      <ProductionStatCard
        label="Tipos de tareas"
        value={value(numberFormatter.format(summary?.taskTypes ?? 0))}
        icon={<ListChecks className="size-7" aria-hidden="true" />}
        iconClassName="bg-violet-50 text-violet-600 dark:bg-violet-950/40 dark:text-violet-400"
      />
      <ProductionStatCard
        label="Puntos totales"
        value={value(numberFormatter.format(summary?.totalPoints ?? 0))}
        icon={<Layers3 className="size-7" aria-hidden="true" />}
        iconClassName="bg-emerald-50 text-emerald-600 dark:bg-emerald-950/40 dark:text-emerald-400"
      />
      <ProductionStatCard
        label="Importe total"
        value={value(amountFormatter.format(summary?.totalAmount ?? 0))}
        icon={<Coins className="size-7" aria-hidden="true" />}
        iconClassName="bg-amber-50 text-amber-600 dark:bg-amber-950/40 dark:text-amber-400"
      />
    </div>
  )
}

export function MovistarProductionDashboard({
  providerId,
  startDate,
  endDate,
  refreshToken = 0,
  onWorkerClick,
}: MovistarProductionDashboardProps) {
  const query = useGetProductionTasksQuery(
    { providerId, startDate, endDate },
    { refetchOnMountOrArgChange: true },
  )
  const workersQuery = useGetCommonProductionWorkersQuery(
    { providerId, startDate, endDate },
    { refetchOnMountOrArgChange: true },
  )
  const summaryQuery = useGetProductionSummaryQuery(
    { providerId, startDate, endDate },
    { refetchOnMountOrArgChange: true },
  )
  const { refetch } = query
  const { refetch: refetchWorkers } = workersQuery
  const { refetch: refetchSummary } = summaryQuery
  const tasks = query.data ?? []
  const totalAmount = summaryQuery.data?.totalAmount ?? 0

  useEffect(() => {
    if (refreshToken > 0) void Promise.all([refetch(), refetchWorkers(), refetchSummary()])
  }, [refreshToken, refetch, refetchWorkers, refetchSummary])

  return (
    <div className="flex flex-col gap-3">
      <MovistarStats summary={summaryQuery.data} isLoading={summaryQuery.isLoading} />

      <div className="grid gap-4 xl:grid-cols-[1.08fr_1fr]">
      <section className="rounded-lg border bg-card p-4 shadow-xs" aria-label="Importe por tarea de Movistar">
        <div className="mb-3 flex items-center gap-2">
          <BarChart3 className="size-5 text-[#019df4]" aria-hidden="true" />
          <div>
            <h2 className="text-base font-bold">Producción económica por tareas</h2>
            <p className="text-xs text-muted-foreground">Importe generado en el periodo seleccionado.</p>
          </div>
        </div>
        {query.isLoading ? (
          <div className="grid min-h-64 place-items-center text-sm text-muted-foreground">Cargando producción…</div>
        ) : query.isError ? (
          <div className="grid min-h-64 place-items-center text-sm text-destructive">No se pudo cargar la producción de Movistar.</div>
        ) : tasks.length === 0 ? (
          <div className="grid min-h-64 place-items-center text-sm text-muted-foreground">No hay datos para el periodo seleccionado.</div>
        ) : (
          <div className="grid items-center gap-3 md:grid-cols-[210px_minmax(0,1fr)]">
            <div className="relative h-48 min-w-0">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={tasks}
                    dataKey="amount"
                    nameKey="taskName"
                    innerRadius="60%"
                    outerRadius="82%"
                    paddingAngle={1}
                    stroke="hsl(var(--background))"
                    strokeWidth={2}
                  >
                    {tasks.map((task, index) => (
                      <Cell key={`${task.taskTypeId}-${index}`} fill={chartPalette[index % chartPalette.length]} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(value) => amountFormatter.format(Number(value))} />
                </PieChart>
              </ResponsiveContainer>
              <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
                <strong className="text-lg font-bold">{amountFormatter.format(totalAmount)}</strong>
                <span className="text-xs text-muted-foreground">Total</span>
              </div>
            </div>
            <ul className="min-w-0 divide-y">
              {tasks.map((task, index) => (
                <li key={task.taskTypeId} className="flex min-w-0 items-center justify-between gap-2 py-1.5 text-xs first:pt-0 last:pb-0">
                  <span className="flex min-w-0 items-center gap-1.5">
                    <span className="size-2.5 shrink-0 rounded-full" style={{ backgroundColor: chartPalette[index % chartPalette.length] }} />
                    <span className="truncate" title={task.taskName}>{task.taskName}</span>
                  </span>
                  <span className="shrink-0 text-right text-xs font-medium">{amountFormatter.format(task.amount)}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </section>
      <OrangeWorkersTable
        workers={workersQuery.data ?? []}
        isLoading={workersQuery.isLoading}
        isError={workersQuery.isError}
        onWorkerClick={(worker) => onWorkerClick?.(providerId, worker)}
      />
      </div>

      <section className="min-w-0 rounded-lg border bg-card p-4 shadow-xs" aria-label="Detalle de tareas de Movistar">
        <div className="mb-3 flex items-center gap-2">
          <Layers3 className="size-5 text-[#019df4]" aria-hidden="true" />
          <h2 className="text-base font-bold">Detalle de tareas</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[820px] text-xs">
            <thead>
              <tr className="border-b text-left text-muted-foreground">
                <th className="w-12 px-2 py-2 text-center">#</th>
                <th className="px-2 py-2">Tarea</th>
                <th className="px-2 py-2 text-right">Órdenes</th>
                <th className="px-2 py-2 text-right">Puntos</th>
                <th className="px-2 py-2 text-right">Importe</th>
                <th className="px-2 py-2">% órdenes</th>
                <th className="px-2 py-2">% importe</th>
              </tr>
            </thead>
            <tbody>
              {query.isLoading ? (
                <tr><td colSpan={7} className="py-10 text-center text-muted-foreground">Cargando tareas…</td></tr>
              ) : query.isError ? (
                <tr><td colSpan={7} className="py-10 text-center text-muted-foreground">No se pudo cargar el detalle.</td></tr>
              ) : tasks.length === 0 ? (
                <tr><td colSpan={7} className="py-10 text-center text-muted-foreground">No hay tareas para el periodo seleccionado.</td></tr>
              ) : tasks.map((task) => (
                <tr key={task.taskTypeId} className="border-b last:border-0">
                  <td className="px-2 py-2 text-center text-muted-foreground">{task.position}</td>
                  <td className="px-2 py-2 font-semibold">{task.taskName}</td>
                  <td className="px-2 py-2 text-right">{numberFormatter.format(task.orders)}</td>
                  <td className="px-2 py-2 text-right">{numberFormatter.format(task.points)}</td>
                  <td className="px-2 py-2 text-right font-medium">{amountFormatter.format(task.amount)}</td>
                  <td className="px-2 py-2"><PercentageBar value={task.ordersPercentage} /></td>
                  <td className="px-2 py-2"><PercentageBar value={task.amountPercentage} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  )
}
