import type { WorkerSettingConfiguration } from "../types/workerSettings"

export interface UpdateSettingItem {
  sectionKey: string
  settingKey: string
  configuration: WorkerSettingConfiguration
}

export interface UpdateWorkerSettingsRequest {
  workerId: number
  settings: UpdateSettingItem[]
}
