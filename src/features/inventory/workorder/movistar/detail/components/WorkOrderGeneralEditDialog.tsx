import { useEffect, useState } from "react"

import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Field, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { useUpdateWorkOrderGeneralInformationMutation } from "@/features/inventory/workorder/api/webWorkOrderApi"
import type { WorkOrderGeneralInformation } from "@/features/interface/work-orders/general/WorkOrderGeneralInformation"
import type { WorkOrderReviewStatus } from "@/features/interface/work-orders/types"

type WorkOrderGeneralEditDialogProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  workOrderId: number
  workOrder?: WorkOrderGeneralInformation
  onSaved: () => Promise<void> | void
}

const reviewStatusLabels: Record<WorkOrderReviewStatus, string> = {
  PENDING_REVIEW: "Pendiente de revisión",
  VALIDATED: "Validada",
  VALIDATED_WITH_OBSERVATIONS: "Validada con observaciones",
}

export function WorkOrderGeneralEditDialog({ open, onOpenChange, workOrderId, workOrder, onSaved }: WorkOrderGeneralEditDialogProps) {
  const [externalOrderNumber, setExternalOrderNumber] = useState("")
  const [fixedPhoneNumber, setFixedPhoneNumber] = useState("")
  const [address, setAddress] = useState("")
  const [notes, setNotes] = useState("")
  const [reviewStatus, setReviewStatus] = useState<WorkOrderReviewStatus>("PENDING_REVIEW")
  const [updateGeneral, updateState] = useUpdateWorkOrderGeneralInformationMutation()

  useEffect(() => {
    if (!open) return
    // Sincroniza el formulario con la orden cada vez que se abre el diálogo.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setExternalOrderNumber(workOrder?.externalOrderNumber ?? "")
    setFixedPhoneNumber(workOrder?.fixedPhoneNumber ?? "")
    setAddress(workOrder?.address ?? "")
    setNotes(workOrder?.notes ?? "")
    setReviewStatus(workOrder?.reviewStatus ?? "PENDING_REVIEW")
  }, [open, workOrder])

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const values = { externalOrderNumber, fixedPhoneNumber, address, notes, reviewStatus }
    await updateGeneral({ workOrderId, body: values }).unwrap()
    await onSaved()
    onOpenChange(false)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>Editar información general</DialogTitle>
          <DialogDescription>Modifica los datos editables de la orden de trabajo.</DialogDescription>
        </DialogHeader>
        <form className="grid gap-3" onSubmit={handleSubmit}>
          <Field>
            <FieldLabel htmlFor="work-order-review-status">Estado de revisión</FieldLabel>
            <select
              id="work-order-review-status"
              value={reviewStatus}
              onChange={(event) =>
                setReviewStatus(event.target.value as WorkOrderReviewStatus)
              }
              className="flex h-9 w-full rounded-md border border-input bg-input/20 px-3 py-1 text-sm shadow-xs outline-none transition-colors focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/30"
            >
              {Object.entries(reviewStatusLabels).map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>
          </Field>
          <Field>
            <FieldLabel htmlFor="work-order-external-number">Número de orden</FieldLabel>
            <Input id="work-order-external-number" value={externalOrderNumber} onChange={(event) => setExternalOrderNumber(event.target.value)} required />
          </Field>
          <Field>
            <FieldLabel htmlFor="work-order-fixed-phone">Teléfono fijo</FieldLabel>
            <Input id="work-order-fixed-phone" value={fixedPhoneNumber} onChange={(event) => setFixedPhoneNumber(event.target.value)} required />
          </Field>
          <Field>
            <FieldLabel htmlFor="work-order-address">Dirección</FieldLabel>
            <Input id="work-order-address" value={address} onChange={(event) => setAddress(event.target.value)} />
          </Field>
          <Field>
            <FieldLabel htmlFor="work-order-notes">Notas</FieldLabel>
            <Textarea id="work-order-notes" value={notes} onChange={(event) => setNotes(event.target.value)} placeholder="Añade notas para esta orden..." />
          </Field>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>Cancelar</Button>
            <Button type="submit" disabled={updateState.isLoading}>Guardar cambios</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
