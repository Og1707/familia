# Base de datos

Migraciones `0001_initial.sql` y `0002_atomic_activation.sql`. SQLite con claves foráneas. No hay seeds públicos con datos familiares; el importador lee el archivo privado.

| Tabla | Contenido / garantías |
|---|---|
| participants | UUID derivado de hash del nombre inicial, nombre UTF-8, nombre corto, photo_key único, hash de código, activo y creación |
| draws | ID UUID, nombre, año 2020–2200, importe entero positivo nullable en borrador, moneda COP, draft/active/archived, fechas |
| assignments | FKs a sorteo y personas, UNIQUE(draw_id,giver_id), UNIQUE(draw_id,receiver_id), CHECK distintos, fechas de asignación/revelación |
| sessions | ID, participante, sorteo, token_hash único, expires_at epoch ms, creación; índice de expiración |
| login_limits | Clave hash, intentos, expiración e índice para limpieza |
| photos | FK participante, BLOB hasta 180 KB, mime WebP; la CLI limita carga a 45 KB |

Un índice parcial permite un único sorteo activo. Triggers congelan altas/bajas/nombres mientras está activo, y bloquean modificaciones o eliminación de parejas. El código y foto se pueden renovar administrativamente. Se permite fijar revealed_at una vez y nunca revertirlo.

El trigger de activación exige al menos dos activos, importe y el total de asignaciones igual al total de activos. El trigger de inserción exige participantes activos y sorteo draft. Se activa automáticamente al completar el conjunto dentro de la transacción.

Los despliegues aplican solo migraciones pendientes. Nunca importan, inicializan o eliminan resultados. Antes de cualquier futura migración estructural, crear una exportación privada y revisar la compatibilidad. No eliminar `.wrangler/` si se desea conservar la base local.
