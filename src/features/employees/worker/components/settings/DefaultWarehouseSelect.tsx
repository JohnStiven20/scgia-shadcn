import { AutocompleteSelect } from "@/components/general"

export type WorkerWarehouseOption = {
  id: number
  name?: string | null
}

type DefaultWarehouseSelectProps = {
  id: string
  value: number | null
  options?: readonly WorkerWarehouseOption[]
  onChange: (value: number | null) => void
  disabled?: boolean
}

function getWarehouseLabel(warehouse: WorkerWarehouseOption) {
  return warehouse.name
    ? `${warehouse.id} - ${warehouse.name}`
    : `Almacén #${warehouse.id}`
}

export function DefaultWarehouseSelect({
  id,
  value,
  options = [],
  onChange,
  disabled = false,
}: DefaultWarehouseSelectProps) {
  const selectedWarehouse = options.find((option) => option.id === value)
  const visibleOptions = selectedWarehouse
    ? options
    : value !== null
      ? [{ id: value }, ...options]
      : options

  return (
    <AutocompleteSelect
      id={id}
      options={visibleOptions.map((warehouse) => ({
        label: getWarehouseLabel(warehouse),
        value: warehouse.id,
      }))}
      value={value}
      visibleCount={3}
      placeholder="Selecciona un almacén"
      searchPlaceholder="Buscar almacén..."
      emptyText="No hay almacenes disponibles"
      disabled={disabled}
      onValueChange={onChange}
    />
  )
}
