import { Download, FileSpreadsheet, Layers3 } from "lucide-react"

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"

type ExportWorkOrdersDialogProps = {
  open: boolean
  rowCount: number
  isExporting?: boolean
  onOpenChange: (open: boolean) => void
  onExport: () => void
}

export function ExportWorkOrdersDialog({
  open,
  rowCount,
  isExporting = false,
  onOpenChange,
  onExport,
}: ExportWorkOrdersDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-3 text-lg">
            <span className="grid size-10 place-items-center rounded-lg bg-emerald-50 text-emerald-600 dark:bg-emerald-950/40 dark:text-emerald-400">
              <FileSpreadsheet className="size-5" aria-hidden="true" />
            </span>
            Exportar órdenes de trabajo
          </DialogTitle>
          <DialogDescription>
            Se descargarán las órdenes que coinciden con los filtros aplicados
            actualmente.
          </DialogDescription>
        </DialogHeader>

        <div className="flex items-center gap-3 rounded-lg border border-emerald-200 bg-emerald-50/70 p-4 text-sm text-emerald-950 dark:border-emerald-900 dark:bg-emerald-950/30 dark:text-emerald-100">
          <FileSpreadsheet className="size-6 shrink-0 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
          <span>Se exportarán las órdenes que coinciden con los filtros aplicados.</span>
        </div>

        <div className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
          <Layers3 className="size-4" aria-hidden="true" />
          {rowCount} {rowCount === 1 ? "orden encontrada" : "órdenes encontradas"}
        </div>

        <DialogFooter className="gap-2 sm:gap-2">
          <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
            Cancelar
          </Button>
          <Button type="button" onClick={onExport} disabled={isExporting}>
            <Download />
            {isExporting ? "Generando Excel..." : "Descargar Excel"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
