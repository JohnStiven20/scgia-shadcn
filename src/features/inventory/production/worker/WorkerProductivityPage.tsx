import { ArrowLeft } from "lucide-react"
import { format, subDays } from "date-fns"
import { useEffect, useState } from "react"
import { useLocation, useNavigate, useParams } from "react-router-dom"

import { DatePicker } from "@/components/general"
import { Button } from "@/components/ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { useGetWorkerProductivityQuery } from "../api/workerProductivityApi"
import type { WorkerProductivityMode } from "../interface/WorkerProductivityResponse"
import { OrangeEconomicChart } from "../provider/orange/components/OrangeEconomicChart"
import { OrangeProductionStats } from "../provider/orange/components/OrangeProductionStats"
import { OrangeTaskProductionTable } from "../provider/orange/components/OrangeTaskProductionTable"
import type { OrangeTaskProductionResponse } from "../interface/orange/OrangeTaskProductionResponse"

type WorkerProductivityPageProps = {
  providerKind: "orange" | "movistar"
}

type WorkerProductivityLocationState = {
  providerId?: number
  workerId?: number
  workerName?: string
  providerName?: string
  startDate?: string
  endDate?: string
}

type StoredWorkerProductivityFilters = {
  startDate?: string
  endDate?: string
  mode?: WorkerProductivityMode
}

function getInitialDates() {
  const endDate = new Date()
  return { startDate: subDays(endDate, 30), endDate }
}

function parseDate(value: string | undefined, fallback: Date) {
  if (!value) return fallback
  const date = new Date(`${value}T00:00:00`)
  return Number.isNaN(date.getTime()) ? fallback : date
}

function getStorageKey(providerKind: WorkerProductivityPageProps["providerKind"], providerId: number, workerId: number) {
  return `scgia:production:worker-productivity:${providerKind}:${providerId}:${workerId}`
}

function readStoredFilters(key: string): StoredWorkerProductivityFilters {
  if (typeof window === "undefined") return {}

  try {
    const stored = window.localStorage.getItem(key)
    return stored ? JSON.parse(stored) as StoredWorkerProductivityFilters : {}
  } catch {
    return {}
  }
}

export function WorkerProductivityPage({ providerKind }: WorkerProductivityPageProps) {
  const navigate = useNavigate()
  const location = useLocation()
  const { workerId: workerIdParam } = useParams<{ workerId: string }>()
  const state = (location.state as WorkerProductivityLocationState | null) ?? {}
  const initialDates = getInitialDates()
  const providerId = state.providerId ?? 0
  const workerId = Number(workerIdParam ?? state.workerId ?? 0)
  const storageKey = getStorageKey(providerKind, providerId, workerId)
  const [mode, setMode] = useState<WorkerProductivityMode>(() => readStoredFilters(storageKey).mode ?? "EMPLOYEE")
  const [dateRange, setDateRange] = useState(() => ({
    startDate: parseDate(readStoredFilters(storageKey).startDate ?? state.startDate, initialDates.startDate),
    endDate: parseDate(readStoredFilters(storageKey).endDate ?? state.endDate, initialDates.endDate),
  }))

  const startDate = format(dateRange.startDate, "yyyy-MM-dd")
  const endDate = format(dateRange.endDate, "yyyy-MM-dd")
  const productivityQuery = useGetWorkerProductivityQuery(
    { workerId, providerId, startDate, endDate, mode },
    { skip: workerId <= 0 || providerId <= 0, refetchOnMountOrArgChange: true },
  )
  const response = productivityQuery.data
  const tasks: OrangeTaskProductionResponse[] = (response?.tasks ?? []).map((task) => ({
    taskTypeId: task.taskTypeId,
    taskName: task.taskName,
    orders: task.tasks,
    points: task.points,
    amount: task.amount,
    ordersPercentage: task.tasksPercentage,
    amountPercentage: task.amountPercentage,
  }))
  const summary = {
    totalOrders: response?.totalOrders ?? 0,
    taskTypes: response?.tasks.length ?? 0,
    totalPoints: response?.totalPoints ?? 0,
    totalAmount: response?.totalAmount ?? 0,
  }
  const providerName = state.providerName ?? (providerKind === "movistar" ? "Movistar" : "Orange")
  const workerName = state.workerName || `Trabajador ${workerId || ""}`
  const backPath = "/inventory/production"

  useEffect(() => {
    if (typeof window === "undefined") return

    try {
      window.localStorage.setItem(
        storageKey,
        JSON.stringify({
          startDate,
          endDate,
          mode,
        } satisfies StoredWorkerProductivityFilters),
      )
    } catch {
      // localStorage puede estar bloqueado por la configuración del navegador.
    }
  }, [endDate, mode, startDate, storageKey])

  return (
    <section className="flex flex-col gap-4" aria-label="Producción por trabajador">
      <nav className="flex items-center gap-2 text-sm text-muted-foreground" aria-label="Migas de pan">
        <button type="button" className="hover:text-foreground" onClick={() => navigate(backPath)}>
          Producción
        </button>
        <span aria-hidden="true">›</span>
        <span>{providerName}</span>
        <span aria-hidden="true">›</span>
        <span className="font-semibold text-foreground">Trabajador</span>
      </nav>

      <header className="flex items-start gap-2">
        <Button type="button" variant="outline" size="icon" className="mt-0.5 size-9 shrink-0" aria-label="Volver a producción" onClick={() => navigate(backPath)}>
          <ArrowLeft className="size-4" />
        </Button>
        <section>
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">Producción por trabajador · {workerName}</h1>
          <p className="mt-0.5 text-sm text-muted-foreground">
            Rendimiento, tareas y producción económica de un trabajador en el rango seleccionado.
          </p>
        </section>
      </header>

      <div className="flex w-full flex-wrap items-end gap-3">
        <DatePicker id="worker-production-start" label="Fecha inicial" value={dateRange.startDate} maxDate={dateRange.endDate} className="w-full sm:w-48" onChange={(date) => setDateRange((current) => ({ ...current, startDate: date }))} />
        <DatePicker id="worker-production-end" label="Fecha final" value={dateRange.endDate} minDate={dateRange.startDate} className="w-full sm:w-48" onChange={(date) => setDateRange((current) => ({ ...current, endDate: date }))} />
        {
          <Select value={mode} onValueChange={(value) => setMode(value as WorkerProductivityMode)}>
            <SelectTrigger className="w-full sm:w-48">
              <SelectValue>{mode === "EMPLOYEE" ? "Modo empleado" : "Modo empresa"}</SelectValue>
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="EMPLOYEE">Modo empleado</SelectItem>
              <SelectItem value="COMPANY">Modo empresa</SelectItem>
            </SelectContent>
          </Select>
        }
      </div>

      <OrangeProductionStats summary={summary} isLoading={productivityQuery.isLoading} />
      <OrangeTaskProductionTable tasks={tasks} isLoading={productivityQuery.isLoading} isError={productivityQuery.isError} />
      <OrangeEconomicChart tasks={tasks} totalAmount={summary.totalAmount} isLoading={productivityQuery.isLoading} />
    </section>
  )
}
