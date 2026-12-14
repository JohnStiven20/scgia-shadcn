import { configureStore } from "@reduxjs/toolkit"

import { commonApi } from "@/api/commonApi"
import { authApi } from "@/features/auth/api/authApi"
import { authReducer } from "@/features/auth/store/authSlice"
import { employeesApi } from "@/features/employees/api/employeesApi"
import { workerTypeApi } from "@/features/employees/employee-types/api/workerTypeApi"
import { brandApi } from "@/features/fleet/api/apiBrand"
import { vehicleApi } from "@/features/fleet/api/apiVehicle"
import { vehicleDocumentApi } from "@/features/fleet/api/apiVehicleDocument"
import { vehicleModelApi } from "@/features/fleet/api/apiVehicleModel"
import { workerApi } from "@/features/employees/worker/api/workerApi"
import { workerContractApi } from "@/features/employees/worker/api/workerContractApi"
import { workerDocumentApi } from "@/features/employees/worker/api/workerDocumentApi"
import { workerSettingApi } from "@/features/employees/worker/api/workerSettingsApi"
import { traceabilityApi } from "@/features/inventory/traceability/api/traceabilityApi"
import { modelsApi } from "@/features/inventory/api/modelsApi"
import { genericItemApi } from "@/features/inventory/api/generic-items.service"
import { identifiersApi } from "@/features/inventory/api/identifiers.service"
import { identificationApi } from "@/features/inventory/api/identificationApi"
import { operationsApi } from "@/features/inventory/api/operations.service"
import { assignmentApi } from "@/features/inventory/assignment/api/assignmentApi"
import { getSpecificModelInventorySummary } from "@/features/inventory/api/products.service"
import { specificModelItemsApi } from "@/features/inventory/api/specificModelItemsApi"
import { getTelecommunicationSpecificItemHistory } from "@/features/inventory/api/telecommunicationSpecificItemHistoryApi"
import { workOrderApi } from "../features/inventory/workorders/api/workOrderApi"
import { absenceTypeApi } from "@/features/absences/api/absenceTypeApi"
import { absenceRequestApi } from "@/features/absences/api/absenceRequestApi"
import { accountApi } from "@/features/admin/account/api/accountApi"
import { roleApi } from "@/features/admin/roles/api/roleApi"
import { authorizationCatalogApi } from "@/features/admin/roles/api/authorizationCatalogApi"
import { accountRoleApi } from "@/features/api/accountRoleApi"
import { accountSettingApi } from "@/features/api/accountSettingApi"
import { rolePermissionApi } from "@/features/api/rolePermissionApi"
import { warehouseApi } from "@/features/api/warehouseApi"
import { providerInventory } from "@/features/inventory/api/provider.inventory.ts"
import { orangeProductionApi } from "../features/inventory/production/api/productionOrangeApi"
import { movistarProductionApi } from "../features/inventory/production/api/productionMovistarApi"
import { productionWorkersApi } from "../features/inventory/production/api/productionWorkersApi"
import { workerProductivityApi } from "../features/inventory/production/api/workerProductivityApi"
import { productionApi } from "../features/inventory/production/api/productionApi"
import { assignedMaterialApi } from "@/features/inventory/assigned-material/api/AssignedMaterialApi"
import { movistarWorkOrderApi } from "@/features/inventory/workorder/movistar/list/api/workOrderListApi"
import { movistarWorkOrderDetailApi } from "@/features/inventory/workorder/movistar/detail/api/workOrderDetailApi"
import { webWorkOrderApi } from "@/features/inventory/workorder/api/webWorkOrderApi"
import { specificModelAvailabilityDistributionApi } from "@/features/inventory/api/specificModelAvailabilityDistributionApi"
import { taskTypesApi } from "@/features/inventory/api/taskTypesApi"

