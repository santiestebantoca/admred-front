import { useQuery } from '@pinia/colada'
import { queryKeys } from '@/lib/query-keys'
import { reportesApi as api } from '@/api/reportes'
import type { ReporteSolicitudRawNivelTerritorialRow, ReportesSolicitudesRawNivelTerritorialParams } from '@/types/api'
import { ref } from 'vue'

export const useSolicitudesRawNivelTerritorialQuery = () => {
  const params = ref<ReportesSolicitudesRawNivelTerritorialParams>({
    desde: undefined,
    hasta: undefined,
    destino_id: undefined
  })

  const { data, isPending, isLoading, refresh } = useQuery<ReporteSolicitudRawNivelTerritorialRow[]>({
    key: () => queryKeys.reportes.solicitudes.rawNivelTerritorial.lista(params.value),
    query: () => api.solicitudes.rawNivelTerritorial.getAll(params.value),
    enabled: () => !!params.value.desde && !!params.value.hasta,
    placeholderData: (previousData) => previousData,
  })

  return {
    solicitudes: data,
    isPending,
    isLoading,
    refresh,
    params
  }
}