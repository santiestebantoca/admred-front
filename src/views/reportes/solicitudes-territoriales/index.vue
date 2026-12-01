<script lang="ts" setup>
import BotonEnvio from '@/components/commons/BotonEnvio.vue'
import IndicadorCarga from '@/components/commons/IndicadorCarga.vue'
import { formatTime } from '@/composables/useDates'
import useExportCSV from '@/composables/useExportCSV'
import { useSolicitudesRawNivelTerritorialQuery } from '@/stores/reportes'
import { useAreasDelNivelQuery } from '@/stores/areas'
import type { ReportesSolicitudesRawNivelTerritorialParams } from '@/types/api'
import type { SolicitudRawNivelTerritorialRow } from '@/types/backend'
import type { TableFieldRaw } from 'bootstrap-vue-next'
import { ref, computed, inject, type Ref } from 'vue'

const title = inject<Ref<string>>('reportes:title')
const { solicitudes, isLoading, refresh, params } = useSolicitudesRawNivelTerritorialQuery()
const { exportCSV } = useExportCSV({ excelReady: true })
const { options: areasNivel6 } = useAreasDelNivelQuery(6)

const form = ref<ReportesSolicitudesRawNivelTerritorialParams>({
  desde: undefined,
  hasta: undefined,
  destino_id: undefined
})

const opcionesDestino = computed(() => [
  { value: null, text: 'Todas' },
  ...(areasNivel6.value || [])
])

const fields: TableFieldRaw<SolicitudRawNivelTerritorialRow>[] = [
  { key: 'origen', label: 'De' },
  { key: 'destino', label: 'A' },
  { key: 'actividad', label: 'Actividad' },
  { key: 'objetivo', label: 'Objetivo' },
  { key: 'solicitado_en', label: 'Presentada', formatter: fechaformatter },
  { key: 'terminado_en', label: 'Terminada', formatter: fechaformatter },
  { key: 'h_objetivo', label: 'H_Objetivo' },
  { key: 'h_solicitado_en', label: 'H_Presentada', formatter: fechaformatter },
  { key: 'h_terminado_en', label: 'H_Terminada', formatter: fechaformatter },
]

title.value = 'Solicitudes en bruto NT'

function fechaformatter({ value }: { value: unknown }) { return formatTime(value as string) || '-' }
const submit = () => params.value = {
  desde: form.value.desde,
  hasta: form.value.hasta,
  destino_id: form.value.destino_id ?? undefined
}
const exportar = () => {
  const toSave = computed(() => (solicitudes.value || []).map(d => ({
    ...d,
    objetivo: d.objetivo?.slice(0, 150),
    h_objetivo: d.h_objetivo?.slice(0, 150),
  })))
  const fields = [
    'codigo',
    'origen',
    'destino',
    'actividad',
    'objetivo',
    'solicitado_en as presentada',
    'terminado_en as terminada',
    'tramitador',
    'supervisor',
    'h_codigo',
    'h_destino',
    'h_objetivo',
    'h_solicitado_en as h_presentada',
    'h_terminado_en as h_terminada'
  ].join(',')
  exportCSV(fields, toSave.value)
}
</script>

<template>
  <div class="pt-3">
    <p>Registros brutos de solicitudes del nivel territorial con sus solicitudes hijas.</p>
    <div class="p-3 mb-3 border rounded-3 surface-1">
      <BForm @submit.prevent="submit" class="d-flex flex-wrap gap-3" :aria-busy="isLoading">
        <div>
          <label class="form-label">Presentadas en</label>
          <DateRangePicker v-model:start="form.desde" v-model:end="form.hasta" required />
        </div>
        <div>
          <label class="form-label">Presentadas a</label>
          <BFormSelect v-model="form.destino_id" :options="opcionesDestino" />
        </div>
        <div class="w-100">
          <BotonEnvio type="submit" variant="primary" :loading="isLoading" texto-cargando="Generando…">
            Generar reporte
          </BotonEnvio>
        </div>
      </BForm>
    </div>
    <IndicadorCarga v-if="isLoading && !solicitudes" texto="Generando reporte…"
      detalle="Consultando los datos del período." />
    <div v-else-if="solicitudes" class="mb-4 p-3 border rounded-3">
      <p class="fw-semibold">
        Resultados
        <IndicadorCarga v-if="isLoading" inline texto="Actualizando…" class="ms-2" />
        <span class="text-secondary">
          ({{ solicitudes.length }})
        </span>
        <BButton variant="link" :disabled="!solicitudes.length" @click="exportar"
          v-tippy="'Guardar todo como (*.csv)'">
          <ILucideDownload /> *CSV
        </BButton>
      </p>
      <template v-if="solicitudes.length">
        <BTable :fields="fields" :items="solicitudes.slice(0, 10)" responsive table-class="my-3" />
      </template>
      <div v-else class="py-3 text-center">
        El reporte no devolvió resultados.
      </div>
    </div>
  </div>
</template>

<style scoped>
:deep(.b-table th) {
  font-size: .875em;
  font-weight: 600;
  line-height: 24px;
}

.btn-link {
  margin: -7px 0;
  float: right;
  position: relative;
  top: -1px;
  --bs-btn-hover-bg: var(--bs-primary-50);
}
</style>