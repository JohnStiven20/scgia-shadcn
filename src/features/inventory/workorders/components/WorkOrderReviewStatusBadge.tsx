import { AlertCircle, CheckCircle2, ClipboardCheck } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import type { WorkOrderReviewStatus } from "@/features/interface/work-orders/types"

const reviewStatusConfig: Record<WorkOrderReviewStatus, { label: string; compactLabel: string; className: string; icon: typeof CheckCircle2 }> = {
  PENDING_REVIEW: {
    label: "Pendiente de revisión",
    compactLabel: "Por revisar",
    className: "border-orange-200 bg-orange-50 text-orange-700",
    icon: ClipboardCheck,
  },
  VALIDATED: {
    label: "Validada",
    compactLabel: "Validada",
    className: "border-emerald-200 bg-emerald-50 text-emerald-700",
    icon: CheckCircle2,
  },
  VALIDATED_WITH_OBSERVATIONS: {
    label: "Validada con observaciones",
    compactLabel: "Con observaciones",
    className: "border-yellow-200 bg-yellow-50 text-yellow-700",
    icon: AlertCircle,
  },
}

export function WorkOrderReviewStatusBadge({ status, compact = false }: { status?: WorkOrderReviewStatus | string | null; compact?: boolean }) {
  if (!status) return null
  const config = reviewStatusConfig[status as WorkOrderReviewStatus] ?? {
    label: "Revisión pendiente",
    compactLabel: "Por revisar",
    className: "border-slate-200 bg-slate-50 text-slate-700",
    icon: ClipboardCheck,
  }
  const ReviewIcon = config.icon

  return <Badge variant="outline" className={`h-6 gap-1.5 px-2.5 text-xs ${config.className}`}><ReviewIcon className="size-3" />{compact ? config.compactLabel : config.label}</Badge>
}

