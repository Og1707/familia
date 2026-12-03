# Qué linda es la Navidad en familia

Aplicación de amigo secreto: frontend Vanilla ES Modules, Vite y Tailwind; API Cloudflare Workers; persistencia D1/SQLite. La ruleta revela un desarreglo generado previamente en el servidor, nunca decide la pareja.

## Inicio local

Requiere Node.js 22 actualizado y npm. Desde esta carpeta:

```sh
npm ci
npm run db:migrate
npm run admin -- import Participantes.txt
npm run admin -- codes --confirm
npm run admin -- new 2026
npm run admin -- list
```

El listado familiar y los códigos son privados y están excluidos de Git. En un clon nuevo crea `Participantes.txt` UTF-8, un nombre por línea. La importación es aditiva; no sobrescribe personas existentes.

El importe **no tiene valor predeterminado**. Cuando el organizador lo decida:

```sh
npm run admin -- amount ID_DEL_SORTEO IMPORTE_ENTERO_COP
npm run admin -- initialize ID_DEL_SORTEO --confirm
```

En dos terminales:

```sh
npm run dev:api
npm run dev
```

Abre **http://localhost:5173** (usa exactamente localhost para coincidir con CORS). Antes de activar, la bienvenida funciona y el selector informa que el organizador prepara el sorteo. Cada sesión dura una hora; al recargar se vuelve a ingresar el código y se recupera la misma pareja.

## Verificación

```sh
npm test
npx playwright install chromium
npm run test:e2e
npm run build
```

Las pruebas usan personas ficticias y bases aisladas; no modifican el sorteo familiar. `dist/` contiene exclusivamente el frontend público.

## Documentación

- [Arquitectura](docs/ARCHITECTURE.md) y [base de datos](docs/DATABASE.md).
- [API](docs/API.md) y [diseño](docs/DESIGN_SYSTEM.md).
- [Administración y fotografías](docs/ADMIN_GUIDE.md).
- [Despliegue](docs/DEPLOYMENT.md).
- [Pruebas](docs/TESTING.md) y [estado real](docs/PROJECT_STATUS.md).

No se ha publicado la aplicación ni se han creado recursos externos. Configura las cuentas y revisa los pasos de despliegue antes de habilitar los workflows. Nunca subas `private/`, `assets-private/`, `Participantes.txt`, credenciales ni exportaciones D1.
