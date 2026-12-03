# Validación — 2026-12-03

## Ejecución real de esta sesión

Windows, Node 22.16.0, Chromium de Playwright 1.65.2. Dependencias existentes conservadas; no se ejecutó npm ci ni se modificó el lockfile.

| Comando | Resultado |
|---|---|
| `npm ls --depth=0` | Correcto; sin dependencias faltantes reportadas |
| `npm audit --audit-level=high` | 0 vulnerabilidades informadas por npm |
| `npm test` | 21/21, 4 archivos; última ejecución 12,17 s |
| `npm run test:e2e` | 6/6 Chromium; 30,0 s |
| `npm run build` | Correcto; última ejecución 5,35 s |

Esbuild y la auditoría npm fallaron inicialmente por restricciones de permisos/red del sandbox. Se repitieron con permisos ampliados y terminaron correctamente. Avisos NO_COLOR/FORCE_COLOR no afectan los resultados. La compilación final incluye la corrección de fotografía tardía: JS 15,88 kB (6,30 kB gzip), CSS 18,34 kB (5,60 kB gzip), fuentes locales adicionales. Estos tamaños no constituyen un benchmark de rendimiento.

## Cobertura comprobada

- Motor: 300 desarreglos para cada tamaño 2, 3, 6, 10, 30 y 100; sin autoasignaciones ni receptores duplicados. Rechazo de grupos imposibles y formato de secretos. No es una prueba estadística de uniformidad; el rechazo sin sesgo se verificó en código.
- Integración: Worker ejecutado por Miniflare sobre SQLite D1 local; autenticación, rechazo de códigos incorrectos, elegibilidad, recuperación, logout, expiración, CORS, límite de intentos, privacidad de fotos y consultas, inmutabilidad y bloqueo sin importe.
- Concurrencia: ocho peticiones de giro de dos sesiones recuperan una única pareja. Todos los participantes terminan; índices y triggers protegen la base.
- Persistencia: una base sintética en `private/test-persistence/<UUID>` conserva receptor y fecha al sustituir la instancia Worker. No equivale a un despliegue Cloudflare.
- E2E: Vite y Worker/D1 sintéticos se comunican por HTTP real. Giro animado, botón bloqueado durante giro, recarga y segundo contexto de navegador, pérdida de respuesta tras commit, fotografía WebP decodificada y los últimos participantes.
- Regresión de privacidad: una fotografía retenida de la sesión anterior no sustituye el resultado de la nueva sesión.
- Sin localStorage/sessionStorage después de cada E2E; código revisado sin IndexedDB.
- Bienvenida sin scroll horizontal en 320/375/768/1440 px; identificación, ruleta y resultado comprobados a 320 px. Navegación inicial con teclado y preferencia de movimiento reducido.

## Defectos reproducidos y corregidos

CP-020 reproducía desbordamiento por tamaño intrínseco del título y decoración transformada. Se ajustaron grid, tipografía y contención decorativa; la ruleta respeta el ancho de su contenedor. Después apareció un error del propio test: esperaba dos Tabs aunque `render()` enfoca `#app`; ahora se verifica ese foco y el siguiente Tab.

## Revisión visual

Inspeccionadas directamente las capturas sintéticas `test-results/welcome-320.png`, `welcome-1440.png`, `wheel-320.png` y `result-320.png`. Se conservan jerarquía editorial, paleta pino/dorado/borgoña, fuentes locales, botones y fotografía con inicial. Sin desbordamiento horizontal observado. Los nombres giran con los segmentos; el listado textual desplegable facilita su lectura. Capturas y trazas están ignoradas y no deben publicarse con datos familiares.

## Límites y comprobaciones pendientes

- No se ejecutaron GitHub Actions, Worker remoto, D1 remoto, publicación Pages ni administración remota.
- No se cargaron fotos familiares ni se activó el borrador real. La conversión CLI y la entrega administrativa requieren una prueba integral aislada adicional; el E2E usa una imagen sintética creada con sharp.
- Faltan dispositivos físicos, Safari/Firefox, lector de pantalla, auditoría exhaustiva de contraste y medición de rendimiento en red móvil.
- E2E comparte fixture y depende del orden; usar la suite completa, no repeticiones sobre una base ya revelada. No reutilizar un servidor con datos familiares.
- No se probó cada ruta de error administrativa ni migraciones contra una exportación de producción. No se modificó ninguna migración aplicada.

## Repetición segura

`npm test`, `npm run test:e2e`, `npm run build`. Playwright inicia y termina sus servidores: no hace falta ejecutar `dev:api`, importar personas o migrar la base familiar. Si los puertos 5173/8787 están ocupados, identificar el proceso antes de actuar; no detener servicios ajenos automáticamente.

Claves de fotos: test sintético de primeros nombres iguales confirma claves distintas e identidad estable en nuevas importaciones. No modifica las claves ya almacenadas.

