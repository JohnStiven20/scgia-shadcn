export type WorkerSystemAccount = {
  id: number
  username: string
  email?: string | null
  role?: string | null
  status?: "Activa" | "Inactiva" | null
}

export type WorkerSettingValue = string | number | boolean | null

export type WorkerSettingConfiguration = Record<string, WorkerSettingValue>

export type WorkerSettingGroup = {
  key: string
  configuration: WorkerSettingConfiguration
}

export type WorkerSettingSection = {
  key: string
  groups: WorkerSettingGroup[]
}

export type WorkerSettings = {
  workerId: number
  sections: WorkerSettingSection[]
}

export type WorkerAccountOption = {
  label: string
  value: number
  account: WorkerSystemAccount
}
