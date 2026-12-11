export interface SpecificModelAvailabilityDistributionItem {
  modelId: number
  modelName: string
  quantity: number
  percentage: number
}

export interface SpecificModelAvailabilityDistributionResponse {
  warehouseId: number
  warehouseName: string
  totalActiveQuantity: number
  totalModels: number
  models: SpecificModelAvailabilityDistributionItem[]
}
