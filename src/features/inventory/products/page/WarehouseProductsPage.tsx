import { LayoutGrid, List, Package, Search } from "lucide-react"
import { useState } from "react"
import { useNavigate } from "react-router-dom"

import { InventoryPageHeader } from "@/features/inventory/components"
import { Button } from "@/components/ui/button"
import { InputGroup, InputGroupAddon, InputGroupInput } from "@/components/ui/input-group"
import { useWarehouseInventory } from "../hooks/useWarehouseInventory"
import { WarehouseInventoryCard } from "../components/WarehouseInventoryCard"

function WarehouseSkeleton() {
  return <div className="h-56 animate-pulse rounded-xl border bg-muted" aria-hidden="true" />
}

export function WarehouseProductsPage() {
  const navigate = useNavigate()
  const [view, setView] = useState<"grid" | "list">("grid")
  const { warehouses, search, setSearch, isLoading, isError } = useWarehouseInventory()

  return (
    <section className="flex flex-col gap-7" aria-label="Productos por almacén">
      <InventoryPageHeader
        title="Productos"
        description="Selecciona un almacén para consultar el inventario sin mezclar stock entre sedes."
      />

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <InputGroup className="w-full sm:max-w-xl">
          <InputGroupAddon><Search aria-hidden="true" /></InputGroupAddon>
          <InputGroupInput value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Buscar almacén..." aria-label="Buscar almacén" />
        </InputGroup>
        <div className="flex self-end rounded-lg border bg-muted/30 p-1" aria-label="Vista de almacenes">
          <Button type="button" variant={view === "grid" ? "secondary" : "ghost"} size="icon" aria-label="Vista de cuadrícula" onClick={() => setView("grid")}><LayoutGrid aria-hidden="true" /></Button>
          <Button type="button" variant={view === "list" ? "secondary" : "ghost"} size="icon" aria-label="Vista de lista" onClick={() => setView("list")}><List aria-hidden="true" /></Button>
        </div>
      </div>

      {isError ? (
        <div className="rounded-xl border border-destructive/30 bg-destructive/5 p-6 text-sm text-destructive" role="alert">
          No se pudo cargar el inventario de los almacenes.
        </div>
      ) : isLoading ? (
        <div className="grid gap-5 lg:grid-cols-2">{[1, 2].map((item) => <WarehouseSkeleton key={item} />)}</div>
      ) : warehouses.length ? (
        <div className={view === "grid" ? "grid gap-5 lg:grid-cols-2" : "grid gap-3"}>
          {warehouses.map((warehouse) => (
            <WarehouseInventoryCard
              key={warehouse.warehouseId}
              warehouse={warehouse}
              onClick={() => navigate(`/inventory/products/warehouse/${warehouse.warehouseId}`)}
            />
          ))}
        </div>
      ) : (
        <div className="grid min-h-56 place-items-center rounded-xl border border-dashed p-6 text-center">
          <div className="grid gap-2 justify-items-center">
            <Package className="size-8 text-muted-foreground" aria-hidden="true" />
            <p className="font-medium">No hay almacenes que coincidan</p>
            <p className="text-sm text-muted-foreground">Prueba con otro término de búsqueda.</p>
          </div>
        </div>
      )}
    </section>
  )
}
