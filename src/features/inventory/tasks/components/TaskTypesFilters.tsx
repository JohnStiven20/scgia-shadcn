import { useEffect, useState, type FormEvent } from "react"
import { RotateCcw, Search } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Field, FieldLabel } from "@/components/ui/field"
import { InputGroup, InputGroupAddon, InputGroupInput } from "@/components/ui/input-group"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import type { ProviderInventory } from "@/features/interface/provider/base/provider.interface"
import type { TaskTypesFilters } from "../hooks/useTaskTypesPage"

type TaskTypesFiltersProps = {
  values: TaskTypesFilters
  providers: ProviderInventory[]
  isLoadingProviders: boolean
  onApply: (values: TaskTypesFilters) => void
  onReset: () => void
}

export function TaskTypesFilters({ values, providers, isLoadingProviders, onApply, onReset }: TaskTypesFiltersProps) {
  const [draft, setDraft] = useState(values)

  // Keep the local form in sync after applying or resetting filters.
  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => setDraft(values), [values])

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    onApply(draft)
  }

  return (
    <form className="flex flex-wrap items-end gap-3" onSubmit={handleSubmit}>
      <Field className="min-w-[18rem] flex-[1.4_1_18rem]">
        <FieldLabel htmlFor="task-types-name">Buscar tarea</FieldLabel>
        <InputGroup>
          <InputGroupAddon><Search /></InputGroupAddon>
          <InputGroupInput
            id="task-types-name"
            value={draft.name}
            placeholder="Buscar por nombre..."
            onChange={(event) => setDraft((current) => ({ ...current, name: event.target.value }))}
          />
        </InputGroup>
      </Field>
      <Field className="min-w-[15rem] flex-1">
        <FieldLabel htmlFor="task-types-provider">Proveedor</FieldLabel>
        <Select
          value={draft.providerId == null ? "ALL" : String(draft.providerId)}
          onValueChange={(value) => setDraft((current) => ({
            ...current,
            providerId: value === "ALL" || !value ? null : Number(value),
          }))}
        >
          <SelectTrigger id="task-types-provider" disabled={isLoadingProviders}>
            <SelectValue>
              {draft.providerId == null ? "Todos los proveedores" : providers.find((provider) => provider.id === draft.providerId)?.name ?? "Proveedor"}
            </SelectValue>
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="ALL">Todos los proveedores</SelectItem>
            {providers.filter((provider) => provider.active).map((provider) => (
              <SelectItem key={provider.id} value={String(provider.id)}>{provider.name}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </Field>
      <div className="flex min-w-fit gap-2">
        <Button type="submit">Aplicar filtros</Button>
        <Button type="button" variant="outline" onClick={onReset}><RotateCcw /> Limpiar</Button>
      </div>
    </form>
  )
}
