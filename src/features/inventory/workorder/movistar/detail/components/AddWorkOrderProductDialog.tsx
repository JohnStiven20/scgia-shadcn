import { useMemo } from "react"
import { Check, Minus, PackagePlus, Plus, Search } from "lucide-react"

import { Button } from "@/components/ui/button"
import { useNotifications } from "@/components/notifications/NotificationsProvider"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { ScrollArea } from "@/components/ui/scroll-area"
import { ResizableHandle, ResizablePanel, ResizablePanelGroup } from "@/components/ui/resizable"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import type { AvailableGenericProduct, AvailableSpecificProduct } from "@/features/interface/work-orders/available-products"
import type { WorkOrderProductProvider } from "@/features/inventory/workorder/api/webWorkOrderApi"
import { getWorkOrderProductErrorMessage, useWorkOrderProductSelection } from "../hooks/useWorkOrderProductSelection"
import { WorkOrderProductPreparation } from "./WorkOrderProductPreparation"

type AddWorkOrderProductDialogProps = {
  open: boolean
  workOrderId: number
  provider: WorkOrderProductProvider
  onOpenChange: (open: boolean) => void
  onProductAdded?: () => Promise<void> | void
}

function groupByModel<T extends { modelId: number; modelName: string }>(items: T[]) {
  return Array.from(items.reduce((groups, item) => {
    const group = groups.get(item.modelId) ?? { modelId: item.modelId, modelName: item.modelName, items: [] as T[] }
    group.items.push(item)
    groups.set(item.modelId, group)
    return groups
  }, new Map<number, { modelId: number; modelName: string; items: T[] }>()).values())
}

function SpecificRow({ item, selected, onToggle }: { item: AvailableSpecificProduct; selected: boolean; onToggle: () => void }) {
  return (
    <button type="button" className={`flex w-full items-center gap-3 rounded-lg border px-3 py-2.5 text-left transition-colors ${selected ? "border-primary bg-primary/5" : "hover:bg-muted/50"}`} onClick={onToggle}>
      <span className={`flex size-5 shrink-0 items-center justify-center rounded-full border ${selected ? "border-primary bg-primary text-primary-foreground" : "border-muted-foreground/30"}`}>{selected ? <Check className="size-3" /> : null}</span>
      <span className="min-w-0 flex-1"><span className="block truncate text-sm font-medium">{item.uniqueCode}</span><span className="block truncate text-xs text-muted-foreground">{item.uniqueCodeType ?? "Código"}{item.identifierCode ? ` · ${item.identifierCode}` : ""}</span></span>
    </button>
  )
}

function GenericRow({ item, quantity, onQuantityChange }: { item: AvailableGenericProduct; quantity: number; onQuantityChange: (quantity: number) => void }) {
  return (
    <div className="flex items-center gap-3 rounded-lg border px-3 py-2.5">
      <div className="min-w-0 flex-1"><p className="truncate text-sm font-medium">{item.modelName}</p><p className="text-xs text-muted-foreground">{item.availableQuantity} disponibles</p></div>
      <div className="flex items-center gap-1 rounded-md border bg-background p-1">
        <Button type="button" variant="ghost" size="icon-xs" aria-label={`Reducir ${item.modelName}`} disabled={quantity <= 1} onClick={() => onQuantityChange(quantity - 1)}><Minus /></Button>
        <span className="w-6 text-center text-sm font-medium">{quantity}</span>
        <Button type="button" variant="ghost" size="icon-xs" aria-label={`Aumentar ${item.modelName}`} disabled={quantity >= item.availableQuantity} onClick={() => onQuantityChange(quantity + 1)}><Plus /></Button>
      </div>
    </div>
  )
}

