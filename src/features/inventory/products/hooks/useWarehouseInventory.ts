import { useMemo, useState } from "react"

import { useGetWarehouseInventorySummaryQuery } from "@/features/api/warehouseApi"

const MOVISTAR_PROVIDER_ID = 1

export function useWarehouseInventory(providerId = MOVISTAR_PROVIDER_ID) {
  const [search, setSearch] = useState("")
  const { data = [], isLoading, isFetching, isError, refetch } =
    useGetWarehouseInventorySummaryQuery(providerId)

  const warehouses = useMemo(() => {
    const normalizedSearch = search.trim().toLocaleLowerCase()
    if (!normalizedSearch) return data

    return data.filter((warehouse) =>
      warehouse.warehouseName.toLocaleLowerCase().includes(normalizedSearch)
    )
  }, [data, search])

  return {
    warehouses,
    search,
    setSearch,
    isLoading: isLoading || isFetching,
    isError,
    refetch,
  }
}
