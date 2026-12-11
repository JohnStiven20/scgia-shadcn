import { skipToken } from "@reduxjs/toolkit/query"
import { Layers3 } from "lucide-react"
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from "recharts"
import { useState } from "react"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { useGetSpecificModelAvailabilityDistributionQuery } from "@/features/inventory/api/specificModelAvailabilityDistributionApi"
import { useGetProviderQuery } from "@/features/inventory/api/provider.inventory"

type WarehouseModelAvailabilityDistributionProps = {
  warehouseId?: number
}

const palette = [
  "#08b85c",
  "#1677ff",
  "#8746e8",
  "#ffad0a",
  "#ef5b8c",
  "#1bb8ad",
  "#aeb4ba",
]

const numberFormatter = new Intl.NumberFormat("es-ES")
const percentageFormatter = new Intl.NumberFormat("es-ES", {
  maximumFractionDigits: 1,
})

export function WarehouseModelAvailabilityDistribution({
  warehouseId,
}: WarehouseModelAvailabilityDistributionProps) {
  const [selectedProviderId, setSelectedProviderId] = useState<number | undefined>()
  const { data: providers = [], isLoading: isLoadingProviders } =
    useGetProviderQuery()
  const { data, isLoading, isError } =
    useGetSpecificModelAvailabilityDistributionQuery(
      warehouseId
        ? { warehouseId, providerId: selectedProviderId }
        : skipToken
    )

  const models = data?.models ?? []
  const totalActiveQuantity = data?.totalActiveQuantity ?? 0
  const totalModels = data?.totalModels ?? 0

  return (
    <Card aria-label="Distribución de productos activos por modelo">
      <CardHeader className="flex flex-row items-start gap-2 space-y-0 pb-3">
        <Layers3 className="mt-0.5 size-5 text-primary" aria-hidden="true" />
        <div className="min-w-0">
          <CardTitle className="text-base">Modelos disponibles</CardTitle>
          <p className="mt-1 text-sm text-muted-foreground">
            Productos activos por modelo en {data?.warehouseName ?? "el almacén seleccionado"}.
          </p>
        </div>
        <div className="ml-auto shrink-0">
          <Select
            value={selectedProviderId == null ? "all" : String(selectedProviderId)}
            onValueChange={(value) => {
              setSelectedProviderId(value === "all" || !value ? undefined : Number(value))
            }}
          >
            <SelectTrigger
              className="h-9 min-w-44"
              disabled={isLoadingProviders}
              aria-label="Filtrar por proveedor"
            >
              <SelectValue>
                {selectedProviderId == null
                  ? "Todos los proveedores"
                  : providers.find((provider) => provider.id === selectedProviderId)?.name ??
                    "Proveedor"}
              </SelectValue>
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Todos los proveedores</SelectItem>
              {providers
                .filter((provider) => provider.active)
                .map((provider) => (
                  <SelectItem key={provider.id} value={String(provider.id)}>
                    {provider.name}
                  </SelectItem>
                ))}
            </SelectContent>
          </Select>
        </div>
      </CardHeader>
      <CardContent>
        {!warehouseId ? (
          <div className="grid min-h-52 place-items-center text-sm text-muted-foreground">
            Selecciona un almacén para ver su distribución.
          </div>
        ) : isLoading ? (
          <div className="grid min-h-52 place-items-center text-sm text-muted-foreground">
            Cargando modelos disponibles…
          </div>
        ) : isError ? (
          <div className="grid min-h-52 place-items-center text-sm text-destructive">
            No se pudo cargar la distribución de modelos.
          </div>
        ) : models.length === 0 ? (
          <div className="grid min-h-52 place-items-center text-sm text-muted-foreground">
            No hay productos activos en este almacén.
          </div>
        ) : (
          <div className="grid items-center gap-5 lg:grid-cols-[minmax(210px,0.8fr)_minmax(320px,1fr)]">
            <div className="relative h-56 min-w-0">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={models}
                    dataKey="quantity"
                    nameKey="modelName"
                    innerRadius="58%"
                    outerRadius="82%"
                    paddingAngle={1}
                    stroke="hsl(var(--background))"
                    strokeWidth={2}
                  >
                    {models.map((model, index) => (
                      <Cell
                        key={model.modelId}
                        fill={palette[index % palette.length]}
                      />
                    ))}
                  </Pie>
                  <Tooltip
                    formatter={(value, name) => [
                      `${numberFormatter.format(Number(value))} unidades`,
                      String(name),
                    ]}
                  />
                </PieChart>
              </ResponsiveContainer>
              <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
                <strong className="text-2xl font-semibold">
                  {numberFormatter.format(totalActiveQuantity)}
                </strong>
                <span className="text-sm text-muted-foreground">unidades</span>
              </div>
            </div>

            <div className="min-w-0">
              <div className="grid grid-cols-[minmax(0,1fr)_auto_auto] gap-3 border-b px-1 pb-2 text-xs font-medium text-muted-foreground">
                <span>Modelo</span>
                <span className="text-right">Cantidad</span>
                <span className="w-16 text-right">%</span>
              </div>
              <ul className="max-h-56 divide-y overflow-y-auto">
                {models.map((model, index) => (
                  <li
                    key={model.modelId}
                    className="grid grid-cols-[minmax(0,1fr)_auto_auto] items-center gap-3 px-1 py-2 text-sm"
                  >
                    <span className="flex min-w-0 items-center gap-2">
                      <span
                        className="size-2.5 shrink-0 rounded-full"
                        style={{ backgroundColor: palette[index % palette.length] }}
                      />
                      <span className="truncate" title={model.modelName}>
                        {model.modelName}
                      </span>
                    </span>
                    <span className="text-right font-medium">
                      {numberFormatter.format(model.quantity)}
                    </span>
                    <span className="w-16 text-right text-muted-foreground">
                      {percentageFormatter.format(model.percentage)} %
                    </span>
                  </li>
                ))}
              </ul>
              <div className="mt-3 flex items-center justify-between border-t pt-3 text-xs text-muted-foreground">
                <span>Modelos disponibles</span>
                <span className="font-medium text-foreground">{totalModels}</span>
              </div>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
