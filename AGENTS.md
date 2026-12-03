# Instrucciones del proyecto

## Contexto y recuperación

«Qué linda es la Navidad en familia» es una aplicación existente de amigo secreto, no un proyecto por reconstruir. Leer primero `docs/SESSION_HANDOFF.md`, `docs/PROJECT_STATUS.md` y `docs/ARCHITECTURE.md`; contrastar sus afirmaciones con código y pruebas. Actualizar el handoff antes y después de cada hito, y registrar cambios relevantes en `docs/CHANGELOG.md`.

Flujo: bienvenida → nombre y código privado → ruleta → resultado propio con nombre, foto o inicial e importe COP. Al autenticarse desde otro dispositivo debe recuperarse exactamente el mismo resultado. Cada integrante entrega y recibe un regalo; no hay autoasignaciones ni receptores duplicados, incluido el último giro.

Frontend en `frontend/` (HTML, Vanilla JS ES Modules, Tailwind y Vite); Worker en `backend/src/`; D1 con migraciones versionadas en `backend/migrations/`; administración en `scripts/`. La ruleta solo anima una asignación precomputada por el backend. GitHub Pages/Actions son el destino previsto, no evidencia de publicación.

Convenciones: español en interfaz y documentación, dependencias en el package.json raíz, consultas parametrizadas, errores sin secretos y fixtures sintéticos. `tests/helpers.js` crea D1 aislada; Playwright inicia Vite y Miniflare. Ejecutar toda la suite E2E: sus casos comparten el sorteo sintético y avanzan sus revelaciones en orden. No conectar el E2E al Worker familiar.

## Restricciones permanentes

Aplicación familiar en español con datos privados. Mantener Vanilla JS, Tailwind, Vite, Workers y D1. No incorporar frameworks de UI ni persistencia local de asignaciones.

- Leer docs/PROJECT_STATUS.md y docs/ARCHITECTURE.md antes de cambios.
- Trabajar localmente. No desplegar, reiniciar, borrar bases, rotar códigos ni publicar sin autorización del organizador.
- No incluir nombres reales, códigos, fotos, asignaciones o secretos en Git, pruebas, logs ni artefactos públicos. Datos privados en rutas ignoradas.
- El importe no se inventa: un sorteo sin importe no se activa.
- Solo el backend decide y conserva asignaciones. Usar CSPRNG con rechazo sin sesgo. Las parejas son inmutables y únicas; las revelaciones idempotentes.
- Todas las consultas reciben parámetros. La identidad se deriva del token; nunca de un ID arbitrario para consultar resultados o fotos.
- Los tokens permanecen en memoria. No añadir localStorage/sessionStorage/IndexedDB.
- Mantener CORS exacto y Cache-Control no-store. No devolver conjuntos de parejas.
- Los fixtures son sintéticos y aislados. Ejecutar npm test, npm run test:e2e y npm run build tras cambios relevantes. Registrar resultados reales y límites en docs/TESTING.md.
- Mantener teclado, móvil de 320 px, foco visible y prefers-reduced-motion.
- No ejecutar migraciones destructivas desde CI. No editar migraciones aplicadas; crear otra versionada.
- No confundir pruebas locales con validación en Cloudflare real. Mantener documentadas las comprobaciones pendientes.
