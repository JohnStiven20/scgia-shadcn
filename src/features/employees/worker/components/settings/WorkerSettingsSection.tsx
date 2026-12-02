import type { LucideIcon } from "lucide-react"
import type { ReactNode } from "react"

type WorkerSettingsSectionProps = {
  icon: LucideIcon
  title: string
  description: string
  children: ReactNode
}

export function WorkerSettingsSection({
  icon: Icon,
  title,
  description,
  children,
}: WorkerSettingsSectionProps) {
  return (
    <section className="border-b border-border/70 pb-6 last:border-b-0" aria-labelledby={`${title}-settings-title`}>
      <header className="flex items-start gap-4">
        <div className="grid size-10 shrink-0 place-items-center text-foreground">
          <Icon className="size-8 stroke-[1.8]" aria-hidden="true" />
        </div>
        <div>
          <h2 id={`${title}-settings-title`} className="text-2xl font-semibold tracking-tight">
            {title}
          </h2>
          <p className="mt-1 text-base text-muted-foreground">{description}</p>
        </div>
      </header>
      <div className="mt-4 md:ml-14">{children}</div>
    </section>
  )
}
