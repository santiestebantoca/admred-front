# Design

## Context

El reporte crudo existente (`solicitudes_raw`) lee de `vw_solicitudes_raw`, filtra por
rango de fechas y `destino_id` obligatorio, y devuelve los datos de la solicitud y
de su hija. El nuevo reporte se acota a las áreas de nivel 6 y añade `destino`
(nombre) y `actividad`. La restricción AR se aplica en el backend con
`Validate.auth_from_AR`.

## Goals / Non-Goals

**Goals:**
- Reutilizar el flujo de filtros, tabla, indicadores y exportación del reporte crudo.
- Filtrar por áreas de nivel 6 cuando no se indica `destino_id`.
- Devolver `destino` (nombre) y `actividad` en cada fila.

**Non-Goals:**
- No modificar el reporte crudo existente.
- No paginar el reporte.
- No cambiar el cálculo ni el orden de las columnas existentes.

## Decisions

- **Vista SQL**: se crea una nueva vista `vw_solicitudes_raw_nivel_territorial`
  (o equivalente) que replica `vw_solicitudes_raw` añadiendo el nombre del área
  destino y el campo `actividad` de la solicitud. Se registra en
  `models/db_views.py`. Alternativa: construir la consulta con joins en el
  controlador; se descarta para mantener paridad con el reporte crudo y su orden.
- **Filtro opcional**: `destino_id` pasa de obligatorio a opcional. Si no se
  envía, el backend filtra por los ids de las áreas cuyo `nivel` es 6.
- **Frontend**: se replica `useSolicitudesRawQuery`, la vista y el módulo API.
  El filtro «Presentadas a» se puebla con `useAreasDelNivelQuery(6)` y se
  añade una opción vacía («Todas») que equivale a no enviar `destino_id`.
- **Claves de caché**: nueva clave `reportes.solicitudes.rawNivelTerritorial`
  para no colisionar con la del reporte crudo.
- **Exportación**: se añaden `destino` y `actividad` al listado de campos del
  CSV, manteniendo el resto.

## Risks / Trade-offs

- [La vista SQL debe existir en la base desplegada] → documentar el SQL de
  creación y el registro en `db_views.py`; sin la vista el endpoint falla.
- [Áreas de nivel 6 pueden variar entre entornos] → se consultan en tiempo de
  ejecución en lugar de codificarlas.
- [El filtro vacío envía `undefined`] → axios omite el parámetro; el backend lo
  interpreta como «todas las áreas de nivel 6».

## Migration Plan

1. Crear la vista SQL en la base de datos y registrarla en `db_views.py`.
2. Añadir la acción `solicitudes_raw_nivel_territorial` en `controllers/reportes.py`.
3. Actualizar frontend (tipos, API, store, vista, router, navegación).
4. Verificar con `npm run lint`, `npm run typecheck` y prueba manual.

## Open Questions

Ninguna.