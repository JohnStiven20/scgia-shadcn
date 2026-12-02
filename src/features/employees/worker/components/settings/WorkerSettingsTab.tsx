import { PackageOpen, Save } from "lucide-react"

import { useNotifications } from "@/components/notifications/NotificationsProvider"
import { Button } from "@/components/ui/button"
import { useGetInstallationModesQuery } from "../../api/workerSettingsApi"
import { useWorkerSettingsForm } from "../../hook/useWorkerSettingsForm"
import { useGetActiveWarehousesQuery } from "@/features/api/warehouseApi"
import type {
  WorkerSettingGroup,
  WorkerSettingSection,
  WorkerSettingValue,
  WorkerSystemAccount,
} from "../../interface/types/workerSettings"
import {
  DefaultWarehouseSelect,
  type WorkerWarehouseOption,
} from "./DefaultWarehouseSelect"
import { InstallationModeSelect } from "./InstallationModeSelect"
import { WorkerSettingField } from "./WorkerSettingField"
import { WorkerSettingsSection } from "./WorkerSettingsSection"

type WorkerSettingsTabProps = {
  canUpdateSettings: boolean
  workerId: number
  currentAccount?: WorkerSystemAccount | null
}

const GROUP_LABELS: Record<string, string> = {
  "inventory.movistar": "Movistar",
  "inventory.orange": "Orange",
  "inventory.warehouse": "Almacén",
}

const DEFAULT_INSTALLATION_MODES = ["SHARED_WAREHOUSE", "BACKPACK"] as const

const SECTION_CONTENT: Record<
  string,
  { title: string; description: string; icon: typeof PackageOpen }
> = {
  technician: {
    title: "Inventario del técnico",
    description: "Define cómo realiza las instalaciones.",
    icon: PackageOpen,
  },
}

function getLabelFromKey(key: string) {
  return (
    GROUP_LABELS[key] ??
    key
      .split(".")
      .at(-1)
      ?.replace(/[-_]/g, " ")
      .replace(/\b\w/g, (letter) => letter.toUpperCase()) ??
    key
  )
}

function getSectionContent(sectionKey: string) {
  return (
    SECTION_CONTENT[sectionKey] ?? {
      title: getLabelFromKey(sectionKey),
      description: "Configuración del trabajador.",
      icon: PackageOpen,
    }
  )
}

function getStringValue(value: WorkerSettingValue | undefined) {
  return typeof value === "string" ? value : null
}

function getNumberValue(value: WorkerSettingValue | undefined) {
  return typeof value === "number" ? value : null
}

function getReadableValue(value: WorkerSettingValue) {
  if (value === null) return "Sin configurar"
  if (typeof value === "boolean") return value ? "Sí" : "No"
  return String(value)
}

function TechnicianSettings({
  section,
  canUpdateSettings,
  installationModes,
  warehouses,
  onChange,
}: {
  section: WorkerSettingSection
  canUpdateSettings: boolean
  installationModes: readonly string[]
  warehouses: readonly WorkerWarehouseOption[]
  onChange: (
    groupKey: string,
    settingKey: string,
    value: WorkerSettingValue
  ) => void
}) {
  return (
    <WorkerSettingsSection {...getSectionContent(section.key)}>
      {section.groups.map((group) => (
        <SettingGroup
          key={group.key}
          group={group}
          sectionKey={section.key}
          canUpdateSettings={canUpdateSettings}
          installationModes={installationModes}
          warehouses={warehouses}
          onChange={onChange}
        />
      ))}
    </WorkerSettingsSection>
  )
}

