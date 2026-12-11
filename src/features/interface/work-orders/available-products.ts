export type WorkOrderInstallationMode = "BACKPACK" | "SHARED_WAREHOUSE"

export interface AvailableSpecificProduct {
  telecommunicationItemId: number
  modelId: number
  modelName: string
  identifierId: number | null
  identifierCode: string | null
  uniqueCode: string
  uniqueCodeType: string | null
}

export interface AvailableGenericProduct {
  telecommunicationGenericItemId: number
  modelId: number
  modelName: string
  availableQuantity: number
  identifierId?: number | null
}

export interface WorkOrderAvailableProductsResponse {
  workOrderId: number
  installationMode: WorkOrderInstallationMode
  warehouseId: number | null
  specificItems: AvailableSpecificProduct[]
  genericItems: AvailableGenericProduct[]
}
