# Despliegue reproducible

No se ha desplegado ni se han usado cuentas externas. La base de datos y el Worker requieren creación/configuración del propietario.

## Cloudflare

1. Autentica Wrangler localmente (`npx wrangler login`) o configura un token privado con permisos Workers Scripts y D1, más CLOUDFLARE_ACCOUNT_ID.
2. Crea la base una sola vez: `npx wrangler d1 create navidad-en-familia`.
3. Sustituye database_id de backend/wrangler.toml por el ID real. No es una contraseña. Ajusta ALLOWED_ORIGIN a `https://TU_USUARIO.github.io` sin la ruta del repositorio. Para dominio propio usa su origen exacto.
4. Aplica migraciones: `npx wrangler d1 migrations apply DB --remote --config backend/wrangler.toml`.
5. Publica: `npx wrangler deploy --config backend/wrangler.toml`. Conserva la URL HTTPS devuelta; no se proporciona una URL inventada.
6. Importa participantes, genera códigos, crea borrador, configura importe e inicializa siguiendo ADMIN_GUIDE con `--remote --confirm-remote`. Ninguna de estas operaciones se ejecuta en el despliegue automático.
7. Comprueba health y realiza prueba de aceptación con un sorteo de prueba separado antes de usar el familiar.

El workflow backend.yml se ejecuta solo manualmente, aplica migraciones pendientes y despliega sin seeds ni resets. Configura environment `production` con aprobación del propietario y secretos CLOUDFLARE_API_TOKEN/CLOUDFLARE_ACCOUNT_ID.

## GitHub Pages

1. Crea el repositorio y revisa `git status` antes de subir: ni nombres familiares, fotos, códigos, archivos .env ni bases deben aparecer. No se ha inicializado/publicado un repositorio automáticamente.
2. Settings → Pages → Source: GitHub Actions.
3. Variable del repositorio VITE_API_URL = URL HTTPS del Worker, sin `/api`.
4. Variable ENABLE_PAGES_DEPLOY = `true` habilita la publicación explícitamente. Hasta entonces el workflow solo valida y genera artefacto.
5. Push a main ejecuta npm ci, auditoría, Vitest, Playwright y Vite; publica dist con base `/<nombre-repositorio>/`. Para repositorio `usuario.github.io` o dominio raíz, cambia VITE_BASE_PATH a `/` en el workflow.
6. Comprueba CORS desde la URL publicada, login, giro, recarga, logout y recuperación en otro dispositivo. El frontend jamás se conecta a D1 directamente.

Actualizar frontend o Worker no borra D1. No cambiar database_id ni borrar base para actualizar. Conservar migraciones aplicadas; añadir nuevas. Exportar copias privadas antes de cambios estructurales.

## Nivel gratuito y condiciones consultadas (2026-12-02)

- [Workers Free](https://developers.cloudflare.com/workers/platform/limits/): 100 000 solicitudes/día y 10 ms CPU por solicitud. Verificar uso real; no se garantiza disponibilidad bajo abuso o agotamiento de cuota.
- [D1](https://developers.cloudflare.com/d1/platform/pricing/): 5 millones de filas leídas/día, 100 000 escritas/día y 5 GB totales; [límites técnicos](https://developers.cloudflare.com/d1/platform/limits/) incluyen tamaño de sentencias y filas. El diseño de seis integrantes y fotos pequeñas consume una fracción de esas cuotas en uso normal.
- [GitHub Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits): disponible para repositorios públicos en Free; 1 GB publicado y 100 GB/mes de ancho de banda orientativo. GitHub advierte que Pages no debe usarse para transacciones sensibles como enviar contraseñas. Aquí aloja solo archivos estáticos y el código se envía directamente por HTTPS a Workers, pero debe revisarse la adecuación de ese uso a sus condiciones antes de publicar. Alternativa: alojar el mismo dist en Cloudflare Pages/Workers si se decide cambiar hosting.

No se verificaron cuotas particulares de tu cuenta, dominio, facturación ni aceptación del hosting. No activar planes pagos automáticamente.
