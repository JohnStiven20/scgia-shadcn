import { ArrowLeft } from "lucide-react"

import { Button } from "@/components/ui/button"
import { WorkOrderStatusBadge } from "@/features/inventory/workorders/components/WorkOrderStatusBadge"
import { WorkOrderReviewStatusBadge } from "@/features/inventory/workorders/components/WorkOrderReviewStatusBadge"
import type { MovistarWorkOrderSummaryResponse } from "@/features/interface/worker/movistar/response/MovistarWorkOrderSummaryResponse"

type WorkOrderDetailHeaderProps = {
  workOrder?: MovistarWorkOrderSummaryResponse
  providerName?: string
  title: string
  status?: string
  reviewStatus?: string | null
  onBack: () => void
}

export function WorkOrderDetailHeader({ workOrder, providerName = "Movistar", title, status, reviewStatus, onBack }: WorkOrderDetailHeaderProps) {
  return (
    <header className="flex items-start justify-between gap-4">
      <div className="flex min-w-0 items-center gap-3">
        <Button type="button" variant="outline" size="icon" className="size-9 shrink-0" aria-label="Volver" onClick={onBack}>
          <ArrowLeft className="size-4" />
        </Button>
        <div className="min-w-0">
          <p className="truncate text-sm text-muted-foreground">{providerName} · Órdenes de trabajo</p>
          <h1 className="truncate text-2xl font-bold tracking-tight">{title}</h1>
        </div>
      </div>
      <div className="flex flex-wrap justify-end gap-2">
        <WorkOrderStatusBadge status={status ?? workOrder?.status ?? "PROGRESSING"} />
        <WorkOrderReviewStatusBadge status={reviewStatus ?? workOrder?.reviewStatus} />
      </div>
    </header>
  )
}