function SettingGroup({
  group,
  sectionKey,
  canUpdateSettings,
  installationModes,
  warehouses,
  onChange,
}: {
  group: WorkerSettingGroup
  sectionKey: string
  canUpdateSettings: boolean
  installationModes: readonly string[]
  warehouses: readonly WorkerWarehouseOption[]
  onChange: (
    groupKey: string,
    settingKey: string,
    value: WorkerSettingValue
  ) => void
}) {
  if (group.key === "inventory.movistar" || group.key === "inventory.orange") {
    return (
      <WorkerSettingField label={getLabelFromKey(group.key)}>
        <InstallationModeSelect
          id={`${sectionKey}-${group.key}-installation-mode`}
          value={getStringValue(group.configuration.installationMode)}
          options={installationModes}
          disabled={!canUpdateSettings}
          onChange={(value) =>
            onChange(group.key, "installationMode", value)
          }
        />
      </WorkerSettingField>
    )
  }

  if (group.key === "inventory.warehouse") {
    return (
      <WorkerSettingField label={getLabelFromKey(group.key)}>
        <DefaultWarehouseSelect
          id={`${sectionKey}-${group.key}-default-warehouse`}
          value={getNumberValue(group.configuration.defaultWarehouseId)}
          options={warehouses}
          disabled={!canUpdateSettings}
          onChange={(value) =>
            onChange(group.key, "defaultWarehouseId", value)
          }
        />
      </WorkerSettingField>
    )
  }

  return (
    <div className="border-b border-border/70 py-5 last:border-b-0">
      <p className="mb-3 text-sm font-semibold text-foreground">
        {getLabelFromKey(group.key)}
      </p>
      <div className="grid gap-3">
        {Object.entries(group.configuration).map(([settingKey, value]) => (
          <WorkerSettingField
            key={settingKey}
            label={getLabelFromKey(settingKey)}
          >
            <span className="flex h-11 items-center rounded-md border border-input bg-muted/30 px-4 text-sm text-muted-foreground">
              {getReadableValue(value)}
            </span>
          </WorkerSettingField>
        ))}
      </div>
    </div>
  )
}

export function WorkerSettingsTab({
  canUpdateSettings,
  workerId,
}: WorkerSettingsTabProps) {
  const notifications = useNotifications()
  const {
    workerSettings,
    isLoading: isLoadingSettings,
    isError: isSettingsError,
    setSetting,
    saveSettings,
    hasChanges,
    isSaving,
  } = useWorkerSettingsForm(workerId)
  const { data: installationModesResponse } = useGetInstallationModesQuery()
  const { data: warehouses = [] } = useGetActiveWarehousesQuery()
  const installationModes =
    installationModesResponse?.length
      ? installationModesResponse
      : DEFAULT_INSTALLATION_MODES

  async function handleSave() {
    try {
      const saved = await saveSettings()

      if (saved) {
        notifications.success("Configuraciones guardadas correctamente.")
      }
    } catch {
      notifications.error("No se pudieron guardar las configuraciones.")
    }
  }

  const settingsContent = isLoadingSettings ? (
    <p className="text-sm text-muted-foreground">
      Cargando configuraciones del trabajador...
    </p>
  ) : isSettingsError ? (
    <p className="text-sm text-destructive">
      No se pudieron cargar las configuraciones del trabajador.
    </p>
  ) : workerSettings?.sections.length ? (
    <div className="grid gap-7">
      {workerSettings.sections.map((section) => (
        <TechnicianSettings
          key={section.key}
          section={section}
          canUpdateSettings={canUpdateSettings}
          installationModes={installationModes}
          warehouses={warehouses}
          onChange={(groupKey, settingKey, value) =>
            setSetting(section.key, groupKey, settingKey, value)
          }
        />
      ))}
    </div>
  ) : (
    <p className="text-sm text-muted-foreground">
      Este trabajador no tiene configuraciones disponibles.
    </p>
  )

  const saveButton = canUpdateSettings && workerSettings ? (
    <div className="flex justify-end border-t border-border/70 pt-5">
      <Button
        type="button"
        size="lg"
        disabled={!hasChanges || isSaving}
        onClick={handleSave}
      >
        <Save />
        {isSaving ? "Guardando..." : "Guardar cambios"}
      </Button>
    </div>
  ) : null

  return (
    <section className="grid gap-8" aria-label="Ajustes del trabajador">
      <header>
        <h2 className="text-xl font-semibold tracking-tight">Ajustes</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Configuración y datos adicionales del trabajador.
        </p>
      </header>
      {settingsContent}
      {saveButton}
    </section>
  )
}
