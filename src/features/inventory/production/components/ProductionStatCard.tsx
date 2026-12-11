import type { ReactNode } from "react"

type ProductionStatCardProps = {
  label: string
  value: string
  icon: ReactNode
  iconClassName: string
}

export function ProductionStatCard({
  label,
  value,
  icon,
  iconClassName,
}: ProductionStatCardProps) {
  return (
    <article className="flex min-w-0 items-center gap-3 rounded-lg border bg-card px-3 py-2.5 shadow-xs">
      <span className={`flex size-10 shrink-0 items-center justify-center rounded-lg ${iconClassName}`}>
        <span className="scale-90">{icon}</span>
      </span>
      <div className="min-w-0">
        <p className="truncate text-xs font-medium text-muted-foreground">{label}</p>
        <p className="mt-0.5 text-xl font-bold tracking-tight">{value}</p>
      </div>
    </article>
  )
}
