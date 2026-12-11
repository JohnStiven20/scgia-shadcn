import { Package, X } from "lucide-react"

import { Button } from "@/components/ui/button"
import { ScrollArea } from "@/components/ui/scroll-area"
import type { AvailableGenericProduct, AvailableSpecificProduct } from "@/features/interface/work-orders/available-products"

type WorkOrderProductPreparationProps = {
  specificItems: AvailableSpecificProduct[]
  genericItems: AvailableGenericProduct[]
  genericQuantities: Record<number, number>
  onRemoveSpecific: (id: number) => void
  onRemoveGeneric: (id: number) => void
}

export function WorkOrderProductPreparation({
  specificItems,
  genericItems,
  genericQuantities,
  onRemoveSpecific,
  onRemoveGeneric,
}: WorkOrderProductPreparationProps) {
  const totalItems = specificItems.length + genericItems.length
  const selectedLabel = totalItems === 1 ? "1 seleccionado" : `${totalItems} seleccionados`

  return (
    <section className="rounded-lg border bg-muted/20 p-3 lg:sticky lg:top-0 lg:self-start" aria-label="Zona de preparación">
      <div className="mb-2 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <span className="flex size-7 items-center justify-center rounded-md bg-primary/10 text-primary"><Package className="size-3.5" /></span>
          <div>
            <h3 className="text-sm font-semibold">Zona de preparación</h3>
            <p className="text-xs text-muted-foreground">Productos que se enviarán a la orden.</p>
          </div>
        </div>
        <span className="shrink-0 rounded-full border bg-background px-2.5 py-1 text-xs font-medium text-muted-foreground">{selectedLabel}</span>
      </div>

      {totalItems === 0 ? <p className="rounded-md border border-dashed bg-background/60 p-5 text-center text-xs text-muted-foreground">Selecciona productos para prepararlos antes de guardar.</p> : (
        <ScrollArea className="h-[min(48vh,400px)] pr-2" scrollbarClassName="!w-3"><div className="grid gap-1.5 pr-1">
          {specificItems.map((item) => (
            <PreparationRow key={`specific-${item.telecommunicationItemId}`} title={item.modelName} detail={item.uniqueCode} quantityLabel="1 unidad" onRemove={() => onRemoveSpecific(item.telecommunicationItemId)} />
          ))}
          {genericItems.map((item) => (
            <PreparationRow key={`generic-${item.telecommunicationGenericItemId}`} title={item.modelName} detail="Genérico" quantityLabel={`${genericQuantities[item.telecommunicationGenericItemId] ?? 0} unidades`} onRemove={() => onRemoveGeneric(item.telecommunicationGenericItemId)} />
          ))}
        </div></ScrollArea>
      )}
    </section>
  )
}

function PreparationRow({ title, detail, quantityLabel, onRemove }: { title: string; detail: string; quantityLabel: string; onRemove: () => void }) {
  return (
    <div className="flex items-center gap-2 rounded-md border bg-background px-2.5 py-2">
      <div className="min-w-0 flex-1"><p className="truncate text-xs font-medium">{title}</p><p className="truncate text-[11px] text-muted-foreground">{detail}</p></div>
      <span className="shrink-0 text-xs text-muted-foreground">{quantityLabel}</span>
      <Button type="button" variant="ghost" size="icon-xs" aria-label={`Quitar ${title}`} onClick={onRemove}><X /></Button>
    </div>
  )
}
