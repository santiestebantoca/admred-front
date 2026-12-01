# Spec Delta

## ADDED Requirements

### Requirement: Reporte crudo de solicitudes del nivel territorial
El sistema SHALL generar un reporte crudo por rango de fechas para las solicitudes dirigidas a las áreas de nivel 6 (Grupos de Administración de los Territorios), con filtro opcional por un área destino de nivel 6, incluyendo los datos de la solicitud y de su hija, además del nombre del destino y la actividad.

#### Scenario: Reporte territorial válido
- **WHEN** un usuario AR indica rango de fechas y no indica área destino
- **THEN** el sistema devuelve las solicitudes dirigidas a todas las áreas de nivel 6 y sus hijas, ordenadas por código

#### Scenario: Filtro por área destino
- **WHEN** un usuario AR indica rango de fechas y un área destino de nivel 6
- **THEN** el sistema devuelve solo las solicitudes dirigidas a esa área y sus hijas, ordenadas por código

#### Scenario: Falta el rango de fechas
- **WHEN** no se indican ambas fechas del rango
- **THEN** el sistema no genera el reporte

#### Scenario: Campos adicionales
- **WHEN** se genera el reporte territorial
- **THEN** cada fila incluye `destino` con el nombre del área destino y `actividad`

#### Scenario: Acceso restringido
- **WHEN** un usuario sin área AR intenta generar el reporte territorial
- **THEN** el backend rechaza la operación con error de autorización