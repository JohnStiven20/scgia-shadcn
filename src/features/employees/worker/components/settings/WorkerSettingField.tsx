import type { ReactNode } from "react"

type WorkerSettingFieldProps = {
  label: string
  description?: string
  children: ReactNode
}

export function WorkerSettingField({
  label,
  description,
  children,
}: WorkerSettingFieldProps) {
  return (
    <div className="grid gap-3 border-b border-border/70 py-5 last:border-b-0 md:grid-cols-[minmax(10rem,0.32fr)_minmax(0,1fr)] md:items-center md:gap-8">
      <div className="min-w-0">
        <p className="text-sm font-semibold text-foreground">{label}</p>
        {description ? (
          <p className="mt-1 text-xs text-muted-foreground">{description}</p>
        ) : null}
      </div>
      <div className="min-w-0">{children}</div>
    </div>
  )
}
