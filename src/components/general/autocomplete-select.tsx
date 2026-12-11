import { useMemo, useState } from "react"

import {
  Combobox,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
  ComboboxTrigger,
} from "@/components/ui/combobox"
import { Label } from "@/components/ui/label"
import { cn } from "@/lib/utils"

export type AutocompleteOption<TValue extends string | number = string> = {
  label: string
  value: TValue
  description?: string
  disabled?: boolean
}

type AutocompleteSelectProps<TValue extends string | number = string> = {
  id: string
  options: readonly AutocompleteOption<TValue>[]
  value: TValue | null
  onValueChange: (value: TValue | null) => void
  label?: string
  placeholder?: string
  searchPlaceholder?: string
  emptyText?: string
  visibleCount?: number
  disabled?: boolean
  className?: string
}

export function AutocompleteSelect<
  TValue extends string | number = string,
>({
  id,
  options,
  value,
  onValueChange,
  label,
  placeholder = "Selecciona una opción",
  searchPlaceholder = "Buscar...",
  emptyText = "No se encontraron opciones.",
  visibleCount = 3,
  disabled = false,
  className,
}: AutocompleteSelectProps<TValue>) {
  const [inputValue, setInputValue] = useState("")

  const selectedOption = useMemo(
    () => options.find((option) => option.value === value) ?? null,
    [options, value]
  )

  const filteredOptions = useMemo(() => {
    const search = inputValue.trim().toLocaleLowerCase()
    const matchingOptions = search
      ? options.filter((option) =>
          option.label.toLocaleLowerCase().includes(search)
        )
      : options.slice(0, Math.max(visibleCount, 1))

    if (!selectedOption || search) {
      return matchingOptions
    }

    const selectedIsVisible = matchingOptions.some(
      (option) => option.value === selectedOption.value
    )

    if (selectedIsVisible) {
      return matchingOptions
    }

    const count = Math.max(visibleCount, 1)
    return [
      ...matchingOptions.slice(0, Math.max(count - 1, 0)),
      selectedOption,
    ]
  }, [inputValue, options, selectedOption, visibleCount])

  return (
    <div className="grid gap-1.5">
      {label ? <Label htmlFor={id}>{label}</Label> : null}

      <Combobox
        items={options}
        filteredItems={filteredOptions}
        value={selectedOption}
        disabled={disabled}
        isItemEqualToValue={(item, selected) => item.value === selected.value}
        itemToStringLabel={(option) => option.label}
        itemToStringValue={(option) => String(option.value)}
        onInputValueChange={setInputValue}
        onValueChange={(option) => {
          onValueChange(option?.value ?? null)
          setInputValue("")
        }}
      >
        <ComboboxTrigger
          id={id}
          className={cn(
            "flex h-11 w-full items-center justify-between rounded-md border border-input bg-background px-4 text-left text-sm shadow-none transition-colors outline-none hover:bg-accent/40 focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/30 disabled:pointer-events-none disabled:opacity-50",
            className
          )}
        >
          <span
            className={cn(
              "truncate",
              !selectedOption && "text-muted-foreground"
            )}
          >
            {selectedOption?.label ?? placeholder}
          </span>
        </ComboboxTrigger>

        <ComboboxContent>
          <ComboboxInput
            showTrigger={false}
            placeholder={searchPlaceholder}
            aria-label={searchPlaceholder}
            disabled={disabled}
          />
          <ComboboxEmpty>{emptyText}</ComboboxEmpty>
          <ComboboxList>
            {(option) => (
              <ComboboxItem
                key={String(option.value)}
                value={option}
                disabled={option.disabled}
              >
                <span className="min-w-0 text-left">
                  <span className="block truncate font-medium">{option.label}</span>
                  {option.description ? (
                    <span className="block truncate text-xs text-muted-foreground">
                      {option.description}
                    </span>
                  ) : null}
                </span>
              </ComboboxItem>
            )}
          </ComboboxList>
        </ComboboxContent>
      </Combobox>
    </div>
  )
}

export type { AutocompleteSelectProps }
