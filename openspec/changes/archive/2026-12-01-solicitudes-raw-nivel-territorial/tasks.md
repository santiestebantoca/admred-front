# Tasks

## 1. Backend (web2py)

- [x] 1.1 Crear la vista SQL `vw_solicitudes_raw_nivel_territorial` en la base de
  datos, con los campos del reporte crudo más `destino` (nombre) y `actividad`, y
  registrarla en `models/db_views.py`; verificar con `SHOW CREATE VIEW`.
- [x] 1.2 Añadir la acción `solicitudes_raw_nivel_territorial` en
  `controllers/reportes.py` con parámetros `desde`, `hasta` y `destino_id`
  opcional, protegida con `Validate.auth_from_AR`, filtrando por todas las áreas
  de nivel 6 cuando no se indique `destino_id`; verificar con una petición de
  prueba.

## 2. Tipos y API (frontend)

- [x] 2.1 Añadir `SolicitudRawNivelTerritorialRow` en `src/types/backend.ts` y
  `ReportesSolicitudesRawNivelTerritorialParams` / `ReporteSolicitudRawNivelTerritorialRow`
  en `src/types/api.ts`; verificar con `npm run typecheck`.
- [x] 2.2 Añadir el método `solicitudes.rawNivelTerritorial.getAll` en
  `src/api/reportes.ts` apuntando a `/reportes/solicitudes_raw_nivel_territorial`;
  verificar que compile.

## 3. Estado del servidor (Pinia Colada)

- [x] 3.1 Añadir la clave `reportes.solicitudes.rawNivelTerritorial` en
  `src/lib/query-keys.ts`; verificar que no colisione con `raw`.
- [x] 3.2 Crear `src/stores/reportes/solicitudes/useSolicitudesRawNivelTerritorialQuery.ts`
  y reexportarlo en `src/stores/reportes/index.ts`; verificar con `npm run typecheck`.

## 4. Vista y navegación

- [x] 4.1 Crear la vista
  `src/views/reportes/solicitudes-territoriales/index.vue` replicando la del
  reporte crudo, con el filtro «Presentadas a» poblado por las áreas de nivel 6
  (`useAreasDelNivelQuery(6)`) y opción vacía equivalente a «todas», y las
  columnas «A» (`destino`) y «Actividad» (`actividad`) en tabla y exportación;
  verificar visualmente.
- [x] 4.2 Añadir la ruta `reportes-solicitudes-territoriales` en
  `src/router/index.ts` con carga diferida; verificar navegación.
- [x] 4.3 Añadir la entrada «Solicitudes en bruto (nivel territorial)» en
  `useNavigationReportes` para usuarios AR; verificar en el drawer.

## 5. Verificación final

- [x] 5.1 Ejecutar `npm run lint` y `npm run typecheck` sin errores; ejecutar
  `npm run build` para verificar rutas y assets.