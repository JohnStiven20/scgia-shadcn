import { CalendarDays, MapPin, Pencil, Phone, Store } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import type { WorkOrderGeneralInformation } from "@/features/interface/work-orders/general/WorkOrderGeneralInformation"

type WorkOrderInformationProps = {
  information?: WorkOrderGeneralInformation
  onEdit?: () => void
}

const dateFormatter = new Intl.DateTimeFormat("es-ES", {
  day: "2-digit",
  month: "2-digit",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
})

function DetailValue({ icon: Icon, label, value }: { icon: typeof Store; label: string; value: string }) {
  return (
    <div className="flex items-start gap-2 space-y-1">
      <Icon className="mt-0.5 size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
      <div className="min-w-0">
      <dt className="text-sm text-muted-foreground">{label}</dt>
      <dd className="truncate text-base font-semibold" title={value}>{value || "—"}</dd>
      </div>
    </div>
  )
}

export function WorkOrderInformation({ information, onEdit }: WorkOrderInformationProps) {
  const createdAt = information?.createdDate ? new Date(information.createdDate) : null

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between gap-3 px-4 py-3">
        <CardTitle className="text-lg">Información general</CardTitle>
        <Button type="button" variant="outline" size="sm" onClick={onEdit} disabled={!onEdit}>
          <Pencil className="size-4" />
          Editar
        </Button>
      </CardHeader>
      <CardContent className="grid gap-4 border-t px-4 py-4 sm:grid-cols-2">
        <DetailValue icon={Store} label="Proveedor" value={information?.provider?.name ?? "—"} />
        <DetailValue icon={Phone} label="Teléfono fijo" value={information?.fixedPhoneNumber ?? "—"} />
        <DetailValue icon={MapPin} label="Dirección" value={information?.address ?? "—"} />
        <DetailValue
          icon={CalendarDays}
          label="Fecha de creación"
          value={createdAt && !Number.isNaN(createdAt.getTime()) ? dateFormatter.format(createdAt) : "—"}
        />
        {information?.notes ? (
          <div className="space-y-1 sm:col-span-2">
            <dt className="text-sm text-muted-foreground">Notas</dt>
            <dd className="whitespace-pre-wrap text-sm font-medium">{information.notes}</dd>
          </div>
        ) : null}
      </CardContent>
    </Card>
  )
}
