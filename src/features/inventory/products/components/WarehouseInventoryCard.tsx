import { ArrowRight, CheckCircle2, Clock3, Layers3, MapPin, Package, UserRound, Warehouse } from "lucide-react"

import type { WarehouseInventorySummary } from "@/features/inventory/interface/WarehouseInventorySummary"

const numberFormatter = new Intl.NumberFormat("es-ES")
const dateFormatter = new Intl.DateTimeFormat("es-ES", {
  day: "2-digit",
  month: "short",
  hour: "2-digit",
  minute: "2-digit",
})

function formatLastMovement(value: string | null) {
  if (!value) return "Sin movimientos"
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return "Sin movimientos"

  const today = new Date()
  const isToday = date.toDateString() === today.toDateString()
  return isToday
    ? `Hoy, ${date.toLocaleTimeString("es-ES", { hour: "2-digit", minute: "2-digit" })}`
    : dateFormatter.format(date).replace(".", "")
}

function Metric({
  icon: Icon,
  label,
  value,
  tone = "default",
  compact = false,
}: {
  icon: typeof Package
  label: string
  value: string
  tone?: "default" | "green" | "blue"
  compact?: boolean
}) {
  const toneClass = {
    default: "text-foreground",
    green: "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-400",
    blue: "bg-blue-50 text-blue-700 dark:bg-blue-950/40 dark:text-blue-400",
  }[tone]

  return (
    <div className="flex min-w-0 flex-1 flex-col items-center gap-1 border-l px-3 first:border-l-0">
      <span className="flex items-center gap-1.5 text-center text-xs text-muted-foreground">
        <Icon className="size-3.5" aria-hidden="true" />
        {label}
      </span>
      <strong className={compact
        ? "whitespace-nowrap rounded-full bg-muted px-2 py-1 text-xs font-medium text-muted-foreground"
        : `rounded-full px-2 py-0.5 text-sm font-semibold ${tone !== "default" ? toneClass : ""}`}>
        {value}
      </strong>
    </div>
  )
}

export function WarehouseInventoryCard({
  warehouse,
  onClick,
}: {
  warehouse: WarehouseInventorySummary
  onClick: () => void
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="group w-full rounded-xl border bg-card p-5 text-left shadow-xs transition hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
    >
      <div className="flex items-start gap-4">
        <span className="flex size-14 shrink-0 items-center justify-center rounded-xl bg-muted">
          <Warehouse className="size-7" strokeWidth={1.7} aria-hidden="true" />
        </span>
        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <h2 className="truncate text-lg font-semibold">{warehouse.warehouseName}</h2>
              <p className="mt-1 flex items-center gap-1.5 text-sm text-muted-foreground">
                <MapPin className="size-3.5" aria-hidden="true" />
                {warehouse.warehouseName.replace(/^Almacén\s*/i, "")}
                <span className="ml-1 inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-xs font-medium text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-400">
                  <CheckCircle2 className="size-3" aria-hidden="true" />
                  Operativo
                </span>
              </p>
            </div>
            <ArrowRight className="mt-1 size-5 shrink-0 transition-transform group-hover:translate-x-1" aria-hidden="true" />
          </div>
        </div>
      </div>

      <div className="mt-5 grid grid-cols-2 gap-y-4 border-t pt-4 sm:grid-cols-5 sm:gap-y-0">
        <Metric icon={Package} label="Productos" value={numberFormatter.format(warehouse.totalSpecificItems)} />
        <Metric icon={Layers3} label="Consumibles" value={numberFormatter.format(warehouse.availableGenericQuantity)} />
        <Metric icon={CheckCircle2} label="Activos" value={numberFormatter.format(warehouse.availableSpecificItems)} tone="green" />
        <Metric icon={UserRound} label="Asignados" value={numberFormatter.format(warehouse.assignedSpecificItems)} tone="blue" />
        <Metric icon={Clock3} label="Último movimiento" value={formatLastMovement(warehouse.lastMovementAt)} compact />
      </div>
    </button>
  )
}
