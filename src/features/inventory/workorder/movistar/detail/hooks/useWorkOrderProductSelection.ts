import { useMemo, useState } from "react"

import {
  useGetAvailableWorkOrderProductsQuery,
  useCorrectWorkOrderMaterialsMutation,
  type WorkOrderProductProvider,
} from "@/features/inventory/workorder/api/webWorkOrderApi"

export function getWorkOrderProductErrorMessage(error: unknown) {
  const status = typeof error === "object" && error !== null && "status" in error
    ? error.status
    : undefined

  if (status === 401) return "La sesión ha expirado. Vuelve a iniciar sesión."
  if (status === 404) return "La orden o el producto no se ha encontrado."
  if (status === 409) return "El producto ya no está disponible o está reservado."
  if (status === 400) return "La cantidad o los datos enviados no son válidos."
  return "No se pudieron añadir los productos. Inténtalo de nuevo."
}

export function useWorkOrderProductSelection(
  workOrderId: number,
  provider: WorkOrderProductProvider,
  onCompleted?: () => Promise<void> | void,
) {
  const [selectedSpecificIds, setSelectedSpecificIds] = useState<Set<number>>(new Set())
  const [genericQuantities, setGenericQuantities] = useState<Record<number, number>>({})
  const [search, setSearch] = useState("")
  const [submitError, setSubmitError] = useState<unknown>(null)
  const productsQuery = useGetAvailableWorkOrderProductsQuery(
    { workOrderId, provider },
    { skip: workOrderId <= 0 },
  )
  const [correctMaterials, correctionMutation] = useCorrectWorkOrderMaterialsMutation()

  const filteredSpecificItems = useMemo(() => {
    const normalized = search.trim().toLocaleLowerCase()
    if (!normalized) return productsQuery.data?.specificItems ?? []
    return (productsQuery.data?.specificItems ?? []).filter((item) =>
      [item.modelName, item.uniqueCode, item.uniqueCodeType, item.identifierCode]
        .some((value) => value?.toLocaleLowerCase().includes(normalized)),
    )
  }, [productsQuery.data?.specificItems, search])

  const filteredGenericItems = useMemo(() => {
    const normalized = search.trim().toLocaleLowerCase()
    if (!normalized) return (productsQuery.data?.genericItems ?? []).filter((item) => item.availableQuantity > 0)
    return (productsQuery.data?.genericItems ?? []).filter((item) =>
      item.availableQuantity > 0 && item.modelName.toLocaleLowerCase().includes(normalized),
    )
  }, [productsQuery.data?.genericItems, search])

  const selectedCount = selectedSpecificIds.size + Object.values(genericQuantities).filter((quantity) => quantity > 0).length
  const isSubmitting = correctionMutation.isLoading

  function reset() {
    setSelectedSpecificIds(new Set())
    setGenericQuantities({})
    setSearch("")
    setSubmitError(null)
  }

  function toggleSpecific(id: number) {
    setSelectedSpecificIds((current) => {
      const next = new Set(current)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }

  function removeSpecific(id: number) {
    setSelectedSpecificIds((current) => {
      const next = new Set(current)
      next.delete(id)
      return next
    })
  }

  function setGenericQuantity(id: number, quantity: number, availableQuantity: number) {
    const nextQuantity = Math.min(Math.max(Math.trunc(quantity), 0), availableQuantity)
    setGenericQuantities((current) => {
      if (nextQuantity === 0) {
        const next = { ...current }
        delete next[id]
        return next
      }
      return { ...current, [id]: nextQuantity }
    })
  }

  function removeGeneric(id: number) {
    setGenericQuantities((current) => {
      const next = { ...current }
      delete next[id]
      return next
    })
  }

  async function submit() {
    if (selectedCount === 0 || isSubmitting) return
    setSubmitError(null)
    try {
      await correctMaterials({
        workOrderId,
        body: {
          specificItems: Array.from(selectedSpecificIds, (telecommunicationItemId) => ({ telecommunicationItemId })),
          genericItems: Object.entries(genericQuantities).map(([id, quantity]) => ({
            telecommunicationGenericItemId: Number(id),
            quantity,
            identifierId: productsQuery.data?.genericItems.find((item) => item.telecommunicationGenericItemId === Number(id))?.identifierId,
          })),
        },
      }).unwrap()
      await productsQuery.refetch()
      await onCompleted?.()
      reset()
      return true
    } catch (error) {
      setSubmitError(error)
      return false
    }
  }

  return {
    ...productsQuery,
    filteredSpecificItems,
    filteredGenericItems,
    search,
    setSearch,
    selectedSpecificIds,
    toggleSpecific,
    removeSpecific,
    genericQuantities,
    setGenericQuantity,
    removeGeneric,
    selectedSpecificItems: (productsQuery.data?.specificItems ?? []).filter((item) => selectedSpecificIds.has(item.telecommunicationItemId)),
    selectedGenericItems: (productsQuery.data?.genericItems ?? []).filter((item) => (genericQuantities[item.telecommunicationGenericItemId] ?? 0) > 0),
    selectedCount,
    isSubmitting,
    submitError,
    submit,
    reset,
  }
}