export function AddWorkOrderProductDialog({ open, workOrderId, provider, onOpenChange, onProductAdded }: AddWorkOrderProductDialogProps) {
  const notifications = useNotifications()
  const selection = useWorkOrderProductSelection(workOrderId, provider, onProductAdded)
  const specificGroups = useMemo(() => groupByModel(selection.filteredSpecificItems), [selection.filteredSpecificItems])
  const genericGroups = useMemo(() => groupByModel(selection.filteredGenericItems), [selection.filteredGenericItems])

  function handleOpenChange(nextOpen: boolean) {
    if (!nextOpen) selection.reset()
    onOpenChange(nextOpen)
  }

  async function handleSubmit() {
    const result = await selection.submit()
    if (result === true) {
      notifications.success("Corrección de material aplicada correctamente.")
      onOpenChange(false)
      return
    }
    if (result !== undefined) {
      notifications.error(getWorkOrderProductErrorMessage(result))
    }
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="max-w-4xl gap-0 overflow-hidden p-0">
        <DialogHeader className="border-b bg-muted/20 px-6 py-5 text-left">
          <DialogTitle className="flex items-center gap-3 text-base"><span className="flex size-9 items-center justify-center rounded-lg bg-primary/10 text-primary"><PackagePlus className="size-4" /></span>Añadir productos</DialogTitle>
          <DialogDescription className="pl-12">Selecciona los productos disponibles que quieres asociar a esta orden.</DialogDescription>
        </DialogHeader>
        <ResizablePanelGroup orientation="horizontal" className="min-h-0 gap-4 px-6 py-5">
          <ResizablePanel defaultSize={64} minSize={45} className="min-w-0">
            <div className="min-w-0 space-y-4">
            <div className="relative"><Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" /><Input value={selection.search} onChange={(event) => selection.setSearch(event.target.value)} placeholder="Buscar por modelo, MAC, serial o código..." className="pl-9" /></div>
            {selection.isLoading ? <div className="rounded-lg border border-dashed p-8 text-center text-sm text-muted-foreground">Cargando productos disponibles...</div> : null}
            {selection.isError ? <div role="alert" className="flex items-center justify-between gap-3 rounded-lg border border-destructive/30 bg-destructive/5 p-3 text-sm text-destructive"><span>{getWorkOrderProductErrorMessage(selection.error)}</span><Button type="button" variant="outline" size="sm" onClick={() => void selection.refetch()}>Reintentar</Button></div> : null}
            {!selection.isLoading && !selection.isError ? <Tabs defaultValue="specific" className="min-h-0">
              <TabsList className="grid w-full grid-cols-2"><TabsTrigger value="specific">Específicos ({selection.filteredSpecificItems.length})</TabsTrigger><TabsTrigger value="generic">Genéricos ({selection.filteredGenericItems.length})</TabsTrigger></TabsList>
              <TabsContent value="specific" className="mt-3">
                <ScrollArea className="h-[min(48vh,400px)] pr-3" scrollbarClassName="!w-3"><div className="space-y-3 pr-1">{specificGroups.length === 0 ? <EmptyProducts text="No hay productos específicos disponibles." /> : specificGroups.map((group) => <section key={group.modelId} className="space-y-2"><h3 className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">{group.modelName}</h3><div className="grid gap-2">{group.items.map((item) => <SpecificRow key={item.telecommunicationItemId} item={item} selected={selection.selectedSpecificIds.has(item.telecommunicationItemId)} onToggle={() => selection.toggleSpecific(item.telecommunicationItemId)} />)}</div></section>)}</div></ScrollArea>
              </TabsContent>
              <TabsContent value="generic" className="mt-3">
                <ScrollArea className="h-[min(48vh,400px)] pr-3" scrollbarClassName="!w-3"><div className="space-y-3 pr-1">{genericGroups.length === 0 ? <EmptyProducts text="No hay productos genéricos disponibles." /> : genericGroups.map((group) => <section key={group.modelId} className="space-y-2"><h3 className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">{group.modelName}</h3><div className="grid gap-2">{group.items.map((item) => <GenericRow key={item.telecommunicationGenericItemId} item={item} quantity={selection.genericQuantities[item.telecommunicationGenericItemId] ?? 0} onQuantityChange={(quantity) => selection.setGenericQuantity(item.telecommunicationGenericItemId, quantity, item.availableQuantity)} />)}</div></section>)}</div></ScrollArea>
              </TabsContent>
            </Tabs> : null}
            {selection.submitError ? <p role="alert" className="text-sm text-destructive">{getWorkOrderProductErrorMessage(selection.submitError)}</p> : null}
            </div>
          </ResizablePanel>
          <ResizableHandle withHandle />
          <ResizablePanel defaultSize={36} minSize={25} className="min-w-0">
            <WorkOrderProductPreparation
              specificItems={selection.selectedSpecificItems}
              genericItems={selection.selectedGenericItems}
              genericQuantities={selection.genericQuantities}
              onRemoveSpecific={selection.removeSpecific}
              onRemoveGeneric={selection.removeGeneric}
            />
          </ResizablePanel>
        </ResizablePanelGroup>
        <DialogFooter className="border-t bg-muted/10 px-6 py-4 sm:justify-between"><span className="text-xs text-muted-foreground">{selection.selectedCount} seleccionados</span><div className="flex gap-2"><Button type="button" variant="ghost" onClick={() => handleOpenChange(false)} disabled={selection.isSubmitting}>Cancelar</Button><Button type="button" onClick={() => void handleSubmit()} disabled={selection.selectedCount === 0 || selection.isSubmitting}>{selection.isSubmitting ? "Añadiendo..." : "Añadir productos"}</Button></div></DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

function EmptyProducts({ text }: { text: string }) { return <div className="rounded-lg border border-dashed p-8 text-center text-sm text-muted-foreground">{text}</div> }
