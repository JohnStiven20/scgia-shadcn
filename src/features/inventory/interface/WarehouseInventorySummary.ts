export interface WarehouseInventorySummary {
  warehouseId: number
  warehouseName: string
  totalSpecificItems: number
  availableSpecificItems: number
  assignedSpecificItems: number
  inRepairSpecificItems: number
  availableGenericQuantity: number
  assignedGenericQuantity: number
  lastMovementAt: string | null
}
