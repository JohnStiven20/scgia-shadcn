import { AutocompleteSelect } from "@/components/general"

const INSTALLATION_MODE_LABELS: Record<string, string> = {
  SHARED_WAREHOUSE: "Almacén compartido (SHARED_WAREHOUSE)",
  BACKPACK: "Mochila (BACKPACK)",
}

function getInstallationModeLabel(value: string) {
  return (
    INSTALLATION_MODE_LABELS[value] ??
    value
      .toLowerCase()
      .split("_")
      .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
      .join(" ")
  )
}

type InstallationModeSelectProps = {
  id: string
  value: string | null
  options?: readonly string[]
  onChange: (value: string) => void
  disabled?: boolean
}

export function InstallationModeSelect({
  id,
  value,
  options = Object.keys(INSTALLATION_MODE_LABELS),
  onChange,
  disabled = false,
}: InstallationModeSelectProps) {
  const visibleOptions = value && !options.includes(value)
    ? [value, ...options]
    : options

  return (
    <AutocompleteSelect
      id={id}
      options={visibleOptions.map((mode) => ({
        label: getInstallationModeLabel(mode),
        value: mode,
      }))}
      value={value}
      visibleCount={3}
      placeholder="Selecciona un modo"
      searchPlaceholder="Buscar modo de instalación..."
      emptyText="No hay modos de instalación disponibles"
      disabled={disabled}
      onValueChange={(nextValue) => {
        if (nextValue !== null) {
          onChange(nextValue)
        }
      }}
    />
  )
}
