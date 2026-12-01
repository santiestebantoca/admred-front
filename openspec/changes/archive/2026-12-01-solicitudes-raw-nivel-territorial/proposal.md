# Proposal

## Why

Se necesita un nuevo reporte para el análisis de efectividad de las solicitudes
dirigidas a las áreas del nivel 6 (Grupos de Administración de los Territorios),
análogo al reporte «Solicitudes en bruto» pero acotado a ese nivel territorial y
enriquecido con el nombre del destino y la actividad de la solicitud. El reporte
existente «Solicitudes en bruto» solo filtra por un área destino concreta de las
áreas AR y no distingue la actividad territorial.

## What Changes

- Nueva API backend `GET /reportes/solicitudes_raw_nivel_territorial` con
  parámetros `desde`, `hasta` y `destino_id` opcional; requiere área AR.
- Cuando `destino_id` no se envía, el backend filtra por todas las áreas de nivel 6.
- El dato devuelto incluye los campos del reporte crudo existente más `destino`
  (nombre del área destino) y `actividad`.
- Nueva vista frontend en `/reportes/solicitudes-territoriales` («Solicitudes en
  bruto NT») con el mismo flujo de filtros y exportación CSV que
  «Solicitudes en bruto», pero con el filtro «Presentadas a» poblado por las áreas
  de nivel 6 y opción vacía equivalente a «todas».
- La tabla y la exportación CSV incluyen las columnas «A» (destino) y
  «Actividad» además de las existentes.
- Nueva entrada en el drawer de navegación de Reportes para usuarios AR.

## Capabilities

### New Capabilities

Ninguna.

### Modified Capabilities

- `reportes`: se añade un nuevo reporte crudo de solicitudes para el nivel
  territorial (áreas de nivel 6), con filtro opcional por área destino y campos
  adicionales `destino` y `actividad`.

## Impact

- Backend web2py: `controllers/reportes.py` (nueva acción
  `solicitudes_raw_nivel_territorial`), posiblemente una vista SQL o consulta
  equivalente a `vw_solicitudes_raw` enriquecida con destino y actividad.
- Frontend: `src/api/reportes.ts`, `src/types/api.ts`, `src/types/backend.ts`,
  `src/lib/query-keys.ts`, `src/stores/reportes/solicitudes/`, nueva vista en
  `src/views/reportes/solicitudes-territoriales/`, router y navegación.
- Contrato de API: nuevo endpoint y forma de respuesta extendida.