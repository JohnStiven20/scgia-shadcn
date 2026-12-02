import { useMemo, useState } from "react"

import {
  useGetWorkerSettingsQuery,
  useUpdateWorkerSettingsMutation,
  type WorkerSettingsResponse,
} from "../api/workerSettingsApi"
import type { UpdateSettingItem } from "../interface/request/updateWorkerSettingsRequest"
import type {
  WorkerSettingValue,
} from "../interface/types/workerSettings"

type SettingOverrides = Record<string, WorkerSettingValue>

function getOverrideKey(
  sectionKey: string,
  groupKey: string,
  settingKey: string
) {
  return `${sectionKey}::${groupKey}::${settingKey}`
}

function updateSetting(
  current: WorkerSettingsResponse,
  sectionKey: string,
  groupKey: string,
  settingKey: string,
  value: WorkerSettingValue
): WorkerSettingsResponse {
  return {
    ...current,
    sections: current.sections.map((section) =>
      section.key !== sectionKey
        ? section
        : {
            ...section,
            groups: section.groups.map((group) =>
              group.key !== groupKey
                ? group
                : {
                    ...group,
                    configuration: {
                      ...group.configuration,
                      [settingKey]: value,
                    },
                  }
            ),
          }
    ),
  }
}

function buildChangedSettings(
  initial: WorkerSettingsResponse,
  current: WorkerSettingsResponse
): UpdateSettingItem[] {
  const changedSettings: UpdateSettingItem[] = []

  for (const section of current.sections) {
    const initialSection = initial.sections.find(
      (candidate) => candidate.key === section.key
    )

    for (const group of section.groups) {
      const initialGroup = initialSection?.groups.find(
        (candidate) => candidate.key === group.key
      )

      if (
        JSON.stringify(initialGroup?.configuration ?? null) !==
        JSON.stringify(group.configuration)
      ) {
        changedSettings.push({
          sectionKey: section.key,
          settingKey: group.key,
          configuration: group.configuration,
        })
      }
    }
  }

  return changedSettings
}

export function useWorkerSettingsForm(workerId: number) {
  const settingsQuery = useGetWorkerSettingsQuery(workerId)
  const [updateWorkerSettings, { isLoading: isSaving }] =
    useUpdateWorkerSettingsMutation()
  const [overrides, setOverrides] = useState<SettingOverrides>({})

  const workerSettings = useMemo(() => {
    if (!settingsQuery.data) return null

    return Object.entries(overrides).reduce(
      (settings, [overrideKey, value]) => {
        const [sectionKey, groupKey, settingKey] = overrideKey.split("::")

        return updateSetting(
          settings,
          sectionKey,
          groupKey,
          settingKey,
          value
        )
      },
      settingsQuery.data
    )
  }, [overrides, settingsQuery.data])

  const changedSettings = useMemo(() => {
    if (!settingsQuery.data || !workerSettings) return []

    return buildChangedSettings(settingsQuery.data, workerSettings)
  }, [settingsQuery.data, workerSettings])

  function setSetting(
    sectionKey: string,
    groupKey: string,
    settingKey: string,
    value: WorkerSettingValue
  ) {
    setOverrides((current) => ({
      ...current,
      [getOverrideKey(sectionKey, groupKey, settingKey)]: value,
    }))
  }

  async function saveSettings() {
    if (!changedSettings.length) return false

    await updateWorkerSettings({
      workerId,
      settings: changedSettings,
    }).unwrap()

    setOverrides({})
    return true
  }

  return {
    ...settingsQuery,
    workerSettings,
    setSetting,
    saveSettings,
    hasChanges: changedSettings.length > 0,
    isSaving,
  }
}
