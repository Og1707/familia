# Arquitectura y decisiones

## Flujo

Bienvenida → identificación (nombre y código privado) → consulta de estado → ruleta o resultado guardado. Volver al inicio revoca la sesión. La sesión no sobrevive a una recarga, pero la asignación sí: se recupera al autenticarse de nuevo.

Frontend estático servido por Pages; fetch HTTPS a Workers; binding privado DB a D1. No hay endpoints administrativos. La CLI usa Wrangler para SQLite local y la API administrativa de Cloudflare para D1 remoto. Las credenciales administrativas permanecen exclusivamente en el entorno del organizador.

## Asignación y concurrencia

Fisher–Yates usa enteros aleatorios criptográficos con rechazo para evitar sesgo modular. Se rechaza toda permutación con puntos fijos. Esto produce distribución uniforme entre desarreglos (no se fuerza un único ciclo). Se admiten 2–100 integrantes.

El servicio interno usa D1 batch, una transacción. La CLI remota usa un único INSERT SELECT desde json_each: no necesita transacciones explícitas no admitidas por D1 REST. Un trigger activa el sorteo al insertar la última pareja; otro verifica importe y cardinalidad. Si falla la activación, se revierte la operación completa. Los participantes referenciados deben estar activos; la cardinalidad y los índices únicos garantizan cobertura completa.

La revelación actualiza únicamente revealed_at mediante COALESCE. Dos dispositivos del mismo integrante obtienen la misma pareja. Un fallo de red puede ocurrir después del commit: el cliente consulta estado y resultado antes de habilitar otra solicitud. Si el estado no se puede recuperar, ofrece únicamente comprobarlo.

## Seguridad

Códigos aleatorios de 192 bits, no PIN cortos elegidos por personas. SHA-256 es apropiado para estos secretos de alta entropía; no debe reutilizarse este esquema para contraseñas humanas. Tokens independientes de 192 bits, hash en D1 y expiración absoluta de una hora. Sin cookies ni almacenamiento persistente del token, para evitar restricciones de cookies de terceros entre Pages y workers.dev. Autorización Bearer, consultas parametrizadas y escape de texto antes de HTML.

Rate limiting persistente con UPSERT atómico: 30 intentos por IP y 10 por participante cada 15 minutos. Incluye intentos válidos, por simplicidad y para limitar creación de sesiones. Un tercero puede agotar temporalmente el cupo de otra persona: se documenta ese compromiso. Los hashes de IP se eliminan después de expirar durante un acceso válido. No se registran códigos ni parejas en logs.

CORS restringe navegadores, no sustituye autenticación. Nombres mínimos son visibles para identificar participantes. Mostrar elegibles permite deducciones si comparan pantallas; **no existe secreto absoluto** frente a esa conducta ni frente a un administrador con acceso directo a D1.

## Fotos y dependencias

D1 guarda WebP privados pequeños (CLI hasta 45 KB, 480×600), evitando configurar otro servicio. El tope de carga mantiene el literal hexadecimal SQL bajo 100 KB. Para grupos grandes conviene R2 privado. La ruta fotográfica deriva el receptor de una asignación ya revelada.

Fuentes empaquetadas localmente; sin CDN de estilos o scripts. Un package.json y lockfile raíz reducen duplicación en el monorepo. Pruebas con Vitest, Miniflare, esbuild y Playwright. Las dependencias de herramientas con alertas se actualizan/overridean explícitamente y se validan nuevamente.

## Límites

Solo un sorteo activo. Los históricos conservan parejas y fechas; el participante consulta únicamente el activo. Los nombres se guardan en el catálogo, no como snapshot histórico. No se ofrece reinicio destructivo. Archivar exige CLI y confirmación, y permite preparar otra Navidad.

Fuentes verificadas el 2 de diciembre de 2026: [D1 batch](https://developers.cloudflare.com/d1/worker-api/d1-database/), [límites D1](https://developers.cloudflare.com/d1/platform/limits/).