export const store = configureStore({
  reducer: {
    auth: authReducer,
    [authApi.reducerPath]: authApi.reducer,
    [commonApi.reducerPath]: commonApi.reducer,
    [employeesApi.reducerPath]: employeesApi.reducer,
    [workerTypeApi.reducerPath]: workerTypeApi.reducer,

    [brandApi.reducerPath]: brandApi.reducer,
    [vehicleApi.reducerPath]: vehicleApi.reducer,
    [vehicleDocumentApi.reducerPath]: vehicleDocumentApi.reducer,
    [vehicleModelApi.reducerPath]: vehicleModelApi.reducer,
    [workerApi.reducerPath]: workerApi.reducer,
    [workerContractApi.reducerPath]: workerContractApi.reducer,
    [workerDocumentApi.reducerPath]: workerDocumentApi.reducer,
    [workerSettingApi.reducerPath]: workerSettingApi.reducer,
    [traceabilityApi.reducerPath]: traceabilityApi.reducer,
    [modelsApi.reducerPath]: modelsApi.reducer,
    [genericItemApi.reducerPath]: genericItemApi.reducer,
    [identifiersApi.reducerPath]: identifiersApi.reducer,
    [identificationApi.reducerPath]: identificationApi.reducer,
    [operationsApi.reducerPath]: operationsApi.reducer,
    [assignmentApi.reducerPath]: assignmentApi.reducer,
    [getSpecificModelInventorySummary.reducerPath]:
      getSpecificModelInventorySummary.reducer,
    [specificModelItemsApi.reducerPath]: specificModelItemsApi.reducer,
    [getTelecommunicationSpecificItemHistory.reducerPath]:
      getTelecommunicationSpecificItemHistory.reducer,
    [workOrderApi.reducerPath]: workOrderApi.reducer,
    [absenceTypeApi.reducerPath]: absenceTypeApi.reducer,
    [absenceRequestApi.reducerPath]: absenceRequestApi.reducer,
    [accountApi.reducerPath]: accountApi.reducer,
    [roleApi.reducerPath]: roleApi.reducer,
    [authorizationCatalogApi.reducerPath]: authorizationCatalogApi.reducer,
    [accountRoleApi.reducerPath]: accountRoleApi.reducer,
    [accountSettingApi.reducerPath]: accountSettingApi.reducer,
    [rolePermissionApi.reducerPath]: rolePermissionApi.reducer,
    [warehouseApi.reducerPath]: warehouseApi.reducer,
    [providerInventory.reducerPath]: providerInventory.reducer,
    [orangeProductionApi.reducerPath]: orangeProductionApi.reducer,
    [movistarProductionApi.reducerPath]: movistarProductionApi.reducer,
    [productionWorkersApi.reducerPath]: productionWorkersApi.reducer,
    [workerProductivityApi.reducerPath]: workerProductivityApi.reducer,
    [productionApi.reducerPath]: productionApi.reducer,
    [assignedMaterialApi.reducerPath]: assignedMaterialApi.reducer,
    [movistarWorkOrderApi.reducerPath]: movistarWorkOrderApi.reducer,
    [movistarWorkOrderDetailApi.reducerPath]: movistarWorkOrderDetailApi.reducer,
    [webWorkOrderApi.reducerPath]: webWorkOrderApi.reducer,
    [specificModelAvailabilityDistributionApi.reducerPath]:
      specificModelAvailabilityDistributionApi.reducer,
    [taskTypesApi.reducerPath]: taskTypesApi.reducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware()
      .concat(providerInventory.middleware)
      .concat(orangeProductionApi.middleware)
      .concat(movistarProductionApi.middleware)
      .concat(productionWorkersApi.middleware)
      .concat(workerProductivityApi.middleware)
      .concat(productionApi.middleware)
      .concat(assignedMaterialApi.middleware)
      .concat(movistarWorkOrderApi.middleware)
      .concat(movistarWorkOrderDetailApi.middleware)
      .concat(webWorkOrderApi.middleware)
      .concat(specificModelAvailabilityDistributionApi.middleware)
      .concat(taskTypesApi.middleware)
      .concat(authApi.middleware)
      .concat(commonApi.middleware)
      .concat(employeesApi.middleware)
      .concat(workerTypeApi.middleware)
      .concat(brandApi.middleware)
      .concat(vehicleApi.middleware)
      .concat(vehicleDocumentApi.middleware)
      .concat(vehicleModelApi.middleware)
      .concat(workerApi.middleware)
      .concat(workerContractApi.middleware)
      .concat(workerDocumentApi.middleware)
      .concat(workerSettingApi.middleware)
      .concat(traceabilityApi.middleware)
      .concat(modelsApi.middleware)
      .concat(genericItemApi.middleware)
      .concat(identifiersApi.middleware)
      .concat(identificationApi.middleware)
      .concat(operationsApi.middleware)
      .concat(assignmentApi.middleware)
      .concat(getSpecificModelInventorySummary.middleware)
      .concat(specificModelItemsApi.middleware)
      .concat(getTelecommunicationSpecificItemHistory.middleware)
      .concat(workOrderApi.middleware)
      .concat(absenceTypeApi.middleware)
      .concat(absenceRequestApi.middleware)
      .concat(accountApi.middleware)
      .concat(roleApi.middleware)
      .concat(authorizationCatalogApi.middleware)
      .concat(accountRoleApi.middleware)
      .concat(accountSettingApi.middleware)
      .concat(rolePermissionApi.middleware)
      .concat(warehouseApi.middleware),
})

export type RootState = ReturnType<typeof store.getState>
export type AppDispatch = typeof store.dispatch
