export type IdentificationOperationType =
  | "ENTRY"
  | "ASSIGNMENT"
  | "RETURN"
  | "EXIT"
  | "INSTALLATION"
  | "SHARED_WAREHOUSE"
  | "BACKPACK"

export type IdentificationProductType = "SPECIFIC" | "GENERIC"

export type IdentificationUniqueCodeType = "MAC" | "SERIAL"

export type IdentificationItemStatus =
  | "AVAILABLE"
  | "ASSIGNED"
  | "IN_REPAIR"
  | "RETIRED"

export interface IdentificationRequest {
  operationType: IdentificationOperationType
  providerId: number
  warehouseId?: number
  rawCode: string
}

export interface IdentificationManualRequest {
  operationType: IdentificationOperationType
  providerId: number
  warehouseId: number
  modelId: number
  identifierId: number
  unitCode: string
}

export interface IdentificationModelReference {
  id: number
  name: string
  productType: IdentificationProductType
}

export interface IdentificationIdentifierReference {
  id: number
  code: string
}

export interface IdentificationUnitCodeReference {
  code: string
  productType: IdentificationUniqueCodeType
  status: IdentificationItemStatus
}

export interface IdentificationResponse {
  identifier: IdentificationIdentifierReference
  model: IdentificationModelReference
  unitCode: IdentificationUnitCodeReference
  quantity: number | null
  telecommunicationItemId: number | null
  telecommunicationGenericItemId: number | null
  warehouseId: number | null
}

export interface IdentifyTelecommunicationItemResponse {
  workerId: number
  assignmentId: number
  assignmentTelecommunicationItemId: number
  telecommunicationItemId: number
  identifierId: number | null
  indetificationCode: string | null
  uniqueCode: string | null
  uniqueCodeType: IdentificationUniqueCodeType | null
  modelId: number
  modelName: string
  warehouseId: number
  warehouseName: string
  status: IdentificationItemStatus | null
}

